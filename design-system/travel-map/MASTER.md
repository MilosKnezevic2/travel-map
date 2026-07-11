# Travel Map Design System

> For a specific page, check `pages/<page-name>.md` first. Page rules override this file only where explicitly stated.

## Product character

Travel Map is a calm cartographic journal: immersive when exploring the globe, structured when planning, and personal when reading memories. It must feel warm and trustworthy rather than futuristic, gamified, or like a generic admin dashboard.

Principles:

- Map first, content always understandable without the map.
- Dense planning information without visual noise.
- Personal media gets visual priority inside a trip.
- Light and dark themes have equal quality.
- Motion explains spatial change; it never blocks navigation.
- Desktop and narrow layouts share the same hierarchy, not merely scaled dimensions.

## Typography

Use self-hosted Plus Jakarta Sans variable font for all interface text.

- Body: 400–500.
- Labels and controls: 600.
- Headings: 600–700.
- Minimum body size: `1rem`.
- Body line-height: 1.55–1.7.
- Reading measure: 65–75 characters.
- Use tabular numerals for dates, money, duration, and distances.

Do not use handwritten fonts in the application UI. User journals provide the personality; controls remain highly legible across English, German, and Serbian Latin.

## Core palette

### Light theme

| Token | Value | Purpose |
| --- | --- | --- |
| `--color-canvas` | `#F4F1EA` | Warm map-paper background |
| `--color-surface` | `#FFFEFA` | Primary surfaces |
| `--color-surface-raised` | `#FFFFFF` | Menus and dialogs |
| `--color-ink` | `#142126` | Primary text |
| `--color-ink-muted` | `#53656B` | Secondary text |
| `--color-border` | `#D7DFDE` | Dividers and controls |
| `--color-ocean` | `#0E5961` | Brand and primary actions |
| `--color-ocean-hover` | `#0A464D` | Primary hover |
| `--color-focus` | `#147D8A` | Focus ring |
| `--color-visited` | `#167B63` | Visited state |
| `--color-planned` | `#B65F19` | Planned state |
| `--color-wishlist` | `#7250A6` | Wishlist state |
| `--color-danger` | `#B42334` | Destructive actions |

### Dark theme

| Token | Value |
| --- | --- |
| `--color-canvas` | `#091316` |
| `--color-surface` | `#102126` |
| `--color-surface-raised` | `#173038` |
| `--color-ink` | `#F1F5F2` |
| `--color-ink-muted` | `#AABBBE` |
| `--color-border` | `#315058` |
| `--color-ocean` | `#62C1C8` |
| `--color-focus` | `#83DCE2` |

Status never relies on colour alone:

- Visited: solid circular marker with check.
- Planned: diamond marker with calendar cue.
- Wishlist: outlined marker with star cue.

## Spacing and shape

Use a 4 px base scale:

`4, 8, 12, 16, 24, 32, 48, 64`.

- Small control radius: 8 px.
- Card radius: 14 px.
- Sheet/dialog radius: 18 px.
- Pill radius: 999 px.
- Minimum touch target: 44 × 44 px; prefer 48 × 48 px on coarse pointers.
- Adjacent touch targets keep at least 8 px separation.

Avoid arbitrary one-off values. New spacing or radii require a reusable token.

## Elevation

Use borders before shadows. Shadows are subtle and tinted toward the canvas colour.

- Level 0: flat surface with border.
- Level 1: cards and floating filter bars.
- Level 2: side sheets, menus, and date pickers.
- Level 3: modal dialogs only.

Do not use heavy glassmorphism or blur over dense text. Translucency is reserved for the globe overlay where the underlying content remains decorative.

## Layout

### Desktop

- Persistent primary navigation: 72–88 px left rail.
- Globe view: map canvas fills remaining viewport.
- Selected place: right side panel, approximately 360–420 px.
- Planning/detail views: readable content container with a sticky local sub-navigation.
- Reserve all fixed element space; content never hides underneath.

### Narrow/mobile-ready layout

