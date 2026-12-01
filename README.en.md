# VoxelCraft

A voxel sandbox in the spirit of Minecraft on Electron + Three.js: an endless world, crafting, mobs, survival/creative modes, flowing liquids and LAN play.

- **Language:** [Русский](README.md) · English
- **Version:** 1.3.0 (distributions were built before the gameplay changes of session 21)
- **Run:** `npm start`
- **Tests:** `npm test` → 103/103
- **Build:** `npm run dist` → packages in `dist/` (list below); `dist/` is ignored by git
- **AppImage without `libfuse2`:** `./dist/VoxelCraft-1.3.0.AppImage --appimage-extract-and-run`

### Build formats

- **Linux:** `deb`, `AppImage`, `rpm`, `pacman`, `apk`, `freebsd`, `tar.gz`, `tar.xz`, `zip`, `7z`
- **Windows:** NSIS installer `VoxelCraft Setup 1.3.0.exe`
- `p5p` is not supported: it needs the `pkgsend` utility from Solaris/IPS, so it is not a Linux format.
- `rpm`, `pacman`, `apk` and `freebsd` need the matching tools (`rpmbuild`, `bsdtar`, etc.); `electron-builder` drives them through `fpm`.

## Changelog (brief)

### Session 1 — stability and worlds

- Fixed the "A user gesture is required to request Pointer Lock" exception: `Input.requestLock()` checks the gesture and never throws; on failure it shows a hint.
- Added multiple worlds: `userData/saves/index.json` plus `world-xxx/world.json` folders, `worlds:list/create` and `world:load/save/delete` IPC, a world list in the menu, migration of old saves and a localStorage fallback.

### Session 2 — trees

- Reworked oak/birch (compact crown near the top) and spruce (tiered cone); a check of 125 chunks found 0 floating trunks and 0 leaves without a trunk.
- Fixed two old tests (jump apex, pickaxe instead of axe). Result: **14/14**.

### Session 3 — textures and lighting

- Fixed flipped side UVs in the mesher (`v = -worldY`) and inverted lighting: removed the sun offset in `Sky.js`, shader weights are now 0.78/0.22. Face tops are lighter than the sides again, and the daytime sky is blue.

### Session 4 — shadows and night

- Vertical skylight (`aSky`) and moving shadows from obstacles (`aHorizon`, a 48×48 map from 3×3 chunks); shadows lengthen at dawn and switch sides in the evening.
- Night became darker (`day = mix(0.16, 1.0, uDaylight)`; the sun below the horizon emits no light); editing a block marks the eight neighbouring chunks.
- Fixed a bug in a GLSL comment that stopped the main menu buttons from working. Result: **15/15**.

### Session 5 — modes and inventory

- Survival and creative: double-`Space` flight, damage immunity, consumed/free blocks, an item catalog on `E`. Old saves are treated as survival (`SAVE_VERSION = 3`).
- A single 1–60 minute slider sets equal day and night (10 + 10 by default).
- Survival starts with an empty inventory, creative with nine stacks of blocks. Tool durability is 60/132/250/1562 with UI hints. Result: **19/19**.

### Session 6 — the village

- Laid the foundation for a deterministic cluster of houses with varied facades; later expanded to seven houses (session 17).
- Farmers protect crops from mobs, gather seeds and wear robes; fences with gates. Result: **24/24**.

### Current session — "a full Minecraft"

- Removed the Rust port; third-person view (`F5`, three camera modes, a blocky player model with animation).
- Armor: three materials × four slots (IDs 500–511), 4 % damage reduction per point (up to 80 %), wear and UI slots.
- Bed (ID 69): sleeping at night skips the night, restores health and moves the respawn point.
- Liquids (`src/world/Fluids.js`): water and lava, sources, falling, drying out, lava + water → cobblestone/obsidian, bucket.
- LAN (`src/main/lan.js`): TCP host/join up to 8 players, syncing movement, blocks and time; the host is authoritative, the client does not write local saves.
- `deb` and `AppImage` builds with an icon, and a check of the packaged app. Result: **27/27**.

### Session 7 — shared world and villagers

- Every world automatically starts a LAN host (default port 25565); the HUD always shows the online player list with health.
- Dropped items belong to the host: guests see drops, picking one up is sent to the host and returned as a targeted `give` message; drops are saved in the world.
- Improved blocky models: shaded faces, player face/clothing details, a robe, beard and large nose for villagers.
- Villager trading (RMB): four stable offers per villager (`src/shared/trades.js`); payment is taken from the inventory, goods are granted or dropped nearby.
- In the inventory a live 3D character model (`CharacterPreview`) rotates next to the armor; equipped items are immediately visible to other players online.
- PvP: LMB on a player deals damage (sword/axe/creative), the host syncs hits and deaths; damage works even in creative.
- New checks: drop syncing and trading. Result: **29/29**.

