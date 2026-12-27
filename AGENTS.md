# Baldr · بالدر

Help architects explore installed lights, compare specifications, download resources and contact the Tehran studio.

## Start small

- Check the working tree. Preserve existing edits. For an overview read [current state](md-files/CURRENT_STATE.md). For a specific task go directly to the affected route or model.
- Search for the symbol or heading first. Read the matching block and its dependencies. Use current code and tests to resolve differences with plans. Skip historical logs, backups and exports unless asked.
- Use only the relevant guide below. Run focused checks, report unverified behavior and update current state only for lasting changes. Keep it short by replacing stale facts.

## Task map

- UI or copy — trace the route in `frontend/src/app` and its `en/` entry. Follow re-exports. Check Persian RTL and English LTR. Use [bilingual preview](frontend/.agents/skills/baldr-bilingual-preview/SKILL.md) for browser checks.
- Brand, catalog or bilingual design — use [project context](.agents/skills/baldr-project-context/SKILL.md). Pair light backgrounds with predominantly dark photos and dark backgrounds with predominantly light photos, including the photo backdrop. Publish WebP. Originals live in `Final/`, fonts in `fonts/`, served files in `frontend/public/`. Record generated artwork in `ai-docs/`.
- Data — inspect the relevant block in `frontend/src/data/baldrData.ts` and the matching model, admin, serializer and view in `backend/catalog/`. For mismatches use [catalog parity](backend/.agents/skills/baldr-catalog-parity/SKILL.md). Never infer API success from populated fallback UI.
- Setup, test commands, docs and prior decisions — [index](md-files/README.md).
