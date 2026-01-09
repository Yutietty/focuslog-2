# AGENTS.md
# Instructions for coding agents (Codex)

This repo is a meta repo. Deployable apps live under `apps/*`.

Currently: `apps/web` (Next.js). Planned: `apps/api` (service API) — introduce only when necessary.


## Non-negotiables (absolute rules)

- Never commit secrets (API keys, tokens, private keys) or sensitive data. Do not add real secrets even temporarily.
- Never log PII or secrets. If unsure whether something is PII, treat it as PII and do not log it.
- Never push directly to `main`. Always work on a branch and open a PR.
- 1 PR = 1 purpose. Keep diffs small. Prefer multiple small PRs over one large PR.
- Do not change product scope/spec to “make the code easier”.
  - If spec is unclear, propose a minimal update to `docs/BRIEF.md` in the same PR and explain why.
- Do not add unrelated features, dependencies, or refactors.
  - If a dependency is required, justify it in the PR description and keep it minimal.


## v1 constraints (must obey)

- v1 includes **authentication** and **server-side persistence** (user data stored securely on the backend).
- v1 does **NOT** include AI features:
  - No LLM/API calls for generation/summarization.
  - No “generate suggestions” feature powered by AI.
  - No audio transcription.
- However, v1 SHOULD implement the **UI/UX scaffolding** that will later host AI:
  - Draft suggestions + Approval flow
  - Score display (can be user-set or simple deterministic heuristics)
  - “Coming soon” / disabled generate buttons are acceptable if clearly indicated.


## Repository boundaries

- Root is the meta layer (docs/policies/CI). Do not restructure the repo without explicit instruction.
- `apps/web` is the Next.js (TypeScript) app.
- `apps/api` is a service API app (to be introduced when needed).
- Prefer changes to stay within the relevant app directory. Avoid cross-cutting edits unless requested.


## Required checks (must pass before requesting review / merging)

- web.lint:      cd apps/web && npm run lint
- web.typecheck: cd apps/web && npm run typecheck
- web.test:      cd apps/web && npm run test


## When introducing a new app (e.g., `apps/api`)

- Do NOT add `apps/api` without also:
  1) Defining equivalent quality gates for it (lint/typecheck/test or the stack-appropriate equivalents),
  2) Wiring those gates into CI so PRs cannot merge unless they pass,
  3) Updating this AGENTS.md with the exact commands.
- Keep the first `apps/api` PR minimal: scaffold + gates + one tiny test + docs updates only.


## Working style

- Prefer safe, boring, production-grade code over cleverness.
- Keep changes explainable: each PR must include a short explanation of WHY and WHAT.
- When touching logic, add/adjust tests accordingly.
- Avoid large sweeping edits (formatting-only, mass renames) unless explicitly requested.

### UX / product discipline (v1)
- The app has 4 primary tabs: **INBOX / Decisions / Next / Me**.
- Any suggestion-like object is a **Draft** until the user explicitly **Approves** it.
- Scores must be interpretable: show why a score is high/low (or allow manual editing).
- Keep friction low: quick capture first, structure later.
- Never perform irreversible actions automatically.


## Security / privacy discipline

- Treat all user content (text + attachments) as potentially sensitive.
- Do not log content.
- Use environment variables for all credentials/config.
- Ensure access control: a user can only access their own records.


## Docs consistency (SSOT discipline)

- If implementation changes assumptions, update `docs/BRIEF.md` in the same PR.
- If workflow/commands change, update `README.md`/`AGENTS.md` minimally in the same PR.


## Safety checklist before finishing

- No secrets in git history or diffs.
- No PII in logs.
- Required checks pass locally and in CI.