### Session 8 — character editor

- Before loading any world (new, saved or LAN) a character screen opens: name, outfit, skin tone, hairstyle and hair color with a live 3D preview.
- The choice is saved locally and sent over the network, so other players see your appearance; you can also change the character from the main menu.

### Session 9 — adaptive UI and Blender models

- Inventory/crafting slot sizes are derived from window size (`fitInventory()`), the panel and recipe books scale with `dvh`; on narrow screens the layout collapses to one column.
- All 19 mobs and the player are exported from Blender to `assets/models/*.glb` (`tools/generate_models.py`) and loaded through `GLTFLoader`.
- Named empties in the GLB (`head`, `leg_0`, `wing_0`, `rod_0`) act as animation pivots; procedural models remain the fallback.

### Session 10 — 1.1.0 release packages

- App version raised to `1.1.0` in `package.json`, `package-lock.json` and `index.html`.
- Added Linux targets `rpm`, `pacman`, `apk`, `freebsd`, `tar.gz`, `tar.xz`, `zip`, `7z` alongside `deb` and `AppImage`.
- Removed the Solaris-only `p5p`: its build required `pkgsend` and broke the full `npm run dist`.
- Added a Windows NSIS installer; `latest.yml` and `.exe.blockmap` are generated with it.
- All packages were rebuilt from the final sources and checked for integrity.

### Session 11 — packaged build fix

- Found the cause of "buttons do not work" in the installed `deb`: `GLTFLoader` from `three/examples/jsm` was missing from the packaged app, so `src/main.js` never ran and UI handlers were never attached.
- The loader and its dependencies (`GLTFLoader`, `BufferGeometryUtils`, `SkeletonUtils`) were added to `src/vendor/three/`; the import in `src/entities/modelLoader.js` is now local.
- Launching through `.desktop` was verified: the main menu opens and the buttons switch screens. All Linux packages and `.exe` were rebuilt with this fix.

### Session 12 — rivers, generated flowing water and the minimap 1.1.1

- App version raised to `1.1.1` in `package.json`, `package-lock.json`, `index.html` and the README.
- World generation: new river and erosion noise, meandering rivers with water up to sea level, more natural hills, mountains and plateaus.
- Water generated with the world (oceans, lakes, rivers) now behaves as a natural source: it spreads and falls into open holes, but never dries out and is not saved as a user source.
- A minimap appeared in the HUD corner: your spawn, other players' spawns and positions, the last death location; the death point is saved in the world and synced over LAN.
- New regression tests for generation, liquids and the minimap. Result: **40/40**.

### Session 13 — the Nether portal and nether pigs

- A 4×5 obsidian frame lights itself when the last block is placed (flint and steel still works): the portal moves you to the Nether — a remote region with a basalt platform, lava and a return portal.
- Nether pigs live permanently on the Nether platform: they have their own procedural model, breed through natural spawning and drop pork and blaze powder.
- New regression tests for Nether spawning. Result: **42/42**.

### Session 14 — the Ender Dragon, spawn eggs and daytime monster death

- Instead of a nether lord, the **Ender Dragon** awakens on the End platform: a flying boss with 320 HP, a procedural model with wings and a tail, a health bar in the HUD and valuable drops. After defeat it returns in 2 minutes.
- Every killed creature drops a personal spawn egg (21 types in total, including the dragon). The egg is used with the right button: it is consumed in survival and summons the same mob on open ground.
- Hostile Overworld mobs take damage from direct sunlight and burn, while a roof, night or another dimension protects them. Egg drops and regular loot are preserved.
- New regression tests for the boss, eggs, their use and sunlight damage. Result: **47/47**.

### Session 15 — terrain on the map, rivers and aquatic mobs 1.2.0

