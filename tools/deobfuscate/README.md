# Deobfuscation pipeline

Used by `.github/workflows/sync-upstream.yml` to keep this fork in sync with
[mangandade-hub/Nova-Proxy](https://github.com/mangandade-hub/Nova-Proxy):
every day the workflow checks upstream `main`, and when it has moved, runs
this pipeline and pushes the deobfuscated result.

## What it does

- `deobfuscate.mjs` — static AST transform (Babel) that reverses the
  obfuscation used upstream:
  - string-array rotation + base64/position-dependent XOR decoder calls are
    replaced with plain string literals, and the decoder scaffolding removed
  - operator-helper objects (`===`/`!==`/`<`) are inlined
  - control-flow flattening (`"0|1|2".split("|")` + `switch` in a loop) is
    restored to the original statement order
  - `!![]`/`![]`, hex literals, computed member access and constant
    arithmetic are normalized
  - the obfuscator's outer IIFE wrapper is unwrapped
  - top-level identifiers are renamed to meaningful names using
    `renames.json` (position + declaration kind + a fingerprint of the
    strings/numbers/property names in the declaration, so renames only apply
    when the declaration still looks like the one the name was chosen for;
    skipped renames are logged)
- `run.mjs` — sync driver: deobfuscates JS under `src/` and `public/`,
  formats HTML/CSS with Prettier, copies other upstream files as-is,
  regenerates `README.md` with the fork header (original copyright holder
  credit, upstream link, license terms), removes files deleted upstream,
  and updates `.upstream-sha`. It never touches `tools/`, `.github/` or
  `.git/`.
- `renames.json` — ordered rename table per file, derived from the manual
  deobfuscation of v2.0.3 (265 top-level identifiers).

Upstream code is never executed by the pipeline; it is only parsed and
transformed, then verified with `node --check` in the workflow. If
deobfuscation or verification fails, the workflow fails before pushing.

## Run manually

```bash
cd tools/deobfuscate && npm ci
node run.mjs --upstream /path/to/upstream-checkout --repo ../.. --sha <upstream-sha>
```
