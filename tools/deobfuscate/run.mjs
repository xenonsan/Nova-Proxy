// Sync the fork with upstream Nova-Proxy, deobfuscating JavaScript sources.
//
// Usage: node tools/deobfuscate/run.mjs --upstream <dir> --repo <dir> [--sha <sha>]
//
// - JS files under src/ and public/ are deobfuscated (string-array/XOR decode,
//   control-flow unflattening, operator-helper inlining) and top-level
//   identifiers are renamed using renames.json where the fingerprint matches.
// - HTML/CSS are formatted with Prettier.
// - Other upstream files are copied as-is, except README.md, which is
//   regenerated with the deobfuscated-fork header (original copyright holder
//   credit + upstream link + license terms) above the upstream body.
// - tools/, .github/ and .upstream-sha in the repo are never overwritten
//   from upstream. .upstream-sha is updated when --sha is given.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as prettier from 'prettier';
import { deobfuscate } from './deobfuscate.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
function arg(name) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
}
const upstreamDir = arg('--upstream');
const repoDir = arg('--repo') || '.';
const sha = arg('--sha');
if (!upstreamDir) {
  console.error('usage: run.mjs --upstream <dir> --repo <dir> [--sha <sha>]');
  process.exit(2);
}

const renames = JSON.parse(fs.readFileSync(path.join(here, 'renames.json'), 'utf8'));
const PROTECTED = new Set(['tools', '.github', '.upstream-sha', '.git']);

function walk(dir, base = dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, base));
    else out.push(path.relative(base, full));
  }
  return out;
}

const header = (rel) =>
  `// Deobfuscated from mangandade-hub/Nova-Proxy (${rel}).\n` +
  `// Original copyright: 満俺電池. License: Custom Non-Commercial Copyleft License (see LICENSE).\n` +
  `// String-array/XOR decoding reversed; behavior unchanged.\n`;

function forkReadme(upstreamReadme, version) {
  const body = upstreamReadme.replace(/^#.*\n/, '').trimStart();
  return (
    `# NOVA Proxy v${version}（難読化解除版 / Deobfuscated Fork）\n\n` +
    `> このリポジトリは [mangandade-hub/Nova-Proxy](https://github.com/mangandade-hub/Nova-Proxy) の fork で、難読化されていた JavaScript（文字列配列＋XOR デコード、制御フロー平坦化、演算子ヘルパー、短縮識別子）を解読・整形し、トップレベル識別子を意味の分かる名前にリネームした版です。挙動は元の v${version} と同一であることを意図しています（\`npm run check\` 通過、文字列リテラル集合の比較、Worker ハンドラの応答比較で検証）。\n` +
    `> upstream の更新は GitHub Actions（\`.github/workflows/sync-upstream.yml\`）が毎日確認し、更新があれば自動で解読してこの fork に反映します。\n` +
    `>\n` +
    `> **元の著作権者: 満俺電池**（Original copyright holder: 満俺電池）\n` +
    `> **元リポジトリ: https://github.com/mangandade-hub/Nova-Proxy**\n` +
    `>\n` +
    `> ライセンスは元の Custom Non-Commercial Copyleft License のままです（\`LICENSE\` 参照）: 非商用利用・改変OK、**商用利用禁止**、改変版を再配布・公開する場合は同一ライセンスで完全なソースコードを公開し、元の著作権者のクレジットと元リポジトリへのリンクを明記すること。\n\n` +
    body
  );
}

const upstreamFiles = walk(upstreamDir).sort();
let version = 'unknown';
try {
  version = JSON.parse(fs.readFileSync(path.join(upstreamDir, 'package.json'), 'utf8')).version || version;
} catch {}

for (const rel of upstreamFiles) {
  const top = rel.split(path.sep)[0];
  if (PROTECTED.has(top)) continue;
  const src = path.join(upstreamDir, rel);
  const dest = path.join(repoDir, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const relPosix = rel.split(path.sep).join('/');
  if (relPosix.endsWith('.js')) {
    const code = fs.readFileSync(src, 'utf8');
    let result;
    try {
      result = deobfuscate(code, relPosix, renames[relPosix] || null);
    } catch (e) {
      // Not obfuscated (or a new obfuscation scheme): fail loudly for known
      // files, format-and-copy for unknown ones.
      if (renames[relPosix]) throw e;
      console.log(`${relPosix}: no obfuscation detected (${e.message}); formatting only`);
      const formatted = await prettier.format(code, { parser: 'babel' });
      fs.writeFileSync(dest, header(relPosix) + formatted);
      continue;
    }
    fs.writeFileSync(dest, header(relPosix) + result.code + '\n');
    console.log(
      `${relPosix}: strings=${result.stats.strings} helperCalls=${result.stats.helperCalls} ` +
        `flattened=${result.stats.flattened} renamed=${result.stats.renamed}` +
        (result.stats.renameSkipped.length
          ? ` renameSkipped=[${result.stats.renameSkipped.join('; ')}]`
          : '')
    );
  } else if (relPosix.endsWith('.html')) {
    const code = fs.readFileSync(src, 'utf8');
    fs.writeFileSync(dest, await prettier.format(code, { parser: 'html' }));
    console.log(`${relPosix}: formatted (html)`);
  } else if (relPosix.endsWith('.css')) {
    const code = fs.readFileSync(src, 'utf8');
    fs.writeFileSync(dest, await prettier.format(code, { parser: 'css' }));
    console.log(`${relPosix}: formatted (css)`);
  } else if (relPosix === 'README.md') {
    fs.writeFileSync(dest, forkReadme(fs.readFileSync(src, 'utf8'), version));
    console.log('README.md: regenerated with fork header');
  } else {
    fs.copyFileSync(src, dest);
    console.log(`${relPosix}: copied`);
  }
}

// Remove repo files that disappeared upstream (protected paths excluded).
const upstreamSet = new Set(upstreamFiles.map((f) => f.split(path.sep).join('/')));
for (const rel of walk(repoDir)) {
  const relPosix = rel.split(path.sep).join('/');
  const top = relPosix.split('/')[0];
  if (PROTECTED.has(top)) continue;
  if (!upstreamSet.has(relPosix)) {
    fs.rmSync(path.join(repoDir, rel));
    console.log(`${relPosix}: removed (gone upstream)`);
  }
}

if (sha) {
  fs.writeFileSync(path.join(repoDir, '.upstream-sha'), sha.trim() + '\n');
  console.log(`.upstream-sha: ${sha.trim()}`);
}
console.log('sync done');
