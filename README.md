# PharmForge — Drug Structure & pH Absorption Analyzer

An interactive medicinal chemistry & biopharmaceutics web app built for pharmacy students. Runs **100% client-side** (static site, zero backend required) using **RDKit.js WebAssembly** and the free **PubChem PUG-REST API**.

## Features

- **Multi-Input Workbench**: Search any drug by name (PubChem), paste a SMILES string (works offline), upload a `.mol` / `.sdf` file, or pick from 18 curated pharmacy exam drugs with experimental textbook $pK_a$ values.
- **2D Structure Renderer + Functional Group Highlighting**: Detects 16 pharmacologically important functional groups (Carboxylic Acid, β-Lactam, Sulfonamide, Primary/Secondary/Tertiary Amines, Phenol, Ester, Amide, Guanidine, Halogens, etc.) and highlights their exact atoms & bonds directly on the SVG structure.
- **Lipinski’s Rule of 5 & Veber Bioavailability**: Real-time MW, Crippen LogP, HBD, HBA, TPSA, Rotatable Bonds, Fraction $sp^3$, and Blood-Brain Barrier (BBB) penetration prediction.
- **Interactive pH & Ionization Simulator (Henderson–Hasselbalch)**:
  - Live speciation curve across pH 1–13
  - Interactive pH slider + physiological compartment presets (Stomach pH 1.5, Duodenum pH 5.5, Small Intestine pH 6.8, Blood pH 7.4, Acidic/Alkaline Urine)
  - Editable $pK_a$ and Acid / Base / Amphoteric / Neutral classification
  - Step-by-step Henderson–Hasselbalch math derivation and urinary ion-trapping notes
- **Export**: Print-ready Study Sheet (PDF) and JSON export.

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Hosting

```bash
npm run build
```

This generates a static `dist/` folder ready for **Vercel**, **Netlify**, **Cloudflare Pages**, or **GitHub Pages** (`vite.config.ts` uses `base: './'` so it works on both root domains and subpaths).