- Source version raised to `1.2.0` in `package.json`, `package-lock.json`, `index.html` and the README; it was raised to `1.3.0` in the next session with fresh distributions (see below).
- The minimap now shows the terrain itself: biome color, height and water depth. The loaded world is sampled into a 96×96 buffer and scaled to a 176×176 canvas; player, spawn and death markers are drawn on top.
- Overworld generation became more varied: rivers meander thanks to domain warping, rare small lakes appeared in low plains and sand beaches became more expressive. After feedback the water share was reduced further: oceans and swamps are much rarer, and ordinary land no longer sinks under water.
- Added fish and axolotls: they swim in rivers, lakes and oceans; a school of up to 6 aquatic creatures is now kept near the player, so they are visible. On land they flop and crawl toward the nearest water for a couple of seconds, and drown if they fail. Their spawn eggs (`471`, `472`) work both in water and on the bank.
- New item `raw_fish` (`473`) — raw fish as a drop from fish and axolotls; there are now 23 spawn eggs in total.
- Optimizations: river noise cache in the generator, reuse of the minimap `ImageData` and terrain sampling 4 times per second instead of 10; adaptive resolution starts at 0.6× on SwiftShader/llvmpipe and reacts faster to FPS drops; aquatic mobs rescan the shore for water less often.
- The F3 debug panel and the online player list now live in the same vertical column on the left and no longer overlap; the list scrolls with many players.
- Fighting low FPS: on SwiftShader/llvmpipe resolution starts at 0.45× and distance is capped at 3 chunks; if that is still not enough, the game automatically drops one ring of chunks at a time (down to a minimum of 3). On a real GPU (Intel HD 4400 and similar) everything stays unlimited — **do not run the game with `--use-angle=swiftshader` flags**, otherwise FPS drops to ~10 instead of 30–47.
- Pixel-art textures: the base noise is crisp 2×2 cells without per-pixel "ripple" and without smoothing, every block has a recognizable pattern (cracks in stone, pebbles in dirt, grass blades, sand speckles, cobble cells), water uses stepped pixel waves without flicker.
- New tests for minimap sampling, water physics/behavior, aquatic mob death on land, keeping the visible school, placing aquatic mobs with an egg, the land share in generation and HUD layout. Result: **54/54**.

### Session 16 — the 1.3.0 build

- Version raised to `1.3.0` in `package.json`, `package-lock.json`, `index.html` and the README; fresh distributions were built from this version's sources (`electron-builder`). Linux: `deb`, `AppImage`, `rpm`, `pacman`, `apk`, `freebsd`, `tar.gz`, `tar.xz`, `zip`, `7z`; Windows: NSIS installer `VoxelCraft Setup 1.3.0.exe`. `dist/latest-linux.yml` and `dist/latest.yml` point to 1.3.0 and the SHA512 sums were verified.
- The build includes all 1.2.0 changes: pixel-art textures, terrain on the minimap, rivers, aquatic mobs with a school near the player and death on land, the Ender Dragon, spawn eggs, adaptive rendering and the fixed HUD layout.
- The game still requires native OpenGL (Mesa/Intel HD 4400 gives ~30–47 FPS). Do not use `--use-angle=swiftshader` / `--use-gl=swiftshader` flags: they drop FPS to ~10.

### Session 17 — village, materials, mob behavior and visual polish

- Fixed a critical village generation bug: fractional coordinates meant houses were never written into chunks. Now **7 non-overlapping houses in 7 styles** are placed with doors facing the square, a well, a garden, a farm and gravel paths; the layout is deterministic.
- Ground villagers and animals go around walls: before smoothing velocity, obstacles are probed, and the chosen detour is held for 0.7 s to avoid side-to-side jitter.
- New materials: gold and netherite tools/armor (IDs 316–323, 512–519), netherite ingot (474), dragon scale, spider fang, wolf fur and camel leather as drops from the matching mobs; all recipes and icons were added.
- Hostile mobs got visible weapons (zombie sword, skeleton bow, spider/wolf fangs, enderman claws, blaze rod) and a strike animation; the `onAttack` callback now passes the victim and plays a hit sound.
- Visual polish: smoothed model turning, walking sway, idle "breathing", creeper fuse pulsing, damage shake, counter-rotating blaze rods; water got a second flow layer and a wave in world-space coordinates, the sky got twinkling stars, the selection box pulses, and the player model got step fading and landing.
- New regression tests cover the village, obstacle avoidance, new items/recipes/drops, mob weapons and shader effects. Result: **60/60**. The `dist/` distributions are left from the 1.3.0 build: a separate `npm run dist` is needed to include these changes in installers.

### Session 18 — furnace, frying pan and farming

- **Fuel cooking.** Right-clicking a furnace or a frying pan opens a new "Furnace"/"Frying Pan" window instead of normal crafting. It has three slots (product, fuel, result), cooking and fuel bars, a hint and a "What can be cooked" recipe book: clicking a dish places the product and available fuel itself. Cooking runs while the window is open; coal gives 80 s, planks/log 15 s, a stick 5 s, a hay bale 20 s.
- **New dishes:** baked potato, carrot, beetroot, millet, fish and an egg omelette; raw products are replaced with cooked ones that restore more hunger. The frying pan is crafted from 3 iron ingots and a stick (`item ID 524`).
- **Farming.** Four hoes (wooden/stone/iron/diamond, `520–523`) right-click grass, dirt and snowy grass into farmland (`block 183`). Seeds (wheat `533`, millet `525`, plus carrot, potato and beetroot) are planted on farmland and go through three growth stages to a ripe block. Near water the growth chance is higher (0.55 vs 0.28 every 1.5 s), so channels are worth building.
- **Millet as a crop.** A new ripe millet block (`199`) and millet seeds (`525`) grow on farmland; the harvest gives grain for cooking. Village gardens are now real farmland with rows of five crops, including millet; grass blocks sometimes drop wheat seeds.
- Icons and textures for the frying pan, hoes, seeds, cooked dishes, farmland and millet were added to the atlas (116 textures, 199 blocks in total). New tests cover recipes and furnace operation, fuel, the crop registry, growth stages and watering, and village generation with farmland. Result: **63/63**. The `dist/` distributions are still from the 1.3.0 build — a separate `npm run dist` is needed to include cooking and farming in installers.

