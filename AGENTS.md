# Travel Map — Project Agent Guide

## Product mission

Travel Map is a private, local-first travel planner, journal, media archive, and interactive world map. The Windows v1 must support both a ten-day multi-city holiday and a one-day Austrian hike without forcing them into different data models.

The first release has one local profile and no account. Its domain and storage boundaries must remain ready for a future multi-user web/mobile SaaS without introducing unused cloud infrastructure now.

## Windows v1 scope

- Local SQLite database and managed local media files.
- English, German, and Serbian Latin UI.
- Three user-facing states: `wishlist`, `planned`, and `visited`.
- Multi-city trips, nested places, itinerary, stays, transport, food, sights, weather, budget, packing, journals, reviews, photos, and video.
- Owned data, existing pins, editing, search, backup, and restore work offline.
- Detailed online tiles, geocoding, and weather refresh may require a connection.
- Sharing means local PDF/HTML/ZIP/export packages, not public URLs.

Explicitly defer authentication, cloud sync, billing, collaboration, public links, remote object storage, background GPS tracking, and booking-provider integrations until the SaaS phase.

## Locked technology

- Desktop shell: Tauri 2.
- UI: React, TypeScript, and Vite.
- Workspace/package manager: pnpm workspace.
- Privileged layer: Rust.
- Local database: SQLite, accessed only through Rust.
- Validation: Zod in TypeScript; Rust validates again at the trusted boundary.
- Globe/map: MapLibre GL JS.
- Internationalization: i18next.
- Media: managed local files; SQLite stores metadata and logical keys.
- Formatting/linting: Biome.
- Git hooks: Lefthook.
- Tests: Vitest, Testing Library, axe-core, and Rust tests.

Use strict TypeScript, deny Rust warnings in CI, and commit both pnpm and Cargo lockfiles.

## Architecture

Dependency direction:

`React UI → application use cases → typed ports → Tauri adapter → Rust commands → Rust services → SQLite/filesystem`

Suggested feature layout:

```text
apps/desktop/
  src/
    app/                    Router, providers, layouts, error boundaries
    routes/                 Route-level composition
    features/               trips, places, globe, planner, journal, media, backup
    components/ui/          Accessible reusable primitives
    application/            UI-facing use cases
    infrastructure/tauri/   The only frontend location allowed to invoke Tauri
    infrastructure/map/     MapLibre adapter
    i18n/locales/            en, de, sr-Latn
  src-tauri/
    src/commands/           Thin allowlisted IPC commands
    src/services/           Trusted orchestration and transactions
    src/repositories/       SQLite persistence
    src/storage/            Media and application-data storage
    src/backup/             Snapshot, manifest, restore
    migrations/             Forward-only SQLite migrations
packages/domain/            Pure domain rules once introduced
```

Do not create shared packages before two real consumers need them, except for a pure domain package.

### Boundary rules

- React components never call SQLite, filesystem APIs, or raw `invoke`.
- All Tauri calls pass through one typed adapter that parses responses with Zod.
- Tauri commands validate input and path scope, call a service, and map safe error codes.
- SQL stays in repositories. Multi-step writes use Rust-side transactions.
- Business rules do not live in component event handlers.
- MapLibre objects never enter the domain model.
- Provider responses are normalized at their adapters.
- Raw Rust, SQL, filesystem, and provider errors are never shown to users.

## Persisted data rules

Every user-owned record has:

- a globally unique UUID;
- `owner_id`, even in the single-profile database;
- `created_at` and `updated_at`;
- nullable `deleted_at`;
- a monotonically updated `version`.

Seed one local profile. Never rely on an implicit persisted singleton.

### Trips and places

- A trip may have no dates while in wishlist.
- Historical dates may be exact, month/year, or unknown.
- Duration is derived from dates.
- A trip contains ordered `TripLocation` occurrences and may revisit the same canonical `Place`.
- Locations may nest, for example city → attraction.
- A trip has one primary category and multiple tags.
- Do not automatically mark a trip visited when its end date passes; the user confirms.
- A place may be historically visited and planned again. Preserve both facts and project a primary marker plus a secondary badge.
- Map marker state is derived data, never an authoritative table.

### Values

- Coordinates use WGS84 and validate latitude `[-90, 90]`, longitude `[-180, 180]`.
- Money uses integer minor units plus ISO 4217 currency.
- Distances use integer metres and are formatted for display.
- Ratings are integers from 1 to 5.
- Date-only values remain date-only.
- Instants use UTC; itinerary wall-clock values retain an IANA timezone.
- User text is UTF-8 and is never auto-translated.
- Forecast weather and observed journal weather are separate records.

Any persisted-field change requires a domain invariant, forward migration, Rust validation, typed adapter/Zod parsing, CRUD tests, backup/export handling, translations, and an upgrade test.

## SQLite and migrations

- Enable foreign keys on every connection.
- Use parameterized SQL only.
- Migrations are append-only and ordered; never edit an applied migration.
- Test fresh databases and upgrades from retained fixtures.
- Use a consistent SQLite snapshot/backup API; never copy a live database as backup.
- A destructive migration requires an automatic safety backup and explicit migration test.

