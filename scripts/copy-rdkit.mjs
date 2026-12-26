import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const srcDir = resolve(root, 'node_modules/@rdkit/rdkit/dist');
const destDir = resolve(root, 'public/rdkit');

if (!existsSync(srcDir)) {
  console.warn('[copy-rdkit] @rdkit/rdkit dist directory not found, skipping.');
  process.exit(0);
}

mkdirSync(destDir, { recursive: true });

for (const file of ['RDKit_minimal.js', 'RDKit_minimal.wasm']) {
  const from = resolve(srcDir, file);
  const to = resolve(destDir, file);
  if (existsSync(from)) {
    copyFileSync(from, to);
    console.log(`[copy-rdkit] Copied ${file} -> public/rdkit/${file}`);
  }
}
