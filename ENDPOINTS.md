# Universal Agent - API Endpoints

**Server:** http://91.98.78.198:3001
**Frontend:** http://91.98.78.198:3000

---

## Legende

| Symbol | Bedeutung |
|--------|-----------|
| ✅ | Im Frontend verfügbar |
| ❌ | Nur API (kein UI) |
| ⚠️ | Teilweise im Frontend |

---

## 1. Auth & Health

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| GET | `/health` | ✅ | Settings (System Health) |
| POST | `/auth/token` | ✅ | Auto-Login |

---

## 2. Stats

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| GET | `/api/stats` | ✅ | Dashboard (`/`) |

---

## 3. Tasks

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| POST | `/api/tasks` | ✅ | Chat (`/chat`) |
| GET | `/api/tasks` | ✅ | Chat (`/chat`) |
| GET | `/api/tasks/:id` | ✅ | Chat (Task Details) |
| POST | `/api/tasks/:id/cancel` | ⚠️ | (Button vorhanden) |

---

## 4. Memory

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| POST | `/api/memory` | ✅ | Memory (`/memory`) |
| GET | `/api/memory` | ✅ | Memory (`/memory`) |
| GET | `/api/memory/:id` | ✅ | Memory (Details) |
| GET | `/api/memory/search` | ✅ | Memory (Suche) |
| GET | `/api/memory/recent` | ✅ | Memory (`/memory`) |
| GET | `/api/memory/stats` | ✅ | Memory (`/memory`) |
| DELETE | `/api/memory/:id` | ✅ | Memory (Delete Button) |

---

## 5. Agents

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| GET | `/api/agents` | ✅ | Chat (Agent-Auswahl) |

---

## 6. Scheduler

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| GET | `/api/scheduler/jobs` | ✅ | Scheduler (`/scheduler`) |
| POST | `/api/scheduler/jobs` | ✅ | Scheduler (Create Modal) |
| GET | `/api/scheduler/jobs/:id` | ✅ | Scheduler (Details) |
| PATCH | `/api/scheduler/jobs/:id` | ✅ | Scheduler (Edit Modal) |
| DELETE | `/api/scheduler/jobs/:id` | ✅ | Scheduler (Delete Button) |
| POST | `/api/scheduler/jobs/:id/toggle` | ✅ | Scheduler (Pause/Enable) |
| GET | `/api/scheduler/jobs/:id/executions` | ✅ | Scheduler (History) |
| POST | `/api/scheduler/jobs/:id/run` | ✅ | Scheduler (Run Now Button) |

---

## 7. Workflows

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| GET | `/api/workflows` | ✅ | Workflows (`/workflows`) |
| POST | `/api/workflows` | ✅ | Workflows (Create) |
| GET | `/api/workflows/:id` | ✅ | Workflows (Details) |
| PATCH | `/api/workflows/:id` | ✅ | Workflows (Edit) |
| DELETE | `/api/workflows/:id` | ✅ | Workflows (Delete) |
| POST | `/api/workflows/:id/execute` | ✅ | Workflows (Run Button) |
| GET | `/api/workflows/:id/executions` | ✅ | Workflows (History) |
| GET | `/api/workflow-templates` | ✅ | Workflows (Templates) |

---

## 8. Tools - File

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| POST | `/api/tools/file/read` | ✅ | Tools (`/tools`) - FileTools |
| POST | `/api/tools/file/write` | ✅ | Tools (`/tools`) - FileTools |
| POST | `/api/tools/file/edit` | ✅ | Tools (`/tools`) - FileTools |
| POST | `/api/tools/file/list` | ✅ | Tools (`/tools`) - FileTools |

---

## 9. Tools - Code

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| POST | `/api/tools/code/execute` | ✅ | Tools (`/tools`) - CodeTools |
| POST | `/api/tools/npm/run` | ✅ | Tools (`/tools`) - CodeTools |

---