### Session 19 — chests

- **Wooden chest** (`block 200`) is crafted from 8 planks in a ring (`['PPP','P P','PPP']`) and placed like a normal block. Right-click opens a 27-slot (9×3) window next to the inventory; LMB takes/puts a stack, RMB takes one/half, Shift+LMB quickly moves items between chest and inventory.
- **Contents are bound to coordinates.** Every chest stores its slots separately (`ContainerStorage`), the state goes into the world save and the LAN start snapshot. Breaking a chest spills all its contents and the chest itself onto the ground.
- Textures for the lid, side and front wall with iron bands and a gold lock; chests now stand in every village house and in the butcher's shop.
- New tests check the recipe, block, textures, storage serialization/deserialization, protection against corrupt slots in a save and chest generation in villages. Result: **65/65**. The `dist/` distributions are left from the 1.3.0 build.

### Session 20 — biomes and animal behavior

- **Shared biome registry** (`src/shared/biomes.js`): each of the 12 biomes has its own grass/leaves/water palette, fog and sky colors, weather type and ground-cover set. The biome classifier in the generator and the renderer use one data source; colors are baked into chunk vertices (`aTint`), so biome borders are visible directly in the geometry, while stone and crafted blocks keep their colors.
- **Climate-driven vegetation.** New blocks `201–204` (tall grass, dandelion, poppy, dead bush) and four pixel-art textures. Plains and forests have denser grass and flowers, the desert and taiga get dry bushes. 116 textures, 204 blocks in total.
- **Weather and atmosphere.** By player biome, the sky and fog shift toward its palette, and rain or snow falls in forests, swamps, mountains and snowy fields (particles follow the camera and are skipped at night, in other dimensions and under a roof). The new weather renderer is `src/render/Weather.js`.
- **Feeding and breeding.** Diet data moved to `src/shared/animalFoods.js`: wheat for cows and sheep, carrots and potatoes for pigs, grain for chickens and birds, flowers for bees, fish for aquatic mobs, meat for wolves and foxes. Food heals, speeds up baby growth, and two fed animals nearby breed: a baby appears and the parents get a cooldown.
- **Taming and pets.** Bones tame wolves, wheat tames horses and camels. A tamed wolf follows the player, sits on Shift+RMB, panics when hit and flees from the actual source of pain. Chickens lay eggs on a timer, a sheared sheep regrows wool and does not drop wool on death until it regrows. New animal states are saved in the world, and saved pets recognize the current player on load.
- New regression tests cover biome palettes and weather, generated vegetation, baked mesh tints, weather particles, feeding/taming/breeding/growth, pet and panic behavior, eggs, wool, saving and hooking feeding to RMB. Result: **72/72**. The `dist/` distributions are still from the 1.3.0 build — a separate `npm run dist` is needed to include biomes and animals in installers.

### Session 21 — living air and the first-launch impression

- **Atmosphere around the player** (`src/render/Ambience.js`): one cloud of light particles follows the camera. By day, pollen and petals fly in forests and plains, sand in the desert, ice sparks in snowy biomes and mountains; at night fireflies light up in forests, embers in the Nether, violet sparks in the End. The mood is chosen from the same biome, time of day and weather as the sky, with no chunk state and no new textures.
- **Rainbow after rain** (`src/render/Rainbow.js`): seven bands form an arc out of buffer geometry; the arc always faces the player and hangs far ahead of the view. It fades in gently when rain ends and fades out toward sunset; the geometry depth-tests, so terrain and houses occlude it.
- **Block sparks** (`src/render/BlockParticles.js`): breaking, placing and mirroring LAN edits emit a burst of debris. The color comes from the real atlas tile (`faceTiles[0]`) and is cached per block id, and all particles live in one pool with gravity and fade — one draw call.
- **First world entry.** A new world greets you with a glowing "The world has woken" banner and a light three-note chord; the banner can be replayed, and its animation and duration are set by a CSS variable. Old saves, teleportation and respawn do not show it again.
- New regressions check atmosphere selection and particle motion, rainbow geometry/rotation/fade, debris color and lifecycle, spark hooks for local breaking and LAN edits, and the banner markup and behavior. Result: **77/77**. `dist/` remains the 1.3.0 build — installers must be rebuilt separately to include sessions 20 and 21.

