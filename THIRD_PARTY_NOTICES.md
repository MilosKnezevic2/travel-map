# Third-party notices

Travel Map includes or connects to the following map components and data sources.

## MapLibre GL JS

- Project: <https://maplibre.org/maplibre-gl-js/docs/>
- Copyright: MapLibre contributors
- Licence: BSD 3-Clause
- Use: interactive 3D globe and 2D map renderer

The complete licence text is distributed by the `maplibre-gl` package in the application dependency tree.

## OpenFreeMap, OpenMapTiles, and OpenStreetMap

- Service: <https://openfreemap.org/>
- Use: online vector map styles, tiles, fonts, and sprites
- Map style and schema: OpenMapTiles contributors
- Map data: © OpenStreetMap contributors, available under the ODbL

The required attribution remains visible in the interactive map. Online map detail requires an internet connection.

## Natural Earth

- Project: <https://www.naturalearthdata.com/>
- Source repository: <https://github.com/nvkelso/natural-earth-vector>
- Licence: public domain
- Use: bundled low-detail country boundaries for the offline globe fallback
- Source revision: `9380cca83db5f9aef52d5e762765100745f84b27`
- Source file: `geojson/ne_110m_admin_0_countries.geojson`
- Bundled file SHA-256: `5AB93A96C513CE305B2BC740E9347304C5D35598C831ABC9C7875B9C5A1429F6`

Only the geometry and a minimal country-name property are retained in the bundled copy.
