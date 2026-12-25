<div align="center">

# 🦴 Osteon

### Interactive 3D Human Skeleton Lab & Anatomy Atlas

Explore **200 real anatomical bone meshes** (~214k triangles) right in your browser, step through the skeleton region by region, test yourself with a typo-tolerant quiz, and track your mastery — all bundled into a sleek, dark medical study interface with **zero backend required**.

[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=0b1424)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-049EF4?style=flat-square&logo=three.js&logoColor=white)](https://threejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=flat-square&logo=tailwindcss&logoColor=0b1424)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Data License](https://img.shields.io/badge/BodyParts3D-CC_BY--SA_2.1_JP-22d3ee?style=flat-square)](https://lifesciencedb.jp/bp3d/)

</div>

---

## Overview

**Osteon** is a fast, responsive 3D anatomy atlas and study tool built with React Three Fiber and Three.js. Every bone comes from the [BodyParts3D](https://lifesciencedb.jp/bp3d/) dataset, simplified and packed into a compact **1.7 MB** gzip-compressed binary payload inside `src/mesh.json` so the entire application compiles down to a single self-contained **~2.8 MB** `index.html` via `vite-plugin-singlefile`.

- **Dark medical study UI** — high-contrast slate canvas with cyan selection highlights (`IBM Plex Sans` + `Spectral`)
- **Responsive layout** — collapsible side panels on mobile and full three-pane workspace on desktop
- **Local-first & zero backend** — progress persists directly in `localStorage` (`osteon-v1`)

---

## Features

### 1. Explore Anatomy
- Interactive 3D **orbit, zoom, and pan** powered by `OrbitControls` with smooth camera lerping to the selected bone or region
- Automatic rear-facing camera framing for posterior bones (e.g., `scapula`, `occipital`)
- **8 anatomical regions:** `Skull`, `Vertebral column`, `Thorax`, `Upper limbs`, `Hand bones`, `Pelvis`, `Lower limbs`, `Foot bones` (plus `Full skeleton`)
- **Side filtering:** toggle between `Both`, `Left`, and `Right`
- Click any bone on the full skeleton to jump straight into its region; hover highlights active meshes while dimming inactive ones

### 2. Learn Mode
- Guided **Previous / Next** stepping through every bone in the selected region
- Detailed study card for each bone:
  - Clinical description & primary function
  - Common names & anatomical synonyms
  - Phonetic pronunciation guide with one-click **Web Speech API** audio playback (`en-US`)

### 3. Smart Anatomy Quiz
- **3 difficulty tiers:**
  | Tier | Questions | Accepted Answers |
  | :--- | :---: | :--- |
  | **Beginner** | 8 | Major bones; group names (e.g., `rib`) accepted |
  | **Intermediate** | 12 | Individual bones; group names (e.g., `carpal`, `rib`) accepted |
  | **Advanced** | 20 | Exact anatomical names, numbers, and digits |
- **Smart answer validation (`src/quiz.ts`):**
  - Case- and diacritic-insensitive normalization (strips filler words like `the`, `bone`, `bones`, `os`)
  - Supports common names, synonyms, and plurals (`maxillae`, `scapulae`, `patellae`, `vertebrae`)
  - Optional `left` / `right` checking (rejects only when the wrong side is explicitly entered)
  - Levenshtein **typo tolerance** (up to 1 edit for names ≥ 6 chars, 2 edits for ≥ 10 chars) while enforcing exact digit matching and rejecting collisions with other valid bone names
- Instant feedback with descriptions and a **Try again** option that preserves first-try scoring accuracy

### 4. Progress Dashboard
- Tracks total bones learned (counted once named correctly in a quiz)
- Live stats: **Correct**, **Incorrect**, **Accuracy %**, **Quizzes completed %**, and **Day streak**
- Per-region mastery progress bars with accuracy percentages
- Surfaces your **Weakest regions** (top 3 under 100%) and **Recently studied** bones
- Two-click confirmation reset for safely clearing saved progress

---

## Under the Hood: 3D Pipeline

Rather than shipping hundreds of bulky STL files, Osteon uses a lightweight client-side decoding pipeline:

1. **Quantized geometry payload (`src/mesh.json`):** 200 bone meshes (**214,138 triangles**) are stored as `Int16` vertex coordinates (scaled by `×10`) and `Uint16` triangle indices, gzip-compressed and base64-encoded (~1.7 MB total).
2. **In-browser decompression (`src/Skeleton.tsx`):** On load, the app decodes the payload natively with the browser's `DecompressionStream('gzip')`, reconstructs Three.js `BufferGeometry` objects with computed vertex normals, and centers the skeleton at the origin.
3. **Runtime pelvis split:** Because the source dataset ships each hip bone as a single mesh, Osteon dynamically splits it around the femoral head center (acetabulum) into **`ilium`**, **`ischium`**, and **`pubis`** at runtime.
4. **Offline preprocessing (`mesh.py`):** Included for reference — it uses `trimesh` and `fast_simplification` to convert raw BodyParts3D STL files into `src/mesh.json`. It references a local BodyParts3D path and is **not required** to build or run the web app.

> **Note:** The coccyx is listed in `src/data.ts` for reference, though it is not rendered in 3D because the source dataset has no mesh for it. Hip bone sub-region borders (`ilium` / `ischium` / `pubis`) are approximate.

---

## Quick Start

```bash
# Clone the repository
git clone https://github.com/feyzll0k/osteon-.git
cd osteon-

# Install dependencies
npm install

# Start the local development server
npm run dev

# Type-check & build the single-file production bundle (dist/index.html)
npx tsc --noEmit && npm run build

# Preview the production build locally
npm run preview
```

---

## Project Structure

```text
osteon-/
├── index.html          # App shell, metadata & Google Fonts (IBM Plex Sans, Spectral)
├── vite.config.ts      # Vite + React + Tailwind v4 + vite-plugin-singlefile
├── tsconfig.json       # Strict TypeScript configuration (ES2022)
├── package.json        # Dependencies and dev/build/preview scripts
├── mesh.py             # Offline STL → compressed mesh.json preprocessing script
└── src/
    ├── App.tsx         # Root layout, mode switching, panels & quiz flow
    ├── Skeleton.tsx    # Gzip mesh decoder, hip bone splitter & R3F 3D scene
    ├── data.ts         # 8 regions, bone metadata, synonyms & pronunciations
    ├── quiz.ts         # Pool generator & typo-tolerant answer checker
    ├── progress.ts     # localStorage persistence & daily streak calculator
    ├── Dashboard.tsx   # Mastery stats, region bars & weakest-region breakdown
    ├── style.css       # Tailwind v4 imports, dark theme & component tokens
    └── mesh.json       # Compressed 3D bone meshes (200 parts, 214,138 triangles)
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **UI Framework** | React 19, TypeScript 5.8 |
| **3D Engine** | Three.js `0.178`, `@react-three/fiber` `9.2`, `@react-three/drei` `10.4` |
| **Styling & Icons** | Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react` |
| **Build & Bundling** | Vite 6, `vite-plugin-singlefile` |
| **Audio** | Native Web Speech API (`speechSynthesis`) |
| **3D Decompression** | Native `DecompressionStream('gzip')` |
| **Persistence** | Browser `localStorage` |

---

## Data Attribution & License

- **3D Anatomical Models:** [BodyParts3D](https://lifesciencedb.jp/bp3d/) © Database Center for Life Science (DBCLS), licensed under **CC BY-SA 2.1 JP** (meshes simplified and quantized for web delivery).
- **Package metadata:** `package.json` declares `ISC` license for the application package.

---

<div align="center">
<sub>Built for fast, focused anatomy study.</sub>
</div>
