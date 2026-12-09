# Shadow Ninja

A dark-silhouette 2D side-scrolling action platformer inspired by classic ninja platformers, built with **React**, **TypeScript**, **HTML5 Canvas**, **Tailwind CSS**, and **Web Audio API**. Designed for instant play in mobile browsers (Android Chrome / iOS Safari) and desktop browsers with zero backend dependencies.

---

## Story

The peaceful Shadow Kingdom has been overrun by **Lord Orochi** and his Shadow Legion, who stole the five **Sacred Crystals** and locked the village guardians inside iron cages across five cursed realms. Armed with an ancestral katana, shurikens, and the forbidden **Shadow Dash**, young shinobi **Kai** sets out alone beneath the blood moon to reclaim what was lost.

---

## Key Features

### Ninja Movement & Combat
- **Fluid Platforming Physics**: Delta-time normalized 60 FPS loop with sub-stepped collision detection, coyote time, jump buffering, variable jump height, double jump, wall sliding, and wall jumping.
- **3-Hit Katana Combo**: Crescent slash combos capable of cutting down enemies, breaking wooden crates/jars, and deflecting enemy projectiles.
- **Shadow Dash**: High-speed invincible dash that leaves crimson silhouette afterimages and slices through enemies and chasms.
- **Shuriken Throw**: Fast spinning projectiles with cooldown management; armored Samurai can block frontal shurikens unless flanked or dashed through.
- **Physics-Simulated Scarf**: Multi-segment Verlet crimson scarf reacting dynamically to Kai's velocity and wind.

### 5 Worlds · 25 Stages · 5 Bosses
1. **World 1 — Bamboo Forest** · Boss: *Kodama Forest Guardian* (arching spore bursts & shockwave slams)
2. **World 2 — Shadow Village** · Boss: *Kurogami Rogue Samurai* (katana guard stance & ultra-fast iaido dash)
3. **World 3 — Frozen Mountains** · Boss: *Yuki-Oni Ice Demon* (slippery ice terrain, falling icicles & overhead ice rain)
4. **World 4 — Lava Fortress** · Boss: *Kagutsuchi Flame Warrior* (molten chasms & dual ground fireball sweeps)
5. **World 5 — Dark Castle** · Boss: *Lord Orochi — Shadow Lord* (shadow blink-teleport behind Kai & multi-phase attacks)

Each stage includes lantern checkpoints, 3 hidden ninja scrolls, destructible loot containers, moving/falling/disappearing platforms, and serrated traps.

### Progression, Dojo & Audio
- **Training Dojo**: Spend collected coins on **Shadow Dash**, **Katana Mastery**, **Shuriken Pouch**, and **Shinobi Vitality** (Ranks 1–5).
- **Safe Local Persistence**: Progress, unlocked stages, best scores, hidden scrolls, and settings are stored in `localStorage` with schema sanitization and best-run delta reward logic (preventing duplicate coin/guardian farming on replays).
- **Procedural Web Audio**: Synthesized Japanese Hirajoshi pentatonic koto/taiko soundtrack and combat SFX with independent Master, SFX, and Music volume sliders.
- **Mobile-First Polish**: Multi-touch pointer-captured controls (`setPointerCapture`), virtual viewport scaling across screen sizes, Low/Medium/High graphics quality modes, and automatic pause when switching browser tabs.

---

## Controls

### Desktop Keyboard
| Action | Keys |
| :--- | :--- |
| Move Left / Right | `A` / `D` or `Left` / `Right` Arrow |
| Jump / Double Jump / Wall-Jump | `Space`, `W`, or `Up` Arrow |
| Katana Slash | `J` |
| Throw Shuriken | `K` |
| Shadow Dash | `L` or `Shift` |
| Pause | `Esc` or `P` |

### Mobile Touch
- **Left Pad**: Left / Right movement buttons.
- **Right Cluster**: Jump, Katana Slash, Shuriken Throw (with cooldown indicator), and Shadow Dash (with cooldown indicator).
- Landscape orientation is recommended on phones.

---

## Tech Stack

- **UI & State**: React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Game Rendering**: HTML5 2D Canvas with multi-layer parallax silhouettes
- **Audio**: Browser Web Audio API (no external audio assets)
- **Storage**: Browser `localStorage`
- **Bundler**: Vite 8

---

## Project Structure

```text
├── index.html
├── metadata.json
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx                       # Root state machine, lifecycle, and tab auto-pause
    ├── main.tsx                      # React entry point
    ├── index.css                     # Tailwind CSS & mobile touch-action rules
    ├── types/
    │   └── game.ts                   # Shared interfaces for levels, stats, settings, saves
    ├── components/
    │   ├── MainMenu.tsx              # Title screen with live silhouette backdrop
    │   ├── MenuBackdropCanvas.tsx    # Animated blood-moon cliff canvas scene
    │   ├── LevelSelector.tsx         # 5-world, 25-stage progression selector
    │   ├── UpgradesMenu.tsx          # Training Dojo upgrade shop
    │   ├── GameHUD.tsx               # Hearts, lives, coins, scrolls, combo & boss bar
    │   ├── MobileControls.tsx        # Multi-touch pointer-captured controls
    │   ├── PauseMenu.tsx             # Pause overlay
    │   ├── SettingsMenu.tsx          # Audio, graphics quality, touch opacity, reset save
    │   ├── CreditsModal.tsx          # Lore & shinobi technique guide
    │   ├── GameOver.tsx              # Game over retry screen
    │   └── VictoryScreen.tsx         # Stage cleared summary & rewards
    ├── entities/
    │   ├── Player.ts                 # Kai movement, wall-jump, katana, Shadow Dash, scarf
    │   ├── Enemy.ts                  # Patrol, pounce, samurai block & telegraphed AI
    │   ├── Boss.ts                   # 5 unique multi-phase boss encounters
    │   ├── Projectile.ts             # Shurikens & elemental enemy/boss orbs
    │   ├── Collectible.ts            # Coins, gems, scrolls, crystals, hearts, guardians
    │   ├── Hazard.ts                 # Spikes, lava, poison, moving saws, falling icicles
    │   └── Destructible.ts           # Breakable crates & ceramic jars
    ├── game/
    │   ├── GameEngine.ts             # 60 FPS delta-time loop, combat, hitstop & scaling
    │   ├── Renderer.ts               # Multi-layer silhouette parallax & biome rendering
    │   ├── Physics.ts                # Sub-stepped AABB collision & platform dynamics
    │   ├── Camera.ts                 # Look-ahead tracking & impact screen shake
    │   ├── InputManager.ts           # Keyboard & touch input with proper disposal
    │   ├── ParticleSystem.ts         # Slash arcs, sparks, rings, leaves, floating text
    │   ├── AudioManager.ts           # Procedural Japanese pentatonic music & SFX
    │   └── SaveSystem.ts             # Validated localStorage save & delta reward logic
    └── levels/
        └── levelGenerator.ts         # 25 multi-path stages across 5 worlds
```

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Install & Run Locally
```bash
npm install
npm run dev
```
The development server starts on `http://localhost:3000`.

### Type-Check & Production Build
```bash
npm run lint
npm run build
```
To preview the production bundle locally:
```bash
npm run preview
```

---

## Deployment

Because Shadow Ninja runs 100% client-side with no required environment variables or backend APIs, the built `dist/` folder can be deployed directly to **Vercel**, **Netlify**, **Cloudflare Pages**, or **GitHub Pages**:
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