## Local data and media

Resolve paths through Tauri APIs. Never hardcode usernames, OneDrive paths, drive letters, or `%LOCALAPPDATA%`.

```text
<AppData>/
  data/travel-map.sqlite3
  media/originals/
  media/derived/
  cache/
  logs/
```

Database rows store logical storage keys, not absolute paths.

On media import:

- validate magic bytes, configured size limits, and disk space;
- compute SHA-256 for duplicate detection;
- copy to a temporary managed path, verify, then atomically rename;
- keep originals immutable;
- treat thumbnails/posters as regenerable;
- support Unicode and long Windows paths;
- do not hard-limit local users to 100 photos; test at least 100 photos per trip plus videos;
- do not physically delete media while any feature references it.

Do not expose broad `file://` access to the renderer.

## Backup, restore, and sharing

A full backup includes a consistent database snapshot, original media, versioned manifest, application/schema versions, hashes, and file sizes. Exclude derived thumbnails, cache, and logs.

- Build archives in a temporary location and atomically finalize them.
- Validate hashes, compatibility, paths, and free disk space before restore.
- Reject absolute paths, `..`, links, and archive traversal.
- Create a safety backup before replacing current data.
- Restore atomically or roll back.
- Offer password-encrypted backups before v1 release.

Share exports exclude booking references, tickets, invoices, private journals, exact home metadata, EXIF GPS, and internal paths by default. Private sections require explicit opt-in.

## Internationalization

Supported locales are `en` (fallback), `de`, and `sr-Latn`.

- All visible text, validation, tooltips, dialogs, toasts, and accessibility labels use i18next.
- New keys must exist in all three locales.
- Use semantic feature namespaces and interpolation/plural rules.
- Use `Intl` for dates, times, numbers, currencies, and distances.
- User content is stored exactly as entered.
- Test long German labels and Serbian characters `č`, `ć`, `š`, `ž`, `đ`.

## Map and offline rules

- MapLibre is an infrastructure adapter, not a domain dependency.
- Bundle a basic offline globe experience.
- Manual pin placement must work without geocoding.
- Never cache or redistribute provider tiles without licence permission.
- Keep provider attribution visible.
- A pin opens a side panel on desktop and a bottom sheet on narrow screens.
- Provide a synchronized searchable/list alternative because WebGL alone is not accessible.
- Test clustering, repeated visits, dateline coordinates, and network failure.

## Security and privacy

- Treat the renderer as untrusted; revalidate privileged requests in Rust.
- Grant the narrowest Tauri capabilities and use a strict CSP.
- Never place secrets in `VITE_*` variables.
- Canonicalize and scope import/export paths.
- Sanitize external URLs and permit only expected `http`/`https` links.
- Never render or execute imported active content.
- Logs exclude journals, booking references, tokens, exact GPS, and full local paths.
- Production builds contain no debug logging or raw stack traces.
- Audit JavaScript and Rust dependencies.
- Local single-profile operation is not full-disk encryption; never describe it as such.
- Public Windows releases require code signing.

## Testing and completion

No unit test depends on live network services. Critical scenarios include:

1. Ten-day multi-city trip with stays, transport, sights, food, journals, and media.
2. One-day Austrian hike.
3. A visited place planned for a future revisit.
4. Approximate historical dates.
5. Journal with rating, weather, and separate walking/driving distances.
6. Import and browse 100+ photos plus videos.
7. Restart and core use while offline.
8. Verified backup/restore round trip.
9. Locale switching across all three languages.
10. Unicode/long paths and corrupt media imports.
11. Privacy-safe share export.

A feature is not complete without loading, empty, offline, error, keyboard, touch, and reduced-motion states where applicable.

## Commands

```bash
pnpm dev
pnpm dev:web
pnpm build
pnpm build:web
pnpm format
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm test:rust
pnpm check:rust
pnpm check
pnpm verify
```

Update this list and README whenever scripts change. Never document commands that do not exist.

## Change discipline

- Branch from `dev`: `feat/*`, `fix/*`, or `update/*`.
- Use conventional commits.
- Never push feature work directly to `main` or `dev`.
- Add migrations, tests, and all three translations with the feature that needs them.
- New dependencies require a concrete need and maintenance/security review.
- Never commit secrets, personal travel records, real bookings, or private photos.
- Use synthetic fixtures only.
- Preserve unrelated user changes.
- Update `CHANGELOG.md` for user-visible changes.

## Roadmap

1. Foundation: app shell, design tokens, local profile, SQLite, i18n, and storage boundaries.
2. Travel core: trips, places, categories, tags, multi-destination hierarchy, and search.
3. Globe: markers, filters, clustering, accessible results, and place card.
4. Planner: days, route, stays, transport, food, sights, weather cache, budget, and packing.
5. Memories: journals, reviews, albums, photos, video, and metadata.
6. Resilience: backup/restore, import/export, privacy-safe sharing, and Windows release.
7. SaaS: accounts, sync, cloud storage, public sharing, billing, and GDPR workflows.
