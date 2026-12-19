# Tickbento

**Tidy, compartmented daily tasks for small teams.**

Tickbento splits each project into *boxes* (Today, Later, Waiting, Done) so a day's work fits on one screen. This repository holds the open-source API that powers the hosted app.

## Features

- Projects and boxes with fast keyboard shortcuts ([docs/shortcuts.md](docs/shortcuts.md))
- CSV export of any project ([docs/export.md](docs/export.md))
- Signed webhooks for task and project events ([docs/webhooks.md](docs/webhooks.md))
- Bulk actions: move many tasks between projects at once
- Plans with SSO on Enterprise ([docs/sso.md](docs/sso.md), [docs/billing.md](docs/billing.md))

## Quick start

Requires Node.js 22.18 or newer.

```bash
npm install
npm run dev        # API on http://localhost:3000 with a demo workspace
npm test
```

Try it:

```bash
curl http://localhost:3000/projects/prj_launch/tasks
curl http://localhost:3000/projects/prj_launch/export.csv
```

See [docs/self-hosting.md](docs/self-hosting.md) for configuration.

## Project layout

| Path | What's in it |
|---|---|
| `src/app.ts` | HTTP routes |
| `src/auth/` | Login and session cookies |
| `src/projects/` | Project operations such as bulk move |
| `src/export/` | CSV export |
| `src/webhooks/` | Delivery and signatures |
| `src/billing/` | Invoices |
| `src/dashboard/` | Home dashboard summary |
| `src/client/` | Web client logic (keyboard shortcuts) |
| `docs/` | User documentation |

## Feedback

Found a bug or missing something? [Open a feedback issue](https://github.com/Shivam-Katare/tickbento/issues/new?template=feedback.yml). We read every one each week.

## License

MIT
