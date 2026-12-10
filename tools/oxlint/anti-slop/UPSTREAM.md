# Anti-slop provenance

- Source: `install-anti-slop` skill bundle (`~/.claude/skills/install-anti-slop/assets/anti-slop`), installed with its `scripts/install.mjs` on 2026-12-10.
- Upstream repository and commit: unknown (the local skill copy carries no git metadata).
- Nested vendored rule: `vendor/eslint-stylistic/` — see its own `UPSTREAM.md` (ESLint Stylistic commit `435c3ea0fd26a5fef9042c4b36b6e165fbbf8d08`).
- Registered plugin: `./tools/oxlint/anti-slop/index.ts` in `.oxlintrc.json`. The Effect plugin (`effect/`) is copied but not enabled (no direct `effect` dependency).

## Local deviations

- Added `package.json` with `"type": "module"` so Node loads the plugin as ESM without the reparse warning.
- Excluded from `tsconfig.json` and Biome: the plugin uses `.ts` import extensions and is run by Oxlint, not compiled by Next.js.