## 10. Tools - Git

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| POST | `/api/tools/git/status` | ✅ | Tools (`/tools`) - GitTools |
| POST | `/api/tools/git/diff` | ✅ | Tools (`/tools`) - GitTools |
| POST | `/api/tools/git/log` | ✅ | Tools (`/tools`) - GitTools |
| POST | `/api/tools/git/add` | ✅ | Tools (`/tools`) - GitTools |
| POST | `/api/tools/git/commit` | ✅ | Tools (`/tools`) - GitTools |
| POST | `/api/tools/git/push` | ✅ | Tools (`/tools`) - GitTools |
| POST | `/api/tools/git/pull` | ✅ | Tools (`/tools`) - GitTools |
| POST | `/api/tools/git/branch` | ✅ | Tools (`/tools`) - GitTools |

---

## 11. Tools - Data

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| POST | `/api/tools/data/parse-csv` | ✅ | Tools (`/tools`) - DataTools |
| POST | `/api/tools/data/parse-json` | ✅ | Tools (`/tools`) - DataTools |
| GET | `/api/tools/data/tables` | ✅ | Tools (`/tools`) - DataTools |
| POST | `/api/tools/data/table/create` | ✅ | Tools (`/tools`) - DataTools |
| POST | `/api/tools/data/query` | ✅ | Tools (`/tools`) - DataTools |

---

## 12. Tools - Chart

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| POST | `/api/tools/chart/create` | ✅ | Tools (`/tools`) - ChartTools |

---

## 13. Tools - Errors

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| GET | `/api/tools/errors` | ✅ | Tools (Fehler-Log Tab) |

---

## 14. GitHub

| Method | Endpoint | Frontend | Seite |
|--------|----------|----------|-------|
| GET | `/api/github/auth` | ✅ | Tools (`/tools`) - GitHubTools |
| GET | `/api/github/callback` | ✅ | (OAuth Redirect) |
| GET | `/api/github/status` | ✅ | Tools (`/tools`) - GitHubTools |
| POST | `/api/github/disconnect` | ✅ | Tools (`/tools`) - GitHubTools |
| GET | `/api/github/repos` | ✅ | Tools (`/tools`) - GitHubTools |
| GET | `/api/github/repos/:owner/:repo/branches` | ✅ | Tools - GitHubTools |
| GET | `/api/github/repos/:owner/:repo/contents` | ✅ | Tools - GitHubTools |
| GET | `/api/github/repos/:owner/:repo/commits` | ✅ | Tools - GitHubTools |

---

## Zusammenfassung

| Kategorie | Total | Frontend | Nur API |
|-----------|-------|----------|---------|
| Auth/Health | 2 | 2 | 0 |
| Stats | 1 | 1 | 0 |
| Tasks | 4 | 4 | 0 |
| Memory | 7 | 7 | 0 |
| Agents | 1 | 1 | 0 |
| Scheduler | 8 | 8 | 0 |
| Workflows | 8 | 8 | 0 |
| Tools - File | 4 | 4 | 0 |
| Tools - Code | 2 | 2 | 0 |
| Tools - Git | 8 | 8 | 0 |
| Tools - Data | 5 | 5 | 0 |
| Tools - Chart | 1 | 1 | 0 |
| Tools - Errors | 1 | 1 | 0 |
| GitHub | 8 | 8 | 0 |
| **TOTAL** | **60** | **60 (100%)** | **0 (0%)** |

---

## Frontend-Abdeckung: 100%

Alle 60 API-Endpoints sind jetzt im Frontend verfuegbar:
- `GET /health` -> Settings (System Health Card)
- `PATCH /api/scheduler/jobs/:id` -> Scheduler (Edit Modal)
- `POST /api/scheduler/jobs/:id/run` -> Scheduler (Run Now Button)
- `GET /api/tools/errors` -> Tools (Fehler-Log Tab)

---

*Generiert: 2026-01-12*
*Aktualisiert: 2026-01-12 - Volle Frontend-Abdeckung*
