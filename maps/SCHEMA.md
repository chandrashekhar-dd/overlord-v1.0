# Overload Map JSON Schema (`ovl_map_v1`)

Canonical JSON format for Overload maps loaded by `buildMapFromJson(mapData)` in [index.html](file:///home/antigravity/chandrashekhar-dd/overlord-v1.0/index.html) and exported by the upcoming `editor.html`.

## Coordinate Convention (Unambiguous Grid-Aligned Min-Corner)

All axis-aligned boxes and zones use **min-corner coordinates in meters**:

| Field | Meaning |
| --- | --- |
| `x` | Minimum X coordinate (west edge) in meters |
| `z` | Minimum Z coordinate (north edge) in meters |
| `w` | Size along `+X` (width / east-west span) in meters |
| `d` | Size along `+Z` (depth / north-south span) in meters |
| `y` | Base elevation (bottom surface) in meters |
| `h` | Vertical height along `+Y` in meters |

Internal Three.js box center is always computed as:
`(x + w / 2, y + h / 2, z + d / 2)`.

World orientation follows Haven:
- North (`-Z`): typically Defender side
- South (`+Z`): typically Attacker side
- West (`-X`): typically Site A
- East (`+X`): typically Site B (or C on 3-site maps)

## Top-Level Structure

```json
{
  "version": 1,
  "id": "bazaar",
  "name": "Bazaar",
  "subtitle": "2-Site Desert Courtyard",
  "theme": "desert",
  "defaultLighting": "GOLDEN",
  "bounds": { "minX": -28, "maxX": 28, "minZ": -26, "maxZ": 26 },
  "floors": [],
  "walls": [],
  "ramps": [],
  "crates": [],
  "doors": [],
  "roofs": [],
  "sites": [],
  "spawns": { "atk": [], "def": [], "dm": [] },
  "callouts": [],
  "decor": { "lanterns": [], "flags": [], "grassZones": [] }
}
```

### Top-Level Fields

- `version` *(number, required)*: Must be `1`.
- `id` *(string, required)*: Lowercase URL-safe identifier (`a-z`, `0-9`, `-`, `_`).
- `name` *(string, required)*: Display title shown in Lobby and HUD.
- `subtitle` *(string, optional)*: Short tag shown in Lobby selector (e.g., `"2-Site Desert Courtyard"`).
- `theme` *(string, optional)*: `"alpine" | "desert" | "industrial" | "snow"` (default `"alpine"`). Applies lightweight cached Stylized material tints without duplicating textures.
- `defaultLighting` *(string, optional)*: `"DAY" | "GOLDEN" | "TWILIGHT"` (default `"DAY"`).
- `bounds` *(object, required)*: Playable world bounding box `{ minX, maxX, minZ, maxZ }` in meters. Drives movement clamping, BFS navigation grid dimensions, minimap projection, and directional shadow frustum fitting.

## Geometry Arrays

### `floors`
Walkable horizontal slabs.
```json
{ "x": -26, "z": -24, "w": 52, "d": 48, "y": 0, "h": 0.3, "mat": "stoneFloor", "solidBase": true }
```
- `h` *(optional, default `0.3`)*: Visual slab thickness below `y` (top surface is always at `y`).
- `solidBase` *(optional, default `true` when `y > 0`)*: When `y > 0.05` and `solidBase !== false`, automatically seals a foundation collider from `y = 0` to `y` in `solids` (`foundation: true`) plus a matching stone plinth skirting so players/bots can never clip underneath elevated platforms.

### `walls`
Solid architectural walls.
```json
{ "x": -28, "z": -26, "w": 56, "d": 2, "y": 0, "h": 6.4, "mat": "plaster", "trim": true, "windows": true }
```
- `trim` *(optional, default `true`)*: Adds Style 3 stone plinth skirting (`0.38m` high) and upper timber cornice/frieze band.
- `windows` *(optional, default `false`)*: Adds recessed decorative upper-story shuttered window frames on faces `>= 4.6m` tall (visual-only, zero collision).

### `ramps`
Sloped walkable connectors between two elevations.
```json
{ "x": 15, "z": 6, "w": 5, "d": 5, "y0": 0, "y1": 1.6, "dir": "-z", "mat": "stoneBase" }
```
- `y0`: Elevation at the start edge (lowest/entry end).
- `y1`: Elevation at the end edge (exit end).
- `dir`: Direction of travel from `y0` to `y1`:
  - `"+x"`: `y0` at `minX` (`x`), `y1` at `maxX` (`x + w`)
  - `"-x"`: `y0` at `maxX` (`x + w`), `y1` at `minX` (`x`)
  - `"+z"`: `y0` at `minZ` (`z`), `y1` at `maxZ` (`z + d`)
  - `"-z"`: `y0` at `maxZ` (`z + d`), `y1` at `minZ` (`z`)
- Generates a solid sloped wedge mesh with world-space box UVs, registers an interpolated `floors` zone for `getFloorY()`, and updates BFS navigation connectivity.
- Recommended slope: keep rise per meter `<= 0.45` (player/bot `STEP_H = 0.72m`).

### `crates`
Tactical cover boxes registered in `solids`.
```json
{ "x": -20, "z": -2, "w": 2.0, "d": 2.0, "y": 0, "h": 1.8, "mat": "woodCrate" }
```
- Automatically adds Style 3 edge battens and top/bottom rims via `frameWoodCrate(...)` when `mat` is `"woodCrate"` or `"radGreen"`.

### `doors`
Destructible cyan-accent Garage-style blast doors wired to Blackout dimming, energy lock shooting, minimap bars, and `invalidateStaticShadows()`.
```json
{ "x": -12, "z": -4, "w": 0.4, "d": 4.0, "y": 0, "h": 3.4, "axis": "z", "hp": 60 }
```
- `axis`: Orientation of the door opening:
  - `"x"`: Leaves slide along the X axis (doorway spans width `w`).
  - `"z"`: Leaves slide along the Z axis (doorway spans depth `d`).
- `hp` *(optional, default `60`)*: Shootable cyan center lock HP while doors are sealed.
- Also spawns a wall-mounted toggle switch next to the door so players can seal/open it (`E` / action button).

### `roofs`
Visual overhead roofs / market canopies (added to `rayCeils` for raycast occlusion, never blocks walking).
```json
{ "x": -26, "z": -10, "w": 14, "d": 5, "y": 5.2, "h": 0.35, "mat": "terracottaRoof", "rafters": true }
```
- `h` *(optional, default `0.35`)*: Slab thickness.
- `rafters` *(optional, default `true`)*: Adds stepped wooden rafters underneath the overhang.

## Gameplay Zones & Spawns

### `sites`
Bomb plant zones (supports 2-site or 3-site maps seamlessly).
```json
{ "id": "A", "x": -22, "z": -5, "w": 6, "d": 6, "y": 0 }
```
- `id`: `"A" | "B" | "C"`.
- Generates glowing plant zone perimeter bars, plant zone decal, painted site stencil decal, minimap overlay, and BFS bot objective field.

### `spawns`
```json
{
  "atk": [{ "x": -4, "z": 19, "y": 0, "yaw": 0 }],
  "def": [{ "x": -4, "z": -19, "y": 0, "yaw": 3.14159 }],
  "dm":  [{ "x": 0, "z": 0, "y": 0, "yaw": 0 }]
}
```
- `atk` *(required, 1–5 entries)*: Attacker spawns (`yaw` in radians, `0` faces `-Z` / North).
- `def` *(required, 1–5 entries)*: Defender spawns (`yaw = π` faces `+Z` / South).
- `dm` *(optional)*: Deathmatch FFA spawns; falls back to combined `atk`, `def`, and site edges when omitted.

### `callouts`
Named HUD zone pills (shown in `#zonePill` and enemy spot banners).
```json
{ "name": "MID COURTYARD", "x": -10, "z": -12, "w": 22, "d": 24 }
```

## Optional `decor`

```json
{
  "lanterns": [{ "x": -18, "z": -2, "y": 3.4 }],
  "flags": [{ "x1": -10, "z1": -4, "y1": 5.5, "x2": 10, "z2": -2, "y2": 5.5 }],
  "grassZones": [{ "x": -8, "z": 12, "w": 16, "d": 8, "y": 0 }]
}
```
- `lanterns`: Warm glowing lantern housings merged with additive flicker halos (reactive to Blackout & lighting presets, zero extra `PointLight`s).
- `flags`: Wind-swaying overhead pennant garlands (`y` should be `>= 4.4m` for clear sightlines).
- `grassZones`: Regions populated with single-draw-call `InstancedMesh` tapered grass tufts (theme-tinted: olive for `alpine`, dry sage/straw for `desert`, muted moss for `industrial`, frosted scrub for `snow`).

## Supported Materials (`mat`)

Standard Stylized map materials:
`plaster`, `stoneBase`, `redWall`, `blueWall`, `woodBeam`, `redTimber`, `garageWood`, `roofTile`, `terracottaRoof`, `stoneFloor`, `grassFloor`, `dirtFloor`, `woodFloor`, `woodCrate`, `radGreen`, `kingdomMetal`, `hvacBlue`, `cyanDoor`, `hay`, `tarp`, `tarpBrown`, `barrelTan`, `lotusFrieze`, `frieze`, `shutter`, `solarPanel`, `chalkGreen`.

## Validation & Draft Playtesting

- Store draft JSON under `localStorage["ovl_editor_draft_map"]`.
- Launch `index.html?map=draft` to load and playtest immediately with a `BACK TO EDITOR` button (`./editor.html`).
- Ensure every doorway/corridor is `>= 2.6m` wide (minimum `>= 1.5m` for bot BFS radius `RAD = 0.36m`) and every spawn sits outside all `solids`.
