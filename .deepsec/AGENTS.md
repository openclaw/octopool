# Agent setup

This is a deepsec scanning workspace. Each registered project keeps
hand-curated context in `data/<id>/INFO.md` — open the relevant one
when asked to scan or refresh project setup.

## Common tasks

- **Set up a project for scanning**: read
  `node_modules/deepsec/SKILL.md`, then fill `data/<id>/INFO.md` from
  the target codebase.
- **Add a new project**: run `deepsec init-project <root>` — it
  scaffolds `data/<id>/` and prints/writes the setup prompt for the
  new project.
- **Write a custom matcher** (only after a real true-positive shows you
  a pattern worth keeping): read
  `node_modules/deepsec/dist/docs/writing-matchers.md`.
- **Edit hand-written workspace code**: omit explanatory comments by default.
  Express intent in names and code. Test important invariants. Preserve
  documentation, licenses, legal notices and tool directives. Remove trailing
  spaces and blank lines left by deleted comments.

## Reference

The deepsec skill is at `node_modules/deepsec/SKILL.md` (after
`pnpm install`). The full docs ship at
`node_modules/deepsec/dist/docs/`.
