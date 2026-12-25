import parser from '@babel/parser';
import traversePkg from '@babel/traverse';
import generatePkg from '@babel/generator';
import * as t from '@babel/types';
const traverse = traversePkg.default;
const generate = generatePkg.default;

function isId(n, name){ return t.isIdentifier(n) && (name===undefined || n.name===name); }
function numVal(n){
  if(t.isNumericLiteral(n)) return n.value;
  if(t.isUnaryExpression(n,{operator:'-'}) && t.isNumericLiteral(n.argument)) return -n.argument.value;
  return null;
}

export function deobfuscate(code, filename='file.js', renames=null){
  const ast = parser.parse(code, {sourceType:'unambiguous', allowReturnOutsideFunction:true, errorRecovery:false});
  let arrayFn=null, strings=null, rotation=0, decoder=null, offset=0, xorA=0, xorB=0;
  let helperName=null; const helperOps={};
  const removeNodes=new Set();

  // Find array function + decoder + helper anywhere
  traverse(ast, {
    FunctionDeclaration(path){
      const body=path.node.body.body;
      // array fn: const _a=[...strings]; NAME=function(){return _a}; return _a;
      for(const st of body){
        if(t.isVariableDeclaration(st)){
          for(const d of st.declarations){
            if(t.isArrayExpression(d.init) && d.init.elements.length>2 && d.init.elements.every(e=>t.isStringLiteral(e))){
              arrayFn=path.node.id.name; strings=d.init.elements.map(e=>e.value);
            }
          }
        }
      }
      // decoder: contains atob(...) and xor pattern and _i=_i-OFFSET
      let hasAtob=false, off=null, xa=null, xb=null;
      path.traverse({
        CallExpression(p){ if(isId(p.node.callee,'atob')) hasAtob=true; },
        AssignmentExpression(p){
          if(p.node.operator==='=' && t.isBinaryExpression(p.node.right,{operator:'-'}) && isId(p.node.left) && isId(p.node.right.left,p.node.left.name)){
            const v=numVal(p.node.right.right); if(v!==null) off=v;
          }
        },
        BinaryExpression(p){
          if(p.node.operator==='^'){
            // ((A + (k*B)) & 0xff) either side
            for(const side of [p.node.left,p.node.right]){
              if(t.isBinaryExpression(side,{operator:'&'})){
                const inner=side.left;
                if(t.isBinaryExpression(inner,{operator:'+'})){
                  const a=numVal(inner.left);
                  if(a!==null && t.isBinaryExpression(inner.right,{operator:'*'})){
                    const b=numVal(inner.right.right) ?? numVal(inner.right.left);
                    if(b!==null){ xa=a; xb=b; }
                  }
                }
              }
            }
          }
        }
      });
      if(hasAtob && off!==null && xa!==null){
        decoder=path.node.id.name; offset=off; xorA=xa; xorB=xb;
      }
    }
  });
  if(!arrayFn || !decoder) throw new Error(`${filename}: string-array/decoder not found (arrayFn=${arrayFn} decoder=${decoder})`);

  // rotation IIFE + collect statements to remove (cache/textdecoder/arrayFn/rotation/decoder)
  traverse(ast, {
    ExpressionStatement(path){
      const e=path.node.expression;
      if(t.isCallExpression(e) && (t.isFunctionExpression(e.callee)||t.isArrowFunctionExpression(e.callee)) && e.arguments.length===2
        && t.isCallExpression(e.arguments[0]) && isId(e.arguments[0].callee,arrayFn)){
        const v=numVal(e.arguments[1]); if(v!==null){ rotation=v; removeNodes.add(path.node); }
      }
    },
    FunctionDeclaration(path){
      if(path.node.id && (path.node.id.name===arrayFn || path.node.id.name===decoder)) removeNodes.add(path.node);
    },
    VariableDeclaration(path){
      for(const d of path.node.declarations){
        if(/^_0x[0-9a-f]+$/.test(d.id.name||'') && path.node.declarations.length===1
           && t.isArrayExpression(d.init) && d.init.elements.length===0) removeNodes.add(path.node);
        if(/^_0x[0-9a-f]+$/.test(d.id.name||'') && path.node.declarations.length===1
           && t.isNewExpression(d.init) && isId(d.init.callee,'TextDecoder')) removeNodes.add(path.node);
        // operator helper
        if(t.isObjectExpression(d.init) && d.init.properties.length>=1 && d.init.properties.every(p=>
          t.isObjectProperty(p) && p.computed && t.isCallExpression(p.key) && isId(p.key.callee,decoder) &&
          (t.isArrowFunctionExpression(p.value)||t.isFunctionExpression(p.value)) && t.isBinaryExpression(p.value.body))){
          helperName=d.id.name;
          for(const p of d.init.properties){
            const idx=numVal(p.key.arguments[0]);
            helperOps[idx]=p.value.body.operator;
          }
          removeNodes.add(path.node);
        }
      }
    }
  });

  // rotate: while(--n) push(shift) => left rotate (n-1)
  const rot = ((rotation-1)%strings.length+strings.length)%strings.length;
  const rotated = strings.slice(rot).concat(strings.slice(0,rot));
  function decode(idx){
    const enc=rotated[idx-offset];
    if(enc===undefined) throw new Error(`${filename}: decoder index ${idx} out of range`);
    const bin=Buffer.from(enc,'base64');
    const out=Buffer.alloc(bin.length);
    for(let k=0;k<bin.length;k++) out[k]=bin[k]^(((xorA+(k*xorB))&0xff));
    return out.toString('utf8');
  }
  for(const k of Object.keys(helperOps)){ helperOps[decode(Number(k))]=helperOps[k]; delete helperOps[k]; }

  let stats={strings:0, helperCalls:0, flattened:0, foldedIf:0};
  traverse(ast, {
    CallExpression(path){
      const c=path.node.callee;
      if(isId(c,decoder) && path.node.arguments.length===1){
        const v=numVal(path.node.arguments[0]);
        if(v!==null){ path.replaceWith(t.stringLiteral(decode(v))); stats.strings++; return; }
      }
      if(false && helperName && t.isMemberExpression(c) && isId(c.object,helperName)){
        const key = c.computed ? (t.isStringLiteral(c.property)?c.property.value:null) : c.property.name;
        const op = key!==null ? helperOps[key] : null;
        if(op && path.node.arguments.length===2){
          path.replaceWith(t.binaryExpression(op, path.node.arguments[0], path.node.arguments[1]));
          stats.helperCalls++;
        }
      }
    },
    UnaryExpression(path){
      // !![] -> true, ![] -> false
      if(path.node.operator==='!' && t.isArrayExpression(path.node.argument) && path.node.argument.elements.length===0){
        path.replaceWith(t.booleanLiteral(false)); return;
      }
      if(path.node.operator==='!' && t.isBooleanLiteral(path.node.argument)){
        path.replaceWith(t.booleanLiteral(!path.node.argument.value));
      }
    },
    NumericLiteral(path){ if(path.node.extra) delete path.node.extra; },
    StringLiteral(path){ if(path.node.extra) delete path.node.extra; }
  });

  traverse(ast,{
    CallExpression(path){
      const c=path.node.callee;
      if(helperName && t.isMemberExpression(c) && isId(c.object,helperName)){
        const key = c.computed ? (t.isStringLiteral(c.property)?c.property.value:null) : c.property.name;
        const op = key!==null ? helperOps[key] : null;
        if(op && path.node.arguments.length===2){
          path.replaceWith(t.binaryExpression(op, path.node.arguments[0], path.node.arguments[1]));
          stats.helperCalls++;
        }
      }
    },
    UnaryExpression(path){
      if(path.node.operator==='!' && t.isBooleanLiteral(path.node.argument)){
        path.replaceWith(t.booleanLiteral(!path.node.argument.value));
      }
      if(path.node.operator==='!' && t.isUnaryExpression(path.node.argument,{operator:'!'})
         && t.isArrayExpression(path.node.argument.argument) && path.node.argument.argument.elements.length===0){
        path.replaceWith(t.booleanLiteral(true));
      }
    }
  });

  // member/object computed string -> dot / plain key
  const validId=/^[A-Za-z_$][A-Za-z0-9_$]*$/;
  traverse(ast,{
    'MemberExpression|OptionalMemberExpression'(path){
      const n=path.node;
      if(n.computed && t.isStringLiteral(n.property) && validId.test(n.property.value)){
        n.computed=false; n.property=t.identifier(n.property.value);
      }
    },
    ObjectProperty(path){
      const n=path.node;
      if(n.computed && t.isStringLiteral(n.key)){
        if(validId.test(n.key.value)){ n.computed=false; n.key=t.identifier(n.key.value); }
        else n.computed=false;
      }
    },
    ObjectMethod(path){
      const n=path.node;
      if(n.computed && t.isStringLiteral(n.key) && validId.test(n.key.value)){
        n.computed=false; n.key=t.identifier(n.key.value);
      }
    }
  });

  // control-flow unflatten + constant folding, iterate
  for(let iter=0; iter<20; iter++){
    let changed=false;
    traverse(ast,{
      BlockStatement(path){ if(unflattenBlock(path.node.body)) changed=true; },
      Program(path){ if(unflattenBlock(path.node.body)) changed=true; },
      SwitchCase(path){ if(unflattenBlock(path.node.consequent)) changed=true; }
    });
    traverse(ast,{
      IfStatement(path){
        const v=evalConst(path.node.test);
        if(v!==undefined){
          stats.foldedIf++; changed=true;
          const branch = v ? path.node.consequent : path.node.alternate;
          if(!branch) path.remove();
          else if(t.isBlockStatement(branch)) path.replaceWith(branch);
          else path.replaceWith(t.blockStatement([branch]));
        }
      },
      ConditionalExpression(path){
        const v=evalConst(path.node.test);
        if(v!==undefined){ path.replaceWith(v?path.node.consequent:path.node.alternate); changed=true; }
      }
    });
    if(!changed) break;
  }

  function unflattenBlock(body){
    let changed=false;
    for(let i=0;i<body.length;i++){
      const st=body[i];
      if(!t.isWhileStatement(st)) continue;
      if(evalConst(st.test)!==true) continue;
      const inner = t.isBlockStatement(st.body)? st.body.body : [st.body];
      const sw = inner.find(s=>t.isSwitchStatement(s));
      if(!sw) continue;
      // discriminant: order[idx++] or order[idx] with idx increment elsewhere
      const disc=sw.discriminant;
      if(!t.isMemberExpression(disc) || !isId(disc.object)) continue;
      const orderName=disc.object.name;
      // find order declaration in preceding statements of same block
      let orderIdx=-1, order=null, indexName=null, indexIdx=-1;
      for(let j=i-1;j>=0 && j>=i-4;j--){
        const s=body[j];
        if(!t.isVariableDeclaration(s)) continue;
        for(const d of s.declarations){
          if(isId(d.id,orderName) && t.isCallExpression(d.init)
             && t.isMemberExpression(d.init.callee) && isId(d.init.callee.property,'split')
             && t.isStringLiteral(d.init.callee.object)
             && d.init.arguments.length===1 && t.isStringLiteral(d.init.arguments[0])){
            order=d.init.callee.object.value.split(d.init.arguments[0].value);
            orderIdx=j;
          }
          if(t.isNumericLiteral(d.init) && d.init.value===0) { indexName=d.id.name; indexIdx=j; }
        }
      }
      if(!order) continue;
      const cases=new Map();
      for(const c of sw.cases){
        if(!t.isStringLiteral(c.test)) { cases.clear(); break; }
        cases.set(c.test.value, c.consequent);
      }
      if(cases.size===0) continue;
      const out=[];
      let ok=true;
      for(const key of order){
        const cons=cases.get(key);
        if(!cons){ ok=false; break; }
        for(const s of cons){
          if(t.isContinueStatement(s) || t.isBreakStatement(s)) continue;
          out.push(s);
        }
      }
      if(!ok) continue;
      const removeFrom=Math.min(orderIdx, indexIdx>=0?indexIdx:orderIdx);
      body.splice(removeFrom, i-removeFrom+1, ...out);
      stats.flattened++; changed=true;
      i=removeFrom+out.length-1;
    }
    return changed;
  }

  function evalConst(n){
    if(t.isBooleanLiteral(n)) return n.value;
    if(t.isNumericLiteral(n)) return n.value;
    if(t.isStringLiteral(n)) return n.value;
    if(t.isNullLiteral(n)) return null;
    if(isId(n,'undefined')) return undefined; // ambiguous, caller treats as unknown for if? handled: returns undefined = unknown
    if(t.isUnaryExpression(n)){
      const v=evalConst(n.argument); if(v===undefined) return undefined;
      if(n.operator==='!') return !v;
      if(n.operator==='-') return -v;
      if(n.operator==='+') return +v;
      if(n.operator==='typeof') return typeof v;
      return undefined;
    }
    if(t.isBinaryExpression(n)){
      const l=evalConst(n.left), r=evalConst(n.right);
      if(l===undefined||r===undefined) return undefined;
      switch(n.operator){
        case '===': return l===r; case '!==': return l!==r;
        case '==': return l==r; case '!=': return l!=r;
        case '<': return l<r; case '>': return l>r;
        case '<=': return l<=r; case '>=': return l>=r;
        case '+': return l+r; case '-': return l-r;
        case '*': return l*r; case '/': return l/r; case '%': return l%r;
        default: return undefined;
      }
    }
    return undefined;
  }

  // fold constant arithmetic (e.g. 2 * 1024 * 1024 -> 2097152)
  traverse(ast,{
    BinaryExpression:{exit(path){
      const n=path.node;
      if(['+','-','*','/','%','<<','>>','>>>','&','|','^'].includes(n.operator)
         && t.isNumericLiteral(n.left) && t.isNumericLiteral(n.right)){
        const v=evalConst(n);
        if(typeof v==='number' && Number.isFinite(v)) path.replaceWith(t.numericLiteral(v));
      }
    }}
  });
  // wrap single-statement bodies in braces for readability
  traverse(ast,{
    IfStatement(path){
      if(!t.isBlockStatement(path.node.consequent)) path.node.consequent=t.blockStatement([path.node.consequent]);
      if(path.node.alternate && !t.isBlockStatement(path.node.alternate) && !t.isIfStatement(path.node.alternate))
        path.node.alternate=t.blockStatement([path.node.alternate]);
    },
    'ForStatement|ForInStatement|ForOfStatement|WhileStatement|DoWhileStatement'(path){
      if(!t.isBlockStatement(path.node.body)) path.node.body=t.blockStatement([path.node.body]);
    }
  });

  // remove obfuscator scaffolding
  traverse(ast,{
    'FunctionDeclaration|VariableDeclaration|ExpressionStatement'(path){
      if(removeNodes.has(path.node)) path.remove();
    }
  });

  // unwrap obfuscator IIFE wrapper: program = single (()=>{ ... })(); with no direct return
  {
    const body=ast.program.body;
    if(body.length===1 && t.isExpressionStatement(body[0]) && t.isCallExpression(body[0].expression)){
      const call=body[0].expression;
      const fn=call.callee;
      if((t.isArrowFunctionExpression(fn)||t.isFunctionExpression(fn)) && fn.params.length===0 && call.arguments.length===0
         && t.isBlockStatement(fn.body) && !fn.body.body.some(s=>t.isReturnStatement(s))){
        ast.program.body=fn.body.body;
        stats.unwrapped=true;
      }
    }
  }
  stats.renamed=0; stats.renameSkipped=[];
  if(renames && renames.length){
    const decls=rootDeclarations(ast);
    const scopePath=rootScopePath(ast);
    const plan=[];
    decls.forEach((d,i)=>{
      const entry=renames[i];
      if(!entry || entry.kind!==d.kind || entry.to===d.name) return;
      const sim=fingerprintSimilarity(fingerprint(d.node), entry.fingerprint);
      if(d.name!==entry.from && sim<0.34){
        stats.renameSkipped.push(`${d.name} (position ${i}, similarity ${sim.toFixed(2)})`);
        return;
      }
      plan.push({from:d.name,to:entry.to});
    });
    // two-phase rename to avoid collisions between old and new names
    plan.forEach((r,i)=>{ try{ scopePath.scope.rename(r.from, `__nova_rename_${i}__`); }catch(e){ stats.renameSkipped.push(`${r.from}: ${e.message}`); r.failed=true; } });
    plan.forEach((r,i)=>{ if(r.failed) return; try{ scopePath.scope.rename(`__nova_rename_${i}__`, r.to); stats.renamed++; }catch(e){ stats.renameSkipped.push(`${r.from}->${r.to}: ${e.message}`); } });
    const extra=decls.length-renames.length;
    if(extra>0) stats.renameSkipped.push(`${extra} new top-level declaration(s) without rename entry`);
  }
  const out=generate(ast,{comments:true, jsescOption:{minimal:true}}).code;
  return {code:out, stats, helperOps, decoder, arrayFn};
}


