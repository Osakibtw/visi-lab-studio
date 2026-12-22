# VISI Lab Studio

A collection of VISI character apps and experiments for videos, voice interaction, and desktop use.

## Projects

### `VISI Desktop/`
Electron desktop app (`visi-voice-desktop`) for animating and recording the VISI character for videos.
- Built with React, Vite, Electron, and `gifenc`
- **Scripts:**
  - `npm run dev` — start the Vite dev server on `http://127.0.0.1:4175`
  - `npm run build` — build with Vite
  - `npm run desktop` — launch the Electron app
  - `npm run package` — build and package for Windows (`release/`)

### `visi-studio/`
Local VISI Studio web app (`visi-studio-local`) built with React, Vite, Three.js, and `visi-react`.
- Includes `Launch VISI Studio.bat` for quick launch on Windows
- **Scripts:**
  - `npm run dev` — start the Vite dev server on `http://127.0.0.1`
  - `npm run build` — build with Vite

### `visi-voice/`
Web app (`visi-voice`) for voice-driven VISI character animation and GIF recording.
- Includes `Start VISI Voice.bat` for quick launch on Windows
- **Scripts:**
  - `npm run dev` — start the Vite dev server on `http://127.0.0.1:4175`
  - `npm run build` — build with Vite

## Getting Started

1. Open one of the project folders (`VISI Desktop`, `visi-studio`, or `visi-voice`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the dev server:
   ```bash
   npm run dev
   ```
