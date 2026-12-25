// Deobfuscated from mangandade-hub/Nova-Proxy (public/sw.js).
// Original copyright: 満俺電池. License: Custom Non-Commercial Copyleft License (see LICENSE).
// String-array/XOR decoding reversed; behavior unchanged.
const JS_PROXY_PREFIX = "/p/js/https/";
const MAX_SCRIPT_REWRITE_SIZE = 6291456;
const NOVA_PROXY_VERSION = "2.0.3";
let largeScriptRewriteEnabled = true;
self.addEventListener("install", () => {
  self.skipWaiting();
});
self.addEventListener("activate", _H => {
  _H.waitUntil((async () => {
    try {
      const _II = await caches.keys();
      await Promise.all(_II.filter(_jO => _jO.startsWith("nova-rw-")).map(_jO => caches.delete(_jO)));
    } catch {}
    await self.clients.claim();
  })());
});
self.addEventListener("message", _H => {
  const _L = _H.data;
  if (_L && _L.type === "nova:sw-config" && typeof _L.swLargeScriptRewrite === "boolean") {
    largeScriptRewriteEnabled = _L.swLargeScriptRewrite;
  }
});
const GLOBAL_OBJECT_NAMES = new Set(["window", "document", "globalThis"]);
const RESERVED_WORDS = new Set(["return", "case", "throw", "in", "of", "typeof", "void", "delete", "new", "yield", "await", "else", "do", "instanceof", "export", "import", "default", "var", "let", "const", "function", "class", "if", "for", "while", "switch", "try", "catch", "finally", "break", "continue", "with", "debugger", "super", "true", "false", "null", "extends", "static", "async"]);
const CONTROL_PAREN_KEYWORDS = new Set(["if", "while", "for", "with"]);
const NON_CALL_PREV_TOKENS = new Set(["", "(", "[", "{", ",", ";", ":", "?", "!", "=", "==", "===", "!=", "!==", "&&", "||", "??", "+", "-", "*", "/", "%", "&", "|", "^", "~", "<", ">", "=>", "function", "catch", "if", "while", "for", "switch", "with", "return", "throw", "case", "yield", "await", "typeof", "void", "delete", "new", "else", "in", "of", "instanceof", "get", "set", "async", "static", "class", "var", "let", "const"]);
const LOCATION_PROPS = new Set(["href", "origin", "protocol", "host", "hostname", "port", "pathname", "search", "hash", "assign", "replace", "reload", "toString"]);
const LOCATION_REWRITE_BLOCKING_PREV_TOKENS = new Set([".", "?.", "var", "let", "const", "function", "class", "new", "delete", "catch", "import", "export", "..."]);
const VALUE_CONTEXT_PREV_TOKENS = new Set(["=", "return", "==", "===", "!=", "!==", "||", "&&", "??", "+", "?"]);
const REGEX_ALLOWED_PREV_KEYWORDS = new Set(["return", "case", "throw", "in", "of", "typeof", "void", "delete", "new", "yield", "await", "else", "do", "instanceof", "export", "default"]);
const REGEX_ALLOWED_PREV_PUNCTUATORS = new Set(["(", "[", "{", ",", ";", ":", "?", "!", "=", "==", "===", "!=", "!==", "&&", "||", "??", "&", "|", "^", "~", "+", "-", "*", "%", "<", ">", "=>"]);
function isIdentifierStartCharCode(_u) {
  return _u >= 65 && _u <= 90 || _u >= 97 && _u <= 122 || _u === 95 || _u === 36;
}
function isIdentifierPartCharCode(_u) {
  return isIdentifierStartCharCode(_u) || _u >= 48 && _u <= 57;
}
function rewriteLocationReferences(_u, _JZ, _2 = true) {
  if (typeof _u !== "string" || !_u || _u.length > _JZ) {
    return _u;
  }
  if (!_u.includes("location")) {
    return _u;
  }
  if (!/\blocation\b|["']location["']/.test(_u)) {
    return _u;
  }
  try {
    const _wZ = _u.length;
    const _yE = [];
    let _td = 0;
    let _q = 0;
    let _KN = "";
    let _zr = false;
    const _gK = [];
    const _qs = [];
    const _kJ = _d => {
      while (_d < _wZ && (_u.charCodeAt(_d) === 32 || _u.charCodeAt(_d) === 9 || _u.charCodeAt(_d) === 10 || _u.charCodeAt(_d) === 13)) {
        _d++;
      }
      return _d;
    };
    const _WM = _Ft => {
      let _yO = _Ft + 1;
      if (_yO >= _wZ) {
        return false;
      }
      const _r = _u.charCodeAt(_yO);
      if (_r === 47 || _r === 42 || _r === 10 || _r === 13) {
        return false;
      }
      let _4 = false;
      while (_yO < _wZ) {
        const _a = _u.charCodeAt(_yO);
        if (_a === 92) {
          _yO += 2;
          if (_yO > _wZ) {
            return false;
          }
          continue;
        }
        if (_a === 10 || _a === 13) {
          return false;
        }
        if (_a === 91) {
          _4 = true;
          _yO++;
          continue;
        }
        if (_a === 93) {
          _4 = false;
          _yO++;
          continue;
        }
        if (_a === 47 && !_4) {
          let _jO = _yO + 1;
          while (_jO < _wZ && isIdentifierPartCharCode(_u.charCodeAt(_jO))) {
            const _v = _u[_jO];
            if (!"dgimsuvy".includes(_v)) {
              return false;
            }
            _jO++;
          }
          while (_jO < _wZ && (_u.charCodeAt(_jO) === 32 || _u.charCodeAt(_jO) === 9)) {
            _jO++;
          }
          if (_jO >= _wZ) {
            return true;
          }
          const _e = _u[_jO];
          return ".;,)]}&|?:=!\r\n".includes(_e);
        }
        _yO++;
      }
      return false;
    };
    const _8 = _Ft => {
      if (!_KN) {
        return true;
      }
      if (REGEX_ALLOWED_PREV_PUNCTUATORS.has(_KN)) {
        return true;
      }
      if (REGEX_ALLOWED_PREV_KEYWORDS.has(_KN)) {
        return true;
      }
      if (_KN === ")" && _zr) {
        return true;
      }
      if (_KN === "}" && _WM(_Ft)) {
        return true;
      }
      return false;
    };
    const _qQ = _d => {
      let _yO = _kJ(_d);
      let _TT = false;
      if (_yO + 1 < _wZ && _u.charCodeAt(_yO) === 63 && _u.charCodeAt(_yO + 1) === 46) {
        _TT = true;
        _yO += 2;
      } else if (_yO < _wZ && _u.charCodeAt(_yO) === 46) {
        _yO += 1;
      } else {
        return null;
      }
      _yO = _kJ(_yO);
      const _hW = _yO;
      while (_yO < _wZ && isIdentifierPartCharCode(_u.charCodeAt(_yO))) {
        _yO++;
      }
      if (_yO === _hW) {
        return null;
      }
      return {
        prop: _u.slice(_hW, _yO),
        optional: _TT,
        end: _yO
      };
    };
    const _Dm = _d => {
      let _yO = _kJ(_d);
      let _TT = false;
      if (_yO + 2 < _wZ && _u.charCodeAt(_yO) === 63 && _u.charCodeAt(_yO + 1) === 46 && _u.charCodeAt(_yO + 2) === 91) {
        _TT = true;
        _yO += 3;
      } else if (_yO < _wZ && _u.charCodeAt(_yO) === 91) {
        _yO += 1;
      } else {
        return null;
      }
      _yO = _kJ(_yO);
      const _lZ = _u.charCodeAt(_yO);
      if (_lZ !== 39 && _lZ !== 34) {
        return null;
      }
      if (!_u.startsWith("location", _yO + 1)) {
        return null;
      }
      if (_u.charCodeAt(_yO + 9) !== _lZ) {
        return null;
      }
      let _jO = _kJ(_yO + 10);
      if (_u.charCodeAt(_jO) !== 93) {
        return null;
      }
      return {
        optional: _TT,
        end: _jO + 1
      };
    };
    const _X5 = _d => {
      const _yO = _kJ(_d);
      if (_yO >= _wZ) {
        return "";
      }
      if (_u.startsWith("=>", _yO)) {
        return "=>";
      }
      if (_u.startsWith("===", _yO)) {
        return "===";
      }
      if (_u.startsWith("==", _yO)) {
        return "==";
      }
      if (_u.startsWith("!==", _yO)) {
        return "!==";
      }
      if (_u.startsWith("!=", _yO)) {
        return "!=";
      }
      if (_u.startsWith("?.", _yO)) {
        return "?.";
      }
      if (_u.startsWith("&&=", _yO) || _u.startsWith("||=", _yO) || _u.startsWith("??=", _yO)) {
        return "=";
      }
      if (_yO + 1 < _wZ && "+-*/%&|^".includes(_u[_yO]) && _u[_yO + 1] === "=") {
        return "=";
      }
      return _u[_yO];
    };
    const _aN = _N => {
      const _QM = _gK.length > 0 ? _gK[_gK.length - 1] : null;
      if (!_QM || !_QM.isCallCandidate) {
        return false;
      }
      let _yO = _N;
      let _h = 1;
      const _SE = Math.min(_wZ, _N + 1200);
      while (_yO < _SE && _h > 0) {
        const _a = _u.charCodeAt(_yO);
        if (_a === 39 || _a === 34) {
          const _lZ = _a;
          _yO++;
          while (_yO < _SE) {
            if (_u.charCodeAt(_yO) === 92) {
              _yO += 2;
              continue;
            }
            if (_u.charCodeAt(_yO) === _lZ) {
              _yO++;
              break;
            }
            _yO++;
          }
          continue;
        }
        if (_a === 40) {
          _h++;
        } else if (_a === 41) {
          _h--;
          if (_h === 0) {
            const _e = _X5(_yO + 1);
            return _e !== "{" && _e !== "=>";
          }
        }
        _yO++;
      }
      return false;
    };
    const _kU = _C => {
      let _yO = _C + 1;
      let _h = 1;
      const _SE = Math.min(_wZ, _C + 240);
      while (_yO < _SE && _h > 0) {
        const _a = _u.charCodeAt(_yO);
        if (_a === 39 || _a === 34 || _a === 96 || _a === 47) {
          return null;
        }
        if (_a === 123) {
          _h++;
        } else if (_a === 125) {
          _h--;
        }
        _yO++;
      }
      if (_h !== 0) {
        return null;
      }
      const _Q = _yO;
      const _k = _kJ(_Q);
      if (_k >= _wZ || _u.charCodeAt(_k) !== 61 || _u.charCodeAt(_k + 1) === 61 || _u.charCodeAt(_k + 1) === 62) {
        return null;
      }
      const _Y1 = _kJ(_k + 1);
      let _iQ = _Y1;
      while (_iQ < _wZ && isIdentifierPartCharCode(_u.charCodeAt(_iQ))) {
        _iQ++;
      }
      const _mf = _u.slice(_Y1, _iQ);
      if (!GLOBAL_OBJECT_NAMES.has(_mf)) {
        return null;
      }
      const _w = _X5(_iQ);
      if (_w === "." || _w === "?." || _w === "[") {
        return null;
      }
      const _Y = _u.slice(_C + 1, _Q - 1);
      if (!/\blocation\b/.test(_Y)) {
        return null;
      }
      const _Yu = _Y.replace(/(^|,)\s*location\s*(?=(?::|,|=|$))/g, (_vU, _r6) => {
        return `${_r6} __nova_loc: location`;
      }).replace(/__nova_loc:\s*location\s*:/g, "__nova_loc:");
      if (_Yu === _Y) {
        return null;
      }
      return {
        replacement: `{${_Yu}}`,
        end: _Q
      };
    };
    while (_q < _wZ) {
      const _z = _u.charCodeAt(_q);
      if (_z === 32 || _z === 9 || _z === 10 || _z === 13 || _z === 12 || _z === 11) {
        _q++;
        continue;
      }
      if (_z === 47 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 47) {
        _q += 2;
        while (_q < _wZ && _u.charCodeAt(_q) !== 10 && _u.charCodeAt(_q) !== 13) {
          _q++;
        }
        continue;
      }
      if (_z === 47 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 42) {
        _q += 2;
        while (_q + 1 < _wZ && (_u.charCodeAt(_q) !== 42 || _u.charCodeAt(_q + 1) !== 47)) {
          _q++;
        }
        _q = Math.min(_wZ, _q + 2);
        continue;
      }
      if (_z === 39 || _z === 34) {
        const _zV = _z;
        _q++;
        while (_q < _wZ) {
          const _a = _u.charCodeAt(_q);
          if (_a === 92) {
            _q += 2;
            continue;
          }
          if (_a === _zV) {
            _q++;
            break;
          }
          _q++;
        }
        _KN = "STR";
        _zr = false;
        continue;
      }
      if (_z === 96) {
        _q++;
        while (_q < _wZ) {
          const _a = _u.charCodeAt(_q);
          if (_a === 92) {
            _q += 2;
            continue;
          }
          if (_a === 96) {
            _q++;
            _KN = "STR";
            _zr = false;
            break;
          }
          if (_a === 36 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 123) {
            _qs.push(0);
            _q += 2;
            _KN = "{";
            _zr = false;
            break;
          }
          _q++;
        }
        continue;
      }
      if (_z === 125 && _qs.length > 0) {
        const _WD = _qs[_qs.length - 1];
        if (_WD === 0) {
          _qs.pop();
          _q++;
          while (_q < _wZ) {
            const _a = _u.charCodeAt(_q);
            if (_a === 92) {
              _q += 2;
              continue;
            }
            if (_a === 96) {
              _q++;
              _KN = "STR";
              _zr = false;
              break;
            }
            if (_a === 36 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 123) {
              _qs.push(0);
              _q += 2;
              _KN = "{";
              _zr = false;
              break;
            }
            _q++;
          }
          continue;
        } else {
          _qs[_qs.length - 1] = _WD - 1;
          _KN = "}";
          _zr = false;
          _q++;
          continue;
        }
      }
      if (_z === 123) {
        if (_qs.length > 0) {
          _qs[_qs.length - 1] += 1;
        }
        if (_KN === "const" || _KN === "let" || _KN === "var" || _KN === "(") {
          const _j = _kU(_q);
          if (_j) {
            _yE.push(_u.slice(_td, _q));
            _yE.push(_j.replacement);
            _td = _j.end;
            _q = _j.end;
            _KN = "}";
            _zr = false;
            continue;
          }
        }
        _KN = "{";
        _zr = false;
        _q++;
        continue;
      }
      if (_z === 40) {
        const _rp = CONTROL_PAREN_KEYWORDS.has(_KN);
        const _EM = !_rp && !NON_CALL_PREV_TOKENS.has(_KN);
        _gK.push({
          isControl: _rp,
          isCallCandidate: _EM
        });
        _KN = "(";
        _zr = false;
        _q++;
        continue;
      }
      if (_z === 41) {
        const _Ul = _gK.length > 0 ? _gK.pop() : null;
        _zr = Boolean(_Ul && _Ul.isControl);
        _KN = ")";
        _q++;
        continue;
      }
      if (_z === 47) {
        if (_8(_q)) {
          _q++;
          let _4 = false;
          while (_q < _wZ) {
            const _a = _u.charCodeAt(_q);
            if (_a === 92) {
              _q += 2;
              continue;
            }
            if (_a === 91) {
              _4 = true;
              _q++;
              continue;
            }
            if (_a === 93) {
              _4 = false;
              _q++;
              continue;
            }
            if (_a === 47 && !_4) {
              _q++;
              while (_q < _wZ && isIdentifierPartCharCode(_u.charCodeAt(_q))) {
                _q++;
              }
              break;
            }
            if (_a === 10 || _a === 13) {
              break;
            }
            _q++;
          }
          _KN = "REGEX";
          _zr = false;
        } else {
          _KN = "/";
          _zr = false;
          _q++;
        }
        continue;
      }
      if (isIdentifierStartCharCode(_z)) {
        const _hW = _q;
        _q++;
        while (_q < _wZ && isIdentifierPartCharCode(_u.charCodeAt(_q))) {
          _q++;
        }
        const _mg = _u.slice(_hW, _q);
        if (GLOBAL_OBJECT_NAMES.has(_mg) && _KN !== "." && _KN !== "?.") {
          const _dO = _qQ(_q);
          if (_dO && _dO.prop === "location") {
            _yE.push(_u.slice(_td, _hW));
            _yE.push(`${_mg}${_dO.optional ? "?." : "."}__nova_loc`);
            _td = _dO.end;
            _q = _dO.end;
            _KN = "__nova_loc";
            _zr = false;
            continue;
          }
          const _l = _Dm(_q);
          if (_l) {
            _yE.push(_u.slice(_td, _hW));
            _yE.push(`${_mg}${_l.optional ? "?." : "."}__nova_loc`);
            _td = _l.end;
            _q = _l.end;
            _KN = "__nova_loc";
            _zr = false;
            continue;
          }
          if (_dO && _mg !== "document" && (_dO.prop === "top" || _dO.prop === "parent" || _dO.prop === "self")) {
            const _ay = _qQ(_dO.end);
            if (_ay && _ay.prop === "location") {
              _yE.push(_u.slice(_td, _hW));
              _yE.push(`${_mg}${_dO.optional || _ay.optional ? "?." : "."}__nova_loc`);
              _td = _ay.end;
              _q = _ay.end;
              _KN = "__nova_loc";
              _zr = false;
              continue;
            }
            const _1 = _Dm(_dO.end);
            if (_1) {
              _yE.push(_u.slice(_td, _hW));
              _yE.push(`${_mg}${_dO.optional || _1.optional ? "?." : "."}__nova_loc`);
              _td = _1.end;
              _q = _1.end;
              _KN = "__nova_loc";
              _zr = false;
              continue;
            }
          }
        }
        if (_2 && _mg !== "location" && !RESERVED_WORDS.has(_mg) && !LOCATION_REWRITE_BLOCKING_PREV_TOKENS.has(_KN)) {
          let _s = _q;
          let _t = false;
          let _uF = 0;
          for (let _B = 0; _B < 5; _B++) {
            const _vU = _qQ(_s);
            if (_vU) {
              if (_vU.optional) {
                _t = true;
              }
              _s = _vU.end;
              if (_vU.prop === "location") {
                _uF = _vU.end;
                break;
              }
              continue;
            }
            const _x = _Dm(_s);
            if (_x) {
              if (_x.optional) {
                _t = true;
              }
              _uF = _x.end;
              break;
            }
            break;
          }
          if (_uF) {
            const _H6 = _u.slice(_hW, _uF);
            const _Yt = _qQ(_uF);
            if (_Yt && LOCATION_PROPS.has(_Yt.prop)) {
              const _Rm = _t || _Yt.optional;
              _yE.push(_u.slice(_td, _hW));
              _yE.push(`globalThis.__nova_l(${_H6})${_Rm ? "?." : "."}${_Yt.prop}`);
              _td = _Yt.end;
              _q = _Yt.end;
              _KN = _Yt.prop;
              _zr = false;
              continue;
            }
            const _q6 = _X5(_uF);
            const _S6 = VALUE_CONTEXT_PREV_TOKENS.has(_KN) || (_KN === "(" || _KN === ",") && _aN(_uF);
            const _9 = _q6 === "." || _q6 === "?." || _q6 === "=>" || _q6 === "=" || _q6 === "(" || _q6 === ":" && _KN !== "?";
            if (_S6 && !_9) {
              _yE.push(_u.slice(_td, _hW));
              _yE.push(`globalThis.__nova_l(${_H6})`);
              _td = _uF;
              _q = _uF;
              _KN = ")";
              _zr = false;
              continue;
            }
          }
        }
        if (_2 && _mg === "location" && !LOCATION_REWRITE_BLOCKING_PREV_TOKENS.has(_KN)) {
          const _dO = _qQ(_q);
          if (_dO && LOCATION_PROPS.has(_dO.prop)) {
            _yE.push(_u.slice(_td, _hW));
            _yE.push(`globalThis.__nova_l(location)${_dO.optional ? "?." : "."}${_dO.prop}`);
            _td = _dO.end;
            _q = _dO.end;
            _KN = _dO.prop;
            _zr = false;
            continue;
          }
          const _q6 = _X5(_q);
          const _S6 = VALUE_CONTEXT_PREV_TOKENS.has(_KN) || (_KN === "(" || _KN === ",") && _aN(_q);
          const _9 = _q6 === "." || _q6 === "?." || _q6 === "=>" || _q6 === "=" || _q6 === "(" || _q6 === ":" && _KN !== "?";
          if (_S6 && !_9) {
            _yE.push(_u.slice(_td, _hW));
            _yE.push(`globalThis.__nova_l(location)`);
            _td = _q;
            _KN = ")";
            _zr = false;
            continue;
          }
        }
        _KN = _mg;
        _zr = false;
        continue;
      }
      if (_z >= 48 && _z <= 57) {
        _q++;
        while (_q < _wZ && (isIdentifierPartCharCode(_u.charCodeAt(_q)) || _u.charCodeAt(_q) === 46)) {
          _q++;
        }
        _KN = "NUM";
        _zr = false;
        continue;
      }
      if (_z === 46 && _u.startsWith("...", _q)) {
        _KN = "...";
        _zr = false;
        _q += 3;
        continue;
      }
      if (_z === 63 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 46) {
        _KN = "?.";
        _zr = false;
        _q += 2;
        continue;
      }
      if (_z === 63 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 63) {
        _KN = "??";
        _zr = false;
        _q += 2;
        continue;
      }
      if (_z === 38 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 38) {
        _KN = "&&";
        _zr = false;
        _q += 2;
        continue;
      }
      if (_z === 124 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 124) {
        _KN = "||";
        _zr = false;
        _q += 2;
        continue;
      }
      if (_z === 61 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 62) {
        _KN = "=>";
        _zr = false;
        _q += 2;
        continue;
      }
      if (_z === 61 && _u.startsWith("===", _q)) {
        _KN = "===";
        _zr = false;
        _q += 3;
        continue;
      }
      if (_z === 61 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 61) {
        _KN = "==";
        _zr = false;
        _q += 2;
        continue;
      }
      if (_z === 33 && _u.startsWith("!==", _q)) {
        _KN = "!==";
        _zr = false;
        _q += 3;
        continue;
      }
      if (_z === 33 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 61) {
        _KN = "!=";
        _zr = false;
        _q += 2;
        continue;
      }
      if (_z === 43 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 43 || _z === 45 && _q + 1 < _wZ && _u.charCodeAt(_q + 1) === 45) {
        _KN = "INCDEC";
        _zr = false;
        _q += 2;
        continue;
      }
      _KN = _u[_q];
      _zr = false;
      _q++;
    }
    if (_td === 0) {
      return _u;
    }
    _yE.push(_u.slice(_td));
    return _yE.join("");
  } catch (_V) {
    return _u;
  }
}
async function fetchScriptWithLocationRewrite(_cp) {
  const _AL = await fetch(_cp);
  if (_AL.headers.get("x-nova-adblock") === "blocked") {
    notifyAdblockHit(extractProxiedOrigin(_cp.url) || "");
    return _AL;
  }
  const _FT = _AL.headers.get("x-nova-js-mode") || "";
  const _d4 = _AL.headers.get("x-nova-proxy") || "";
  const _p0 = _FT === "stream" || _FT === "passthrough" && _d4 !== NOVA_PROXY_VERSION;
  if (!largeScriptRewriteEnabled || !_AL.ok || !_p0) {
    return _AL;
  }
  const _E = (_AL.headers.get("content-type") || "").toLowerCase();
  if (_E.includes("charset=") && !_E.includes("utf-8") && !_E.includes("utf8")) {
    return _AL;
  }
  const _D = Number(_AL.headers.get("content-length") || 0);
  if (_D > MAX_SCRIPT_REWRITE_SIZE) {
    return _AL;
  }
  try {
    const _PX = await _AL.clone().text();
    if (!_PX || _PX.length > MAX_SCRIPT_REWRITE_SIZE) {
      return _AL;
    }
    const _VW = rewriteLocationReferences(_PX, MAX_SCRIPT_REWRITE_SIZE, true);
    if (_VW === _PX) {
      return _AL;
    }
    const _M = new Headers(_AL.headers);
    _M.delete("content-length");
    _M.set("x-nova-js-mode", "sw-loc-rewritten");
    return new Response(_VW, {
      status: _AL.status,
      headers: _M
    });
  } catch {
    return _AL;
  }
}
const BASE32_ALPHABET = "abcdefghijklmnopqrstuvwxyz234567";
function encodeBase32(_EB) {
  let _c = 0;
  let _Tu = 0;
  let _yE = "";
  for (let _q = 0; _q < _EB.length; _q++) {
    _Tu = _Tu << 8 | _EB.charCodeAt(_q) & 255;
    _c += 8;
    while (_c >= 5) {
      _yE += BASE32_ALPHABET[_Tu >>> _c - 5 & 31];
      _c -= 5;
      _Tu = _c === 0 ? 0 : _Tu & (1 << _c) - 1;
    }
  }
  if (_c > 0) {
    _yE += BASE32_ALPHABET[_Tu << 5 - _c & 31];
  }
  return _yE;
}
function decodeBase32(_3) {
  let _c = 0;
  let _Tu = 0;
  let _yE = "";
  const _XF = String(_3 || "").toLowerCase();
  for (let _q = 0; _q < _XF.length; _q++) {
    const _d = BASE32_ALPHABET.indexOf(_XF[_q]);
    if (_d === -1) {
      return null;
    }
    _Tu = _Tu << 5 | _d;
    _c += 5;
    if (_c >= 8) {
      _yE += String.fromCharCode(_Tu >>> _c - 8 & 255);
      _c -= 8;
      _Tu = _c === 0 ? 0 : _Tu & (1 << _c) - 1;
    }
  }
  return _yE;
}
function encodeHostname(_i) {
  const _JW = String(_i || "").toLowerCase().replace(/\.$/, "");
  return "h0" + encodeBase32(_JW);
}
function decodeHostnameToken(_vP) {
  if (typeof _vP !== "string" || !_vP) {
    return null;
  }
  const _so = _vP.trim();
  if (!_so) {
    return null;
  }
  if (/^h0[a-z2-7]+$/i.test(_so)) {
    const _X = decodeBase32(_so.slice(2));
    if (!_X) {
      return null;
    }
    const _H9 = _X.toLowerCase().replace(/\.$/, "");
    if (/^[a-z0-9.-]+$/.test(_H9) && _H9.includes(".") && !_H9.includes("..")) {
      return _H9;
    }
    return null;
  }
  if (!_so.includes(".") && /^[A-Za-z0-9_-]+$/.test(_so)) {
    try {
      const _p = _so.replace(/-/g, "+").replace(/_/g, "/");
      const _DJ = _p + "=".repeat((4 - _p.length % 4) % 4);
      const _X = atob(_DJ).toLowerCase().replace(/\.$/, "");
      if (/^[a-z0-9.-]+$/.test(_X) && _X.includes(".") && !_X.includes("..")) {
        return _X;
      }
    } catch {}
  }
  if (_so.includes(".")) {
    const _nr = _so.toLowerCase().replace(/\.$/, "");
    if (/^[a-z0-9.-]+$/.test(_nr) && !_nr.includes("..")) {
      return _nr;
    }
  }
  return null;
}
function extractProxiedOrigin(_uc) {
  try {
    const _XD = new URL(_uc);
    if (_XD.origin !== self.location.origin) {
      return null;
    }
    if (!_XD.pathname.startsWith(JS_PROXY_PREFIX)) {
      return null;
    }
    const _wB = _XD.pathname.slice(JS_PROXY_PREFIX.length);
    const _Cu = _wB.indexOf("/");
    const _de = _Cu === -1 ? _wB : _wB.slice(0, _Cu);
    const _i = decodeHostnameToken(_de);
    if (!_i) {
      return null;
    }
    return `https://${_i}`;
  } catch {
    return null;
  }
}
function buildProxiedUrl(_fC) {
  const _f = encodeHostname(_fC.hostname);
  const _yJ = _fC.pathname || "/";
  return `${self.location.origin}${JS_PROXY_PREFIX}${_f}${_yJ}${_fC.search}`;
}
function notifyAdblockHit(_i) {
  try {
    if (typeof BroadcastChannel === "function") {
      const _z = new BroadcastChannel("nova-shell-telemetry");
      _z.postMessage({
        type: "nova:adblock-hit",
        host: _i
      });
      _z.close();
    }
  } catch {}
}
async function resolveClientOrigin(_H) {
  if (_H.clientId) {
    try {
      const _y = await self.clients.get(_H.clientId);
      if (_y?.url) {
        const _ns = extractProxiedOrigin(_y.url);
        if (_ns) {
          return {
            origin: _ns,
            clientUrl: _y.url
          };
        }
      }
    } catch {}
  }
  if (_H.request.referrer) {
    const _ns = extractProxiedOrigin(_H.request.referrer);
    if (_ns) {
      return {
        origin: _ns,
        clientUrl: _H.request.referrer
      };
    }
  }
  return null;
}
async function proxyRequest(_dB, _L7, _I) {
  if (_dB.mode === "navigate" && _dB.method === "GET") {
    return Response.redirect(_L7, 302);
  }
  const _Jl = _dB.method.toUpperCase();
  const _M = new Headers();
  for (const [_GO, _Tu] of _dB.headers.entries()) {
    const _XF = _GO.toLowerCase();
    if (["host", "origin", "referer", "connection", "content-length"].includes(_XF)) {
      continue;
    }
    _M.set(_GO, _Tu);
  }
  _M.set("x-nova-sw", "1");
  if (_I) {
    _M.set("x-nova-client-url", _I);
  }
  const _P = {
    method: _Jl,
    headers: _M,
    credentials: "same-origin",
    redirect: "follow"
  };
  if (_Jl !== "GET" && _Jl !== "HEAD") {
    try {
      _P.body = await _dB.clone().arrayBuffer();
    } catch {}
  }
  const _AL = await fetch(_L7, _P);
  if (_AL.headers.get("x-nova-adblock") === "blocked") {
    notifyAdblockHit(extractProxiedOrigin(_L7) || "");
  }
  return _AL;
}
self.addEventListener("fetch", _H => {
  const _cp = _H.request;
  let _dS;
  try {
    _dS = new URL(_cp.url);
  } catch {
    return;
  }
  if (_dS.protocol !== "https:" && _dS.protocol !== "http:") {
    return;
  }
  if (_dS.origin === self.location.origin) {
    if (_dS.pathname.startsWith(JS_PROXY_PREFIX)) {
      const _SL = _cp.destination === "script" || /\.(?:m?js)(?:$|\?)/i.test(_dS.pathname);
      if (largeScriptRewriteEnabled && _cp.method === "GET" && _SL) {
        _H.respondWith(fetchScriptWithLocationRewrite(_cp));
      }
      return;
    }
    if (_dS.pathname.startsWith("/p/ws/") || _dS.pathname.startsWith("/__nova/") || _dS.pathname === "/sw.js" || _dS.pathname === "/api/blocked" || _dS.pathname === "/p/__clear_cookies") {
      return;
    }
    if (_cp.mode === "navigate" && _cp.method !== "GET") {
      return;
    }
    _H.respondWith((async () => {
      const _G = await resolveClientOrigin(_H);
      if (!_G) {
        return fetch(_cp);
      }
      const _bR = new URL(`${_dS.pathname}${_dS.search}`, _G.origin);
      return proxyRequest(_cp, buildProxiedUrl(_bR), _G.clientUrl);
    })());
    return;
  }
  if (_dS.protocol === "https:") {
    _H.respondWith((async () => {
      const _G = await resolveClientOrigin(_H);
      if (!_G) {
        return fetch(_cp);
      }
      return proxyRequest(_cp, buildProxiedUrl(_dS), _G.clientUrl);
    })());
  }
});