// --- top-level declaration helpers (shared with renames.json generation) ---
export function rootBodyOf(ast){
  let body=ast.program.body;
  if(body.length===1 && t.isExpressionStatement(body[0]) && t.isCallExpression(body[0].expression)){
    const fn=body[0].expression.callee;
    if(t.isBlockStatement(fn.body)) body=fn.body.body;
  }
  return body;
}
export function rootDeclarations(ast){
  const out=[];
  for(const s of rootBodyOf(ast)){
    if(s.type==='VariableDeclaration'){ for(const d of s.declarations) if(t.isIdentifier(d.id)) out.push({kind:s.kind,name:d.id.name,node:d}); }
    else if(s.type==='FunctionDeclaration'&&s.id) out.push({kind:'function',name:s.id.name,node:s});
    else if(s.type==='ClassDeclaration'&&s.id) out.push({kind:'class',name:s.id.name,node:s});
  }
  return out;
}
function rootScopePath(ast){
  let result=null;
  traverse(ast,{
    Program(path){
      const body=path.node.body;
      if(body.length===1 && t.isExpressionStatement(body[0]) && t.isCallExpression(body[0].expression)
         && t.isBlockStatement(body[0].expression.callee.body)){
        result=path.get('body.0.expression.callee');
      }else result=path;
      path.stop();
    }
  });
  return result;
}
export function fingerprint(node){
  const strs=new Set(), nums=new Set(), props=new Set();
  const stmt=node.type==='VariableDeclarator'
    ? t.variableDeclaration('const',[node]) : node;
  traverse(t.file(t.program([stmt])),{
    StringLiteral(p){ if(p.node.value.length<=80) strs.add(p.node.value); },
    NumericLiteral(p){ nums.add(String(p.node.value)); },
    MemberExpression(p){ if(!p.node.computed&&p.node.property.name) props.add(p.node.property.name); },
    ObjectProperty(p){ if(!p.computed&&p.node.key.name) props.add(p.node.key.name); }
  });
  return {strings:[...strs].sort().slice(0,40), numbers:[...nums].sort().slice(0,20), props:[...props].sort().slice(0,40)};
}
function fingerprintSimilarity(a,b){
  if(!b) return 1;
  const setA=new Set([...a.strings,...a.numbers,...a.props]);
  const setB=new Set([...(b.strings||[]),...(b.numbers||[]),...(b.props||[])]);
  if(setA.size===0 && setB.size===0) return 1;
  let inter=0; for(const x of setA) if(setB.has(x)) inter++;
  const union=setA.size+setB.size-inter;
  return union===0?1:inter/union;
}
