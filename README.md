# Travel Map

A private, local-first Windows travel planner, journal, media archive, and interactive world map.

> Status: pre-alpha / active development. “Travel Map” is a working title.

## Product principles

- Private and local-first by default.
- Fully useful without an account.
- Offline for data the user owns.
- English, German, and Serbian Latin from the first release.
- Cloud-ready without premature cloud complexity.
- Portable, verified backups and no data lock-in.

## Planned Windows v1

- Visited, planned, and wishlist places.
- Multi-city trips and nested attractions.
- Interactive MapLibre globe/map with pins, filters, clustering, and place cards.
- Daily itinerary, route, transport, accommodation, food, and attraction planning.
- Budgets, expenses, packing lists, links, reservations, and cached weather.
- Daily journals, ratings, observed weather, and separate walking/driving distances.
- Private photo and video albums.
- Verified backup, restore, and privacy-safe PDF/HTML/ZIP exports.

Windows v1 uses one local profile, SQLite, and managed local media. Accounts, sync, subscriptions, cloud media, public links, and mobile distribution belong to a later SaaS phase.

## Technology

- Tauri 2 and Rust.
- React 19, TypeScript 7, and Vite 8.
- pnpm workspace.
- SQLite through a privileged Rust layer.
- MapLibre GL JS.
- i18next and Zod.
- Biome, Lefthook, Vitest, Testing Library, and axe-core.

## Architecture

```mermaid
flowchart LR
  UI["React UI<br/>MapLibre + i18next"] --> APP["Application use cases"]
  APP --> DOMAIN["Pure domain rules"]
  APP --> IPC["Typed Tauri adapter"]
  IPC --> COMMANDS["Rust commands"]
  COMMANDS --> SERVICES["Rust services"]
  SERVICES --> DB["SQLite repositories"]
  SERVICES --> MEDIA["Managed media storage"]
  SERVICES --> BACKUP["Backup and restore"]
```

The renderer never accesses SQLite or arbitrary files directly. Rust owns persistence, filesystem operations, backup, and trusted validation boundaries. See [AGENTS.md](./AGENTS.md) for invariants and implementation rules, and [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) for map data attribution and licences.

## Repository structure

```text
apps/desktop/              React/Vite application and Tauri Rust shell
design-system/travel-map/  Design tokens and interaction rules
packages/                  Shared packages only when real consumers exist
```

## Prerequisites

Windows development requires:

- Node.js 22.12 or newer;
- pnpm 11.7;
- Rust stable MSVC toolchain;
- Microsoft C++ Build Tools with the Desktop C++ workload;
- WebView2 Runtime;
- Git.

## Getting started

```powershell
git clone https://github.com/MilosKnezevic2/travel-map.git
cd travel-map
pnpm install
pnpm dev
```

Use synthetic development data only. Never place personal trips, booking documents, or private media in the repository.

## Commands

```bash
pnpm dev           # Start the Tauri desktop app
pnpm dev:web       # Start only the Vite renderer
pnpm build         # Build the Windows NSIS application
pnpm build:web     # Build only the renderer
pnpm format        # Format and safely fix supported files
pnpm format:check  # Check formatting
pnpm lint          # Run zero-warning linting
pnpm typecheck     # Run strict TypeScript checks
pnpm test          # Run TypeScript tests
pnpm test:rust     # Run Rust tests
pnpm check:rust    # Check Rust formatting and Clippy warnings
pnpm check         # Fast local quality gate
pnpm verify        # Full pre-PR verification
```

## Data and privacy

Authoritative data will live in an operating-system application-data directory resolved through Tauri APIs:

```text
<AppData>/
  data/
  media/originals/
  media/derived/
  cache/
  logs/
```

Database records store logical media keys, not absolute Windows paths. Imported originals are copied into managed storage and remain immutable.

Windows v1 does not upload local data. Network access is limited to explicitly configured map, place-search, and weather services. An ordinary unencrypted export is an ordinary file; private archives require encrypted backup.

## Offline behaviour

Available offline:

- trips, places, saved plans, journals, and reviews;
- imported photos and supported local video previews;
- existing pins and the bundled basic globe experience;
- editing, local search, export, backup, and restore.

May require internet:

- detailed online map tiles;
- searching for a new place by name;
- weather refresh;
- external reservation links.

Cached information remains visible with its last-updated time, and manual pin placement remains available offline.

## Acceptance scenarios

The two primary end-to-end scenarios are:

1. A ten-day trip through multiple cities with stays, transport, sights, food, journals, and media.
2. A one-day Austrian hike with one destination, packing, distances, and a daily review.

Release verification also covers offline restart, repeated visits, 100+ photos, videos, Unicode paths, all three locales, migration upgrades, and a backup/restore round trip.

## Roadmap

1. Foundation — design system, app shell, local profile, SQLite, i18n, and storage boundaries.
2. Trips and globe — travel core, categories, locations, MapLibre pins, filters, and cards.
3. Planner — itinerary, routes, stays, transport, food, sights, weather, budgets, and packing.
4. Journal and media — daily entries, reviews, albums, photo/video import, and gallery.
5. Resilience — backup/restore, portable exports, privacy redaction, installer, and signing.
6. Cloud SaaS — accounts, sync, storage, share links, subscriptions, administration, and GDPR.

## Contributing

- Branch from `dev`.
- Use conventional commits.
- Add tests and all three translations with user-facing changes.
- Never push feature work directly to `main`.
- Never commit secrets or real personal data.

## Licence

Licence decision pending. Do not assume this repository is open source merely because it is public.
