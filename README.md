[readme_md.md](https://github.com/user-attachments/files/37020762/readme_md.md)
# CBSE Class 12 3D Virtual Lab — Physics (042) & Chemistry (043)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r128-black?logo=three.js)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

Interactive **1:1 scale 3D virtual lab** for **CBSE Class 12 Physics (042) & Chemistry (043)** external practicals. Built as a fast, zero-asset web app using procedural Three.js textures, Web Audio API foley sound synthesis, live Recharts plotting, and a built-in exam companion suite.

---

## Features

- **23 CBSE Class 12 Practicals** covering Physics Section A & B plus Chemistry Volumetric, Salt Analysis, Kinetics, Equilibrium, Electrochemistry, Chromatography, Organic Functional Groups, Surface Chemistry, and Guided Preparations.
- **Procedural 3D Lab Studio (`1 unit = 1 cm`):** Oak workbench, tiled lab wall, camera presets (`Bench`, `Close-Up`, `Top-Down`, `Examiner View`), viewport locking (`Take Control`), and an `HQ` / `FAST` performance toggle.
- **Standing 3D External Examiner Avatar:** Features `Guide Mode` (live context-aware coaching tips), `Viva Mode`, and `Hidden` toggle.
- **Articulated First-Person Student Hands:** Reach and manipulate the active apparatus (jockey, optical bench screen/object, conical flask, stopcock).
- **Clickable Live-Synced 3D Lab Manual:** Displays the current Aim, key formulas, least count, checklist progress, and latest logged reading directly inside the 3D scene.
- **Toggleable 3D Tool Labels & Wire Connections:** Floating nameplates for apparatus and an interactive `Connect Wires` toggle for electrical circuits.
- **Procedural Web Audio API Foley Engine:** Zero external audio files — synthesizes jockey taps, null-point chimes, carriage slides, burette droplets, stopcock turns, page flips, and Bunsen burner hiss.
- **All 7 Exam Companion UI Tabs:**
  1. **Procedure & Checklist** (synced to `localStorage`)
  2. **Observations Table** with auto-calculated **Mean** & **% Error**
  3. **Short Notes** for quick pre-exam revision
  4. **Formula Notes** with SI units & unit-conversion traps
  5. **Tips & Tricks** for board external practicals
  6. **Viva Voce** (split into Procedure & Concept questions + interactive **Mock Viva Quiz**)
  7. **Print-Ready Lab Record & JSON Export**

---

## Project Structure

```text
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── App.jsx       # Rename VirtualLab.jsx to App.jsx
    └── main.jsx      # React root entry
```

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---


## License

Licensed under the **MIT License**.