### Session 22 — village beds, terraces, chests and new weapons

- **Beds in every house.** Instead of decorative two-color blocks, village houses now get real two-block beds (`getBedId`). Villagers choose a free bed, walk to it at nightfall, lie down and wake at sunrise; bed and sleep state are saved in the world.
- **Shared creature physics.** Animals, villagers and the player no longer pass through each other: after an AI update, overlapping AABBs are pushed apart, the player stays in place, and mobs go around walls and each other.
- **Doors for villagers.** A creature blocked by a closed door asks to open it; the door stays open while there is movement nearby and closes itself when nobody is around. All door edits go through `setBlockSynced()`, so they work over LAN too.
- **Chest loot.** Generated village chests receive a deterministic set of supplies on first open (food, ingots, coal, planks, arrows, sometimes a bow or a golden apple). The "already opened" flag is stored with the contents, so an empty chest is not refilled, while a player-placed chest stays empty.
- **Terraced villages.** Settlements no longer sit on one plane: a smooth deterministic field creates height ledges, houses and paths get their own pads, and the column heights in the generator match the final surface. The well, garden and farm stay flat and convenient.
- **More weapons.** Added six spear types (`324–329`, with recipes and icons) with longer reach, plus a bow (`480`) and arrows (`479`). The bow spends one arrow per shot, reaches farther than a sword and deals more damage; all old tool IDs are preserved.
- New regressions cover beds, terraces, collisions, doors, villager sleep, chest loot and weapons. Result: **84/84**. `dist/` is intentionally left as the 1.3.0 build — a separate `npm run dist` is needed to include session 22 in installers.

### Session 23 — sealed riverbeds, generation-time liquid physics, mountains and TNT

- **Riverbeds without holes into caves.** A new `settleFluids()` pass in the generator fills every cave cavity connected to a body of water at or below sea level, so there are no dark "holes" in the bottom of rivers and oceans; lava touched by water solidifies into obsidian immediately. The underwater floor strip also gets a thicker roof when caves are dug (at least 7 blocks instead of 3). Chunk borders are handled through neighbouring column heights, since chunks generate independently.
- **Water and lava physics at world generation.** Water now "settles" during generation, not only at runtime: it flows down and sideways through connected cave systems but never above sea level; no unstable hanging water or lava next to water remains in finished chunks. The in-game `FluidSimulation` keeps running on top of those blocks as before.
- **A more mountainous world.** Wider ridge mask, lower crest threshold and higher amplitude (`+210` instead of `+84`): peaks reach ~170 blocks, the mountain biome covers ~3.5% of the surface, and snow caps above 128 appear again; oceans and rivers remain, and the height range stays clamped to `6..WORLD_HEIGHT-18`.
- **Creepers really explode.** The `EntityManager.onExplode` callback leads to `Game.explodeAt()`: a flash sphere expands and fades, debris flies out of every destroyed block (`BlockParticles.burst`), blocks disappear with LAN sync (`setBlockSynced`), bedrock, obsidian and liquids hold, the player and creatures take distance-attenuated damage, and nearby TNT detonates in a chain. The creeper fuse and ticking TNT added a hissing sound (`playFuse`), the explosion a muffled `playExplosion()`.
- **TNT** (`block 205`, texture `tnt`, 117 textures and 205 blocks in total). Crafted from 5 gunpowder and 4 sand in a checker pattern. Flint and steel ignites the block: it turns into a flickering model with a fuse (~1.5 s of pulsing, red/white flashing, hissing) and detonates with radius 4.2. Flint and steel still opens a portal if the crosshair is not on TNT.
- New regressions cover riverbed sealing and liquid settling, mountain terrain, the TNT block/texture/item/recipe, the explosion itself (blocks, bedrock, obsidian, water, chain detonation, flash, player damage) and the creeper fuse with fallback damage. Result: **89/89**. `dist/` remains the 1.3.0 build — a separate `npm run dist` is needed for installers with session 23.

### Session 24 — rainbow, explosions and villages on the terrain

- **The rainbow is tied to the world, not the head.** `src/render/Rainbow.js` gained `RAINBOW_ANCHOR = {x:0.6, y:0, z:-0.8}`: the arc stands on a fixed bearing from the camera (`camera.position + anchor * 150`) and stays vertical — only yaw turns it toward the player. Turning your head no longer drags the rainbow along, and it fades out gently after rain.
- **Explosions are flooded with water.** After removing each block, `Game.explodeAt()` calls `fluids.wake(bx, by, bz)`: natural sources next to the crater wake up and water flows into the fresh funnel instead of getting stuck behind a wall.
- **Villages are embedded in the terrain.** The old radius-28 flattening disc was removed together with `villageTerraceOffset`. A settlement gets 14 houses in 12 styles (library, forge with a gravel floor, anvil and chimney, barn, two-storey house, terracotta farmstead and others) and three shared pads — square, garden, farm. Each pad is flattened only inside its own rectangle, all other columns keep their natural height, and paths and fences follow the terrain. A house base comes from the doorstep limited to ±1 block from the path level; plots on water or with a height difference above 5 blocks are rejected. The village search radius and loot chest radius were expanded to 44 blocks.
- **Bumps removed.** They were a consequence of the old flattening disc and `villageTerraceOffset`, so they disappeared with the settlement redesign; no separate fix was needed.
- Result: **90/90** tests pass. `dist/` is left as the 1.3.0 build — a separate `npm run dist` is needed for installers.

