# Architecture

## Overview

```mermaid
flowchart TB
  subgraph Browser
    UI[Next.js interface] --> Store[Profile store in localStorage]
    UI --> Engine[Rules engine]
    Store --> Engine
    UI --> Track[Event recorder]
  end
  subgraph Server["Server target only"]
    E["/api/events"] --> DB[(PostgreSQL)]
    F["/api/feedback"] --> DB
    N["/api/narrative"] --> C[Claude API]
  end
  Track -. validated events .-> E
  UI -. rating and comment .-> F
  UI -. after consent .-> N
```

## Two build targets

| | Static | Server |
| --- | --- | --- |
| Command | `npm run build:static` | `npm run build` |
| Output | `career-signal/` at the repository root | `.next` |
| Hosting | GitHub Pages | Any Node host |
| Core journey | Complete | Complete |
| Analytics | In this browser only | Also stored in PostgreSQL |
| Feedback | In this browser only | Stored in PostgreSQL |
| AI drafts | Not available | Available when configured |

API routes are named `route.server.ts`, and only the server target recognizes that extension. Next.js uses `.next` as the working folder for an export too, so a static export replaces an earlier server build. The export script fails if an `api` folder appears in the output.

## Code layout

| Folder | Responsibility |
| --- | --- |
| `src/lib/domain` | Skills, roles, sample students and schemas |
| `src/lib/engine` | Evidence, ranking, map, positioning, claims and résumé reading. Pure functions |
| `src/lib/analytics` | Event schema, metrics, simulation and recorder |
| `src/lib/server` | Database, request guards and drafting |
| `src/components` | Interface, grouped by area |
| `src/app` | Routes |

## Data

| Data | Where it lives | Leaves the device |
| --- | --- | --- |
| Profile, saved items, positionings | `localStorage` | Only the parts shown in the consent dialog, when a draft is requested |
| Résumé text | Memory while the dialog is open | Never |
| Usage events | `localStorage`, up to 1,000 | On the server target, with no free text |
| Feedback comment | Submitted by the person | On the server target |

Stored data carries a version and is validated when read. Damaged data leads to a clean start. Sample students use a separate key, so a demonstration cannot overwrite a real profile.

## AI drafting

1. The person asks for a draft and sees what will be sent. The name is left out.
2. The server checks the origin, size, schema and rate limit.
3. The rules engine rebuilds the evidence ledger, so the browser cannot supply its own.
4. Claude returns structured output, which is validated again. A draft that cites an unknown experience is discarded.
5. The interface runs the same claim checks used for typed text, and nothing is applied until the person accepts.

The model is set with `CAREER_SIGNAL_MODEL`. If the service is missing, slow or declines, the existing text remains and a retry is offered. Automated tests use a stand-in client. **The live service has not been called from this project yet.**

## Security

- Secrets are read only on the server and never use a public prefix.
- Bodies are limited in size and parsed with strict schemas.
- Queries use parameters.
- Cross site writes are refused.
- Row level security is on with no policies, so only the owning server role has access.
- Errors are logged by status or code, never with content.

## Authentication

There is none, because no personal profile is on a server. Sync between devices would require accounts, row level policies per person and a deletion process.

## Limits to address before growth

| Limit | Change needed |
| --- | --- |
| The rate limiter and the daily AI ceiling live in one process | Move both to PostgreSQL or Redis before running several instances |
| The limiter reads `x-forwarded-for` | Trust it only behind a proxy that sets it |
| No retention job | Delete events after a stated period, for example 180 days |
| Security headers apply to the server target only | GitHub Pages does not allow custom headers |

## Decisions

| Decision | Reason |
| --- | --- |
| Rules for ranking | Reasons must be exact |
| Commit the static export | Matches how this repository ships the Degree Ledger, so a deploy never depends on a build |
| Any PostgreSQL | Supabase works through its connection string without locking the code to it |