- Bottom navigation for primary destinations.
- Place details open as a draggable bottom sheet.
- Forms use one column.
- Planner days stack vertically; do not require horizontal swipe for core actions.
- The globe always has an accessible list/search alternative.

Test at 320, 375, 414, 768, 1024, 1280, and 1536 px. No horizontal page scrolling.

## Core screens

1. Home: next trip, recent memories, unfinished plans, and compact statistics.
2. Globe: full map, status filters, search, accessible results, selected-place panel.
3. Trips: status tabs, cards/list/timeline, category/tag/year/country filters.
4. Trip creation: short wizard for basics, dates, ordered destinations, and generated days.
5. Trip detail: overview, plan, map, bookings, budget, packing, journal, gallery, review, export.
6. Settings: profile, locale, theme, units, backup location, storage, and privacy.

## Components

### Buttons

- Primary buttons use ocean fill and high-contrast text.
- Secondary buttons use surface fill and visible border.
- Destructive buttons remain neutral until the destructive intent is clear.
- Loading buttons keep their width, disable repeat submission, and announce status.
- Hover changes colour/elevation, not layout dimensions.
- Active press may use `transform: scale(0.98)` without affecting layout.

### Cards

- A card is clickable only if the full card performs one predictable action.
- Interactive cards provide hover, active, and keyboard focus states.
- Do not nest multiple ambiguous click targets.
- Media cards reserve aspect ratio before loading.

### Forms

- Every control has a persistent visible label.
- Validation is inline, specific, and linked with `aria-describedby`.
- Use appropriate `type`, `inputmode`, and `autocomplete`.
- Preserve entered data after validation or network errors.
- Required state is conveyed in text and semantics, not colour alone.

### Dialogs and sheets

- Use native/headless focus management.
- Escape closes non-destructive dialogs.
- Restore focus to the trigger.
- Destructive confirmation names the affected trip/item.
- Side panel becomes bottom sheet on narrow layouts.

## Globe interaction

- Auto-rotation stops on pointer, keyboard, selection, or reduced-motion preference.
- Selecting a pin moves the camera gently and opens the detail panel.
- Clusters communicate count and expand predictably.
- At world zoom show destinations/clusters; reveal cities and attractions progressively.
- Use MapLibre layers rather than hundreds of DOM markers.
- The map canvas has a textual heading, instructions, search, and synchronized result list.
- Map attribution remains visible.

## Motion

- Micro-interactions: 150–220 ms.
- Panels and route changes: 220–300 ms.
- Animate only transform and opacity where possible.
- Never scroll-jack or force parallax.
- Under `prefers-reduced-motion: reduce`, stop globe auto-rotation, camera fly animations, and decorative transitions.

## Accessibility

- WCAG 2.2 AA minimum.
- Text contrast at least 4.5:1; non-text controls at least 3:1.
- Visible 2 px focus ring with 2 px offset.
- Logical DOM and tab order.
- Native semantic elements before ARIA.
- Canvas content has equivalent searchable/list content.
- Icons never stand alone without an accessible name.
- Locale controls expose full language names.

## Performance

- Dynamically import the MapLibre screen.
- Keep the initial non-map renderer under 100 KB gzip where practical.
- Reserve media dimensions to prevent layout shift.
- Generate and use thumbnails; never decode full-resolution gallery originals in a grid.
- Virtualize long media or itinerary lists only when measurements justify it.
- Use skeletons matching final layout, not blank screens.

## Forbidden patterns

- Emoji icons.
- Handwritten UI typography.
- Low-contrast glass panels.
- Colour-only statuses.
- Hover-only information.
- Hidden form labels.
- Unbounded animations or forced auto-rotation.
- Generic raw error messages.
- Horizontal-swipe-only navigation.
- Default library styling shipped without adaptation.

## UI completion checklist

- All three locales fit, including long German labels.
- Light and dark themes pass contrast checks.
- Keyboard and touch flows work.
- Focus remains visible and ordered.
- Empty, loading, offline, success, and error states exist.
- Reduced motion is respected.
- No layout shift on hover or media load.
- No horizontal overflow at target widths.
- Map interactions have a list alternative.
- No emoji icons; use the Lucide set consistently.
