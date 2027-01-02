---
description: Core architecture, visual quality bar, mobile Safari constraints, and editing rules for Overload (3D browser tactical FPS on Haven).
---

# OVERLOAD — Agent Rules & Architecture

## 1. Project Overview
- **Game:** Overload — a browser-based 3D tactical FPS inspired by Valorant, hosted statically on **GitHub Pages**.
- **Target Device:** **iPhone 13 (Mobile Safari, landscape mode)** first, with desktop mouse/keyboard support.
- **Stack:** Vanilla HTML/CSS/JS, **Three.js r128** (`cdnjs`), **PeerJS 1.5.5** (`jsdelivr`). **No build step, no npm bundler, no external image/model assets.**

## 2. Non-Negotiable Constraints
1. **Performance on iPhone 13:**
   - Keep all static map geometry merged through `GeoBatcher` (one draw call per material, ~25–35 draw calls total).
   - Never add dozens of individual `Mesh` objects with `castShadow = true` for decorative trim.
   - Keep `GFX: HIGH / 60 FPS` toggle working (`highGfx` controls pixel ratio `1.5` vs `1.0` and dynamic shadows).
   - Keep pooled bullet tracers (`TRACER_POOL`), pooled sparks (`SPARK_POOL`), and throttled minimap redraws (~18 Hz).
2. **Visual Quality Bar (No Primitive Box Maps):**
   - Use world-space UV tiling via `B.box(...)` so procedural textures never stretch.
   - Match the Haven Bhutanese visual style: cream brick-and-plaster walls, weathered stone bases, crimson/red timber framing, painted lotus/corbel friezes, overhanging tiled roofs, wooden shutters, glowing cyan metallic doors, draped radianite crates, prayer flags, string lights, and ground AO contact strips.
3. **Preserve Gameplay When Editing the Map:**
   - Do **not** alter weapons, radial weapon swipe wheel (`#weapHub` / `#weapWheel`), touch controls, HUD layout, low-anchored kill medallion (`#killMed`), bot AI/strafing, Deathmatch FFA rules, or PeerJS netcode unless explicitly asked.
   - Every walkable floor/ramp must register with `addFloor(...)` and every blocking solid must register with `addSolid(...)` or `solidBox(...)` so player movement, analytical 3D raycasts (`raycastEnv`), and BFS bot pathfinding (`siteFields`) stay in sync.
   - Never block bot BFS paths between spawns and A/B/C sites (verify gaps >= 1.5 m wide at doorways).

## 3. Codebase Map (`index.html` Sections)
The script is organized into 9 numbered blocks so you can make surgical edits without reading the entire file unnecessarily:
1. `// 1. HAVEN 38x42 ARCHITECTURE, TEXTURES, SKY & 60FPS/GFX TOGGLE` — `GRID` (38 cols × 42 rows, `CS = 2.2m`), `TEX`, `MAT`, `GeoBatcher`, floors/ramps, perimeter buildings, site landmarks.
2. `// 2. FAST COLLISION, RAMP FLOOR HEIGHTS & ANALYTICAL RAYCASTING` — `getFloorY`, `playerFree`, `navFree`, `raycastEnv`, `hasLOS`.
3. `// 3. GAME MODES, SPAWNS & DYNAMIC 10-ACTOR HUMANOID RIG POOL` — `MODES` (`bots5`, `t4v4`, `t3v3`, `t1v1`, `dm`), spawns, `actorPool`, `TRACER_POOL`, `SPARK_POOL`, `finisherBeam`.
4. `// 4. WEAPONS, STYLIZED VIEWMODELS, SMOOTH CAMERA & RADIAL SWIPE WHEEL` — `W`, viewmodels, touch controls, radial wheel.
5. `// 5. PEERJS ONLINE MULTIPLAYER ROOMS` — `NET`, `hostCreateRoom`, `clientJoinRoom`, `handleHostMsg`, `handleClientMsg`.
6. `// 6. OVERLOAD LOBBY UI` — Offline/Online switcher, mode tabs, name input (`localStorage`), team selection, bot fill, `?room=OVL-XXXX` invite links.
7. `// 7. AUDIO, HUD, SHOOTING, ABILITIES & MINIMAP` — Web Audio synthesis, kill medallion, top bar, scoreboard, smoke/wall/flash/dash/scan, minimap.
8. `// 8. MATCH CONTROLLER, DEATHMATCH FFA, BOT AI & HOST-AUTHORITATIVE COMBAT` — rounds, Deathmatch instant respawn, host damage, bot BFS + strafing.
9. `// 9. SILKY 60 FPS MAIN LOOP` — live 3D lobby camera pan, smoothed touch look, weapon sway/bob/recoil, HUD updates.

## 4. Multi-Map & Editor Pipeline (`ovl_map_v1`)
- Canonical map schema is documented in [maps/SCHEMA.md](file:///home/antigravity/chandrashekhar-dd/overlord-v1.0/maps/SCHEMA.md) (grid-aligned min-corner coordinates: `x, z, w, d, y, h`).
- Available maps are listed in [maps/registry.json](file:///home/antigravity/chandrashekhar-dd/overlord-v1.0/maps/registry.json) (`haven` built-in default, `bazaar` lazy-loaded from `./maps/bazaar.json`).
- All map-owned 3D objects live under `mapRoot` and are cleaned up by `disposeActiveMap()` without touching shared Stylized textures, `.glb` models, `envMapCache`, pooled VFX, or sky dome.
- `?map=draft` loads `localStorage['ovl_editor_draft_map']` via `buildMapFromJson()` and shows `BACK TO EDITOR` (`./editor.html`).

## 5. Verification Checklist Before Every Commit
- Extract the inline `<script>` and verify syntax cleanly (`node --check`).
- Confirm all `{ }`, `( )`, `[ ]` match and no undefined globals were introduced.
- If map geometry or solids changed, run a quick Python/Node BFS check confirming all 5 `ATK_SPAWNS` and `DEF_SPAWNS` can reach Sites `A`, `B`, and `C`.
- Keep commits small, single-pass, and focused to conserve agent quota.
