# SigTrak Overview

Read-only executive overview of the SigTrak C2 modules — React 18 + TypeScript + Tailwind + Vite,
reading live Firestore (project `fieldcom-8159b`, staging collections) with a mock feed for demos.

Single route: `/overview`. There is no authentication in this app; it consumes a session placed in
`localStorage`/`sessionStorage` by the host SigTrak application (see `src/lib/session.ts`).

---

## Modules and collections

| Section | Firestore collection | Notes |
| --- | --- | --- |
| Operations | `staging-operations` | status Active/Dormant/Completed, type Internal/External |
| Incident Logs | `staging-battle-logs` | precedence + severity (`high`/`medium`/`low`/`pending`) |
| Reports | `staging-reports` | inbox/sent partition by team id, unread-first ordering |
| SITREP | `staging-sitreps` | free-text message parsed by `utils/sitrepParser.ts` |
| SOS History | `staging-SOS` | beacon **state**; history is derived (see limitations) |

Supporting collections: `staging-config` (organisation refs used in queries) and `staging-teams`
(team ids resolved to names, cached 60 s). Records are scoped to the session org via
`organisation` / `organisations[]` references.

---

## What the dashboard does

- **KPI strip** — one tile per module: total, 7-day sparkline, day-over-day delta, composition
  (`1H · 1M · 1L`, `3 active · 1 external`). Tiles are click targets.
- **Attention strip** — exception-first queue: active SOS → flash/immediate signals → high-severity
  logs → unread reports → dormant operations, with age and jump-to-section.
- **Section navigator** — one module at a time; only sections allowed by the command level's
  `FeaturePrivilege` are shown.
- **Search & filters** — cross-module keyword search, match counts per section, time range
  (24h/7d/30d/all/custom). Filter state, section and data source live in the URL, so a view is shareable.
- **Presentation mode** — full-screen deck (Overview + one slide per module) built from the currently
  filtered data. Auto-advance every 20 s, kiosk mode (`K`), fullscreen (`F`), and Print/PDF which
  renders every slide as one A4-landscape page.
- **SOS alerting** — persistent, acknowledge-required banner with repeating audible alert while an
  activation is unacknowledged and still open.
- **Mock feed** — Settings → Data source switches to synthetic data, marked by a permanent
  "MOCK DATA — NOT LIVE" strip. `?mock=1` turns it on directly.
- **CSV export** — exports the section currently shown.

The layout is a fixed viewport (`h-dvh`, `overflow-hidden`): the page never scrolls, each section
scrolls internally. Section modules are lazy-loaded.

---

## Configuration

| Setting | Where | Purpose |
| --- | --- | --- |
| Firebase project config | `src/lib/firebase.ts` | public web SDK config (safe in a client bundle) |
| `VITE_SIGTRACK_BASE_URL` | environment / `.env` | enables "Open record" and "View all" deep links into the main app; links are hidden when unset |
| Organisation session | `localStorage` (`organizationDocId`, `organizationConfig`) | org/team/level; written by the host app |

Classification marking (`RESTRICTED — FOR OFFICIAL USE`) is a display constant in
`src/features/overview/types/branding.ts`, not a data classification engine.

---

## Architecture

```
src/
├── features/overview/
│   ├── components/            # presentational + page shell
│   │   ├── OverviewPage.tsx   # page composition: state, hooks, layout
│   │   ├── AttentionQueue.tsx  MetricsBanner.tsx  Sparkline.tsx
│   │   ├── SitrepSummary.tsx  OperationsSummary.tsx  LoggingSummary.tsx
│   │   ├── ReportsSummary.tsx SosHistorySummary.tsx
│   │   ├── SummaryCard.tsx    # shared card shell (header/body/footer)
│   │   ├── SectionNavigator.tsx  CardPagination.tsx  HighlightText.tsx
│   │   ├── SosAlertBanner.tsx  MockDataBanner.tsx
│   │   ├── header/OverviewHeader.tsx
│   │   ├── presentation/      # deck shell, slide renderer, print brief, slide models
│   │   └── states/            # loading / empty / error states
│   ├── hooks/                 # one per module + URL state + SOS alert state
│   ├── services/              # Firestore listeners (index-safe, client-side sort)
│   ├── types/                 # record types, section metadata, branding constants
│   ├── utils/                 # pure: formatters, filters, analytics, CSV, links
│   └── __tests__/
├── hooks/useAuthSession.ts    # reads the host session
├── lib/                       # firebase client, session helpers, mock data
├── pages/Overview.tsx         # route wrapper
└── types/index.ts             # session contract (single source)
```

Conventions: components never touch Firestore, hooks never touch JSX, services return domain
records, `utils/*` stay pure and are the only thing unit-tested. `strict` TypeScript, no `any`.

---

## Commands

```bash
npm run dev      # Vite dev server
npm run lint     # ESLint 9 flat config
npm test         # node --test on utils (formatters, filters, SOS event log, SITREP parser)
npm run build    # tsc && vite build
```

---

## Known limitations

- **No authentication.** Firestore rules must be permissive for a signed-out client; do not treat
  this build as access control.
- **SOS history is reconstructed client-side.** `staging-SOS` only holds live beacon state, so
  activation/resolution transitions are recorded in `localStorage` (500 events, per browser). A real
  `sos-history` collection would be the correct source.
- **Full-collection listeners.** Each section subscribes to every record for the org and sorts/filters
  client-side. Fine at staging volume; needs `orderBy` + `limit` before it grows.
- **Mock data ships in the bundle** (`src/lib/mockData.ts`), since the demo toggle is part of the UI.
- **Print/PDF** depends on the browser's print pipeline; pagination has not been verified in a print preview.
- **No error boundary** — a render error blanks the dashboard.