### Session 25 — UI and first-person view closer to Minecraft

- **Hand and held item in first person.** The new `src/render/Viewmodel.js` draws, in a separate pass over the world, a cubic hand with a sleeve in the chosen outfit color and the held item. Blocks get a real cube with six atlas tiles, tools and small items get a flat pixel sprite from the hotbar icon. The hand swings while walking, breathes gently when idle and makes a swipe on LMB, when breaking and when placing a block; it is hidden in third person and while riding.
- **Classic GUI instead of a "glassy" interface.** A MC-style patch was added to `src/styles.css`: a monospace pixel font, a white crosshair with a black outline and no blending, grey slot bevels `#8b8b8b`, a light grey inventory background `#c6c6c6`, flat buttons and panels without rounded corners, blur or glow. All `backdrop-filter: blur()` rules were removed from the original styles.
- **Sky like Minecraft.** Clouds are now drawn as 4×4 texel squares with a hard threshold instead of soft noise, the sun and moon are cut as flat squares in the shader rather than round discs; the cloud texture without mipmaps stays crisp.
- New regressions check the viewmodel (cube for a block, sprite for an item, hand swipe, sleeve color, hiding) and the MC-style GUI/sky. Result: **92/92**. `dist/` is still the 1.3.0 build; a separate `npm run dist` is needed for installers.

### Session 26 — Minecraft-style menus and new recipes

- **Title screen and dialogs.** The main menu lost its "glass" card: a logo with a pixel outline hangs over a pixel landscape, buttons are collected into one 320 px column, the world list is styled as a grey "Select world" panel, and controls and version stay in the bottom corners. Modal windows got flat grey bevels, large white titles with black shadows and MC-style buttons.
- **Inventory like the game.** Armor moved next to the character on the left, crafting to the right, backpack and hotbar below them; slots and panels use the same grey bevels as the hotbar. The recipe book got tabs "All / Blocks / Redstone / Food / Equipment / Misc": recipes are automatically sorted by result category.
- **Classic crafting chain.** Sugar cane (sometimes dropped by tall grass) → 3 paper → book + leather → bookshelf. Added a compass, clock and map: the compass shows coordinates and facing, the clock shows the time of day, and the map expands the minimap into a large field for 6 seconds. All items got pixel icons in the atlas.
- **Blocks that had no recipe.** Glass (sand + coal), oak fence (planks + sticks), hay bale (9 wheat), bricks (4 clay) and wool from 4 string are now craftable. Old item and recipe IDs are unchanged.
- New regressions check the paper/book/navigation chain recipes and icons, new block recipes, book categories, menu/inventory layout and the reaction of the compass, clock and map. The explosion test was made deterministic (previously the debris check depended on `Math.random`). Result: **97/97**. `dist/` remains the 1.3.0 build — a separate `npm run dist` is needed for installers.

### Session 27 — creative-only spawn eggs, boats and minecarts

- **Spawn eggs removed from survival.** Kills, the sun and suffocation no longer drop eggs; they remain only in the creative catalog and only summon mobs there. The inventory, chests, old saves and LAN grants filter such items in survival, so even an old world or a foreign packet cannot put them in the hotbar. Normal chicken eggs (for food and cooking) keep working as before.
- **Boat and chest boat** (`items 487–488`). Crafted from 5 planks and from a boat + chest respectively. Placed by right-clicking only on water, they float on the surface and are controlled with W/A/S/D through the usual riding menu (Shift to dismount). The chest boat opens 27 slots on right-click, keeps cargo in the save and spills it when broken.
- **Minecart and rails** (`item 489`, `blocks 206–207`). The minecart is crafted from 5 iron ingots, rails from 6 ingots and a stick (16 per craft). Rails are placed in the facing direction, the minecart is placed only on a rail, moves along its axis and stops at the end. Both rail types have pixel-art textures with wooden sleepers and iron strips.
- New entities live in the shared list with mobs but do not hunt or age: boats have their own buoyant physics, the minecart is bound to rails; both are saved and loaded with the world. Items, icons, recipes and textures were added to the atlas (119 textures, 207 blocks in total).
- Fixed boat placement: the normal crosshair intentionally skips fluids, so right-clicking water now performs an extra fluid-aware raycast and places the boat on the surface, like in Minecraft.
- New regressions check the absence of egg drops, inventory/chest/save filtering, creative summoning, vehicle recipes and textures, rail orientation, boat floating, chest-boat cargo, minecart movement on rails and right-clicking water with a boat in hand. Result: **101/101**. `dist/` remains the 1.3.0 build — a separate `npm run dist` is needed for installers.

