# Baldr reference index

Start with [AGENTS.md](../AGENTS.md). For a project overview see [current state](CURRENT_STATE.md). Open only the relevant reference.

| Task | Where to look |
| --- | --- |
| Agent rules and maintenance | [راهنمای ایجنت‌ها](AGENT_WORKFLOW_FA.md) |
| Local preview | Run `./start-baldr.sh` from the repository root. Django runs on 127.0.0.1:8000, Next on 127.0.0.1:3000. Use Ctrl+C to stop. See the [root README](../README.md) for dependency setup. |
| Frontend | From frontend run `node_modules/.bin/tsc --noEmit --incremental false`. Stop dev before `npm run build` because both use .next. |
| Backend | From backend run `.venv/bin/python manage.py check` and `.venv/bin/python manage.py test catalog`. Review migrations before applying. |
| Home layout | [Current guide](FOSCARINI_ARTISTIC_EDITION_SPEC.md) under راهنمای جاری صفحهٔ خانه. Check against page.tsx and editorial-home.css. |
| Assets | [Asset log](Final_Assets_Integration_Log_FA.md), original assets in Final/ |
| Admin | [Admin guide](Admin_Panel_Complete_Guide_FA.md), verify current fields in catalog/admin.py |
| Planning | 01-strategy/ for business goals, 02-architecture/ for design and hosting, 03-data-model/ and ../data-templates/ for product fields |
| History only | [Previous handover](https://github.com/MobinShekari84/Baldre-Website/blob/466cd36f34f0f1f9b90b665f264f3a28bae93c9c/md-files/SESSION_HANDOVER.md), older benchmarks, contracts, backups and pdf-reports |

Keep new project notes in md-files/. Archived instructions and deployment reports are historical. Verify live status separately.