### Session 28 — living title screen and sound like a real game

- **A panorama instead of a CSS landscape.** The new `src/render/MenuPanorama.js` draws a 480×270 pixel landscape on a separate canvas and smoothly switches four biomes: plains, forest, desert and snowy taiga. The sky is split into stepped bands, clouds drift, the sun is square, and trees, cacti and spruces are placed deterministically. The canvas is stretched with `image-rendering: pixelated`, so the image stays coarse like in the game rather than a "web gradient".
- **A title like the game, not a demo.** The tagline, the "Controls" card and the Electron/Three.js mention in the corner were removed. The logo got a harsher pixel outline, buttons are collected into a narrow column, and the version stayed as small text in the bottom-left corner — like a build signature. World loading now says "Loading World / Building chunks…" instead of a technical description of the algorithms.
- **The menu sounds.** `AudioManager` gained a quiet original chiptune phrase that loops while the title screen is open and turns off on entering a world. All buttons, world rows and recipe tabs give one dry click; repeated clicks within a frame are collapsed to avoid buzzing. Music and panorama animation start/stop together with the menu state.
- **Less "modern" in the HUD.** The welcome banner became a plain grey plaque with white text instead of a neon card, hints and tooltips got the same grey bevels as slots, and the loading screen got a pixel background of "dirt" stripes.
- All changes remain fully procedural: original Minecraft textures, logo and music are not used, and the project name is still `VoxelCraft`.
- New regressions check panorama biome changes and crossfade, drawing hundreds of pixel rectangles, restoring canvas alpha, the canvas in HTML, hiding "web" captions, hooking the panorama and theme to the menu state and collapsing rapid clicks. Result: **102/102**. `dist/` remains the 1.3.0 build — a separate `npm run dist` is needed for installers.

### Session 29 — vanilla purity: custom effects removed, missing mechanics added

**Removed as non-existent in Minecraft:**

- **The rainbow after rain, atmospheric particles and flying block debris.** `Rainbow.js`, `Ambience.js`, `BlockParticles.js` and their calls in `Game.js` were removed: rain, snow, fog and sky remain, while invented "moods" and arcs no longer overlay the vanilla picture.
- **The welcome banner and its chord.** Instead of "The world has woken", the first entry shows a normal toast, like in the game.
- **The permanent minimap and always-visible coordinates/biome.** The map now appears only when using the crafted `MAP` item and hides again after 6 seconds; coordinates and biome are available behind F3 in the debug overlay.
- **The day/night length slider.** The cycle is locked to the vanilla 20 minutes (10 day + 10 night). Old settings are read but no longer change the time speed.
- **Custom mob drops.** End scale, spider fangs, wolf fur, camel leather and "rich" iron golem loot were removed; the golem drops only iron. Item IDs 475–478 are kept in the registry so old saves load, but are no longer generated.

**Added as missing from the original:**

- **Ores are mined raw and smelted in a furnace.** Iron and gold ore drop `raw_iron`/`raw_gold` (items 534–535 with pixel icons), the furnace smelts them into ingots; sand → glass, cobblestone → stone. Coal ore still gives coal, diamond ore gives diamond.
- **Redstone wire.** One dust now crafts into the existing wire block 115, so the redstone simulation becomes available in survival.
- **TNT instead of "dynamite".** Block 205, the texture and the recipe are unchanged, but the name and all descriptions were renamed to TNT.
- **Villager professions.** Five vanilla careers (farmer, librarian, blacksmith, cleric, butcher) with their own trade lists; the profession is bound to the villager's position and shown in the trading window title.
- **Slime, witch and ghast.** The mobs have their own procedural cubic models, AI, spawning (slime and witch in swamps, ghast in the Nether), creative spawn eggs and vanilla drops; the ghast got a tear (item 537).

New and rewritten regressions check ore smelting, wire crafting, professions, the new mobs and models, the absence of custom drops and effects, the hidden map/coordinates and the fixed day cycle. Result: **100/100**. `dist/` remains the 1.3.0 build — a separate `npm run dist` is needed for installers.

### Session 30 — a real pixel logo

- **An asset instead of text.** `build/logo.svg` and `build/logo.png` hold a procedurally assembled pixel mark: "VOXEL" in stone and "CRAFT" in grass, large cubic letters with a bevel, stepped shadow and sparse block speckles. The artwork is fully original, without Minecraft textures, fonts or logos.
- **The title screen uses the asset.** The old `<h1>VOXEL<span>CRAFT</span></h1>` and dead cube/text-outline styles were removed; instead the menu embeds `<img class="logo-art" src="/build/logo.svg" alt="VoxelCraft">`. The logo scales up to 560 px, stays sharp through `image-rendering: pixelated` and gives a hard volumetric shadow without blurring the UI.
- **The logo ships in the build.** `package.json` now explicitly includes `build/logo.svg` and `build/logo.png` in `build.files`, so the mark is preserved in the installer, not only in the sources.
- A new regression checks the logo embedded in the menu, the CSS pixelation, the colors of both lines, the cubic letter shapes and the asset packaging. Result: **101/101**. `dist/` is still the 1.3.0 build — a separate `npm run dist` is needed for installers.

### Session 31 — a logo badge instead of a plain wordmark

- **New composition.** The plain two-line wordmark was replaced with a horizontal lockup: on the left an isometric grass block with pixel speckles, on the right the same two words but in a tighter rhythm more familiar to the game. The block and letters are tied together by a two-pixel "grass / dirt" strip under the text.
- **Different colors and geometry.** `VOXEL` became stone-colored (`#d8d6c8`) instead of almost white, `CRAFT` brighter (`#8bd64c`), the letter pixel was reduced from 14 to 12, and the 560×250 canvas became 640×210. This makes the logo shorter and look better over the live panorama.
- **Updated files and test.** `build/logo.svg` and `build/logo.png` were rewritten; the regression now checks the cube badge, the new canvas format, the colors and the 12-pixel letter blocks. The result stays **101/101**. `dist/` is still the 1.3.0 build — a separate `npm run dist` is needed for installers.

### Session 32 — the user's logo on the title screen and a fallback badge

- **The title screen switched to the supplied artwork.** The source `voxel craft.psd` (1080×1082) was added to the repository, and `build/logo-title.png` was exported from it. It now stands in `<img class="logo-art">` instead of the generated badge; the title width was reduced to 440 px so the almost square image does not push the menu buttons away.
- **The generated badge stayed as a fallback.** `build/logo.svg` and `build/logo.png` with the isometric grass block were not deleted and are still packaged into the app as an alternative logo/icon.
- **Packaging and test.** `build/logo-title.png` was added to `build.files`; the regression checks that the title references exactly it, that the file is a real PNG, that both fallback assets remain in the build and that the badge keeps its pixel letters. Result: **101/101**. `dist/` is still the 1.3.0 build — a separate `npm run dist` is needed for installers.

### Session 33 — the user's image as the application icon

- **The icon was replaced.** Instead of the old grass cube, `build/icon.png` is now a square 512×512 export of the supplied artwork: the frame is cropped to a square and scaled without distorting proportions. `package.json` still points `build.icon` at `build/icon.png`, so electron-builder will use exactly this image for exe/deb/AppImage and other packages.
- **The fallback logo was left alone.** `build/logo.svg` and `build/logo.png` with the cube badge remain in the app as an alternative logo, and the title screen still shows `build/logo-title.png`.
- **Check.** The regression additionally verifies that the icon is a PNG exactly 512×512 and that its path in the build config did not change. Result: **101/101**. The ready packages in `dist/` were not rebuilt — a separate `npm run dist` is needed to see the new icon in installers.

### Session 34 — Russian and English languages

- **Language switch.** Settings gained a `Русский / English` choice; the choice is saved in `localStorage` and the language applies immediately without a reload. Russian remains the default and the fallback.
- **Localization layer.** The new `src/shared/i18n.js` holds the `STRINGS`, `NAME_EN`, `BLOCK_EN` and `ITEM_EN` dictionaries and the helpers `t()`, `itemName`, `blockName`, `entityName`, `biomeName`, `professionName`, `cropName`, `appearanceName`, `gameModeName`, `causeName`, `worldCount` and `directionName`. Registries are never mutated: a translation is substituted only at display time.
- **Translated interface.** Static strings in `index.html` are marked with `data-i18n*`, and dynamic panels got `refreshLanguage()`: menu and world list, settings, HUD, minimap, inventory/crafting/furnace/creative, trading, character editor, loading and death, toasts, debug and LAN statuses.
- **English names.** Items, blocks, mobs, biomes, professions, crops and appearance options are shown in English; the Russian registry names stay canonical for saves and the network. World pluralization and date/number formatting follow the language.
- **Bilingual README.** This file and `README.en.md` link to each other.
- New regressions check switching UI strings and registry names, `worldCount` pluralization, damage causes, modes, directions, minimap markers and HUD hints; the language is returned to Russian at the end. Result: **103/103**. `dist/` intentionally remains the 1.3.0 build — a separate `npm run dist` is needed for installers.
