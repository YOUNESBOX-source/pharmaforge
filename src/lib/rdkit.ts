import { FUNCTIONAL_GROUPS } from '../data/functionalGroups';
import type { DetectedFunctionalGroup, MolecularDescriptors } from '../types/chemistry';

interface RDKitMol {
  is_valid(): boolean;
  get_smiles(): string;
  get_inchi(): string;
  get_descriptors(): string;
  get_substruct_matches(qmol: RDKitMol): string;
  get_svg_with_highlights(details: string): string;
  get_svg(width?: number, height?: number): string;
  delete(): void;
}

export interface RDKitModule {
  version(): string;
  get_mol(input: string): RDKitMol | null;
  get_qmol(smarts: string): RDKitMol | null;
}

declare global {
  interface Window {
    initRDKitModule?: (options?: {
      locateFile?: (file: string) => string;
    }) => Promise<RDKitModule>;
  }
}

let rdkitPromise: Promise<RDKitModule> | null = null;

function loadRDKitScript(): Promise<void> {
  if (typeof window.initRDKitModule === 'function') {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-rdkit-loader="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load RDKit script')), { once: true });
      return;
    }

    const base = import.meta.env.BASE_URL || './';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    const script = document.createElement('script');
    script.src = `${normalizedBase}rdkit/RDKit_minimal.js`;
    script.async = true;
    script.dataset.rdkitLoader = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load RDKit WebAssembly bundle.'));
    document.head.appendChild(script);
  });
}

export async function getRDKit(): Promise<RDKitModule> {
  if (!rdkitPromise) {
    rdkitPromise = (async () => {
      await loadRDKitScript();
      if (typeof window.initRDKitModule !== 'function') {
        throw new Error('RDKit initializer not found on window.');
      }
      const base = import.meta.env.BASE_URL || './';
      const normalizedBase = base.endsWith('/') ? base : `${base}/`;
      return window.initRDKitModule({
        locateFile: (file: string) => `${normalizedBase}rdkit/${file}`,
      });
    })();
  }
  return rdkitPromise;
}

function extractFormulaFromInchi(inchi: string): string {
  // Standard InChI format: InChI=1S/C9H8O4/c1-6(10)...
  const parts = inchi.split('/');
  if (parts.length >= 2 && parts[0].startsWith('InChI=')) {
    return parts[1];
  }
  return '—';
}

function hexToRgbaTuple(hex: string, alpha = 0.32): [number, number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return [r, g, b, alpha];
}

export async function analyzeStructureWithRDKit(input: string): Promise<{
  descriptors: MolecularDescriptors;
  functionalGroups: DetectedFunctionalGroup[];
}> {
  const rdkit = await getRDKit();
  const mol = rdkit.get_mol(input.trim());
  if (!mol || !mol.is_valid()) {
    mol?.delete();
    throw new Error('Invalid chemical structure. Please check the SMILES string or .mol file.');
  }

  try {
    const rawDesc = JSON.parse(mol.get_descriptors()) as Record<string, number>;
    const canonicalSmiles = mol.get_smiles();
    let formula = '—';
    try {
      formula = extractFormulaFromInchi(mol.get_inchi());
    } catch {
      formula = '—';
    }

    const descriptors: MolecularDescriptors = {
      mw: Number(rawDesc.amw ?? 0),
      exactMw: Number(rawDesc.exactmw ?? rawDesc.amw ?? 0),
      logP: Number(rawDesc.CrippenClogP ?? 0),
      hbd: Number(rawDesc.NumHBD ?? 0),
      hba: Number(rawDesc.NumHBA ?? 0),
      tpsa: Number(rawDesc.tpsa ?? 0),
      rotatableBonds: Number(rawDesc.NumRotatableBonds ?? 0),
      ringCount: Number(rawDesc.NumRings ?? 0),
      aromaticRings: Number(rawDesc.NumAromaticRings ?? 0),
      heavyAtoms: Number(rawDesc.NumHeavyAtoms ?? 0),
      fsp3: Number(rawDesc.FractionCSP3 ?? 0),
      formula,
      canonicalSmiles,
    };

    const functionalGroups: DetectedFunctionalGroup[] = [];

    for (const groupDef of FUNCTIONAL_GROUPS) {
      const qmol = rdkit.get_qmol(groupDef.smarts);
      if (!qmol) continue;
      try {
        const matchStr = mol.get_substruct_matches(qmol);
        if (!matchStr || matchStr === '{}') continue;
        const parsed = JSON.parse(matchStr) as
          | Array<{ atoms: number[]; bonds: number[] }>
          | { atoms?: number[]; bonds?: number[] };

        const matchList = Array.isArray(parsed)
          ? parsed
          : parsed.atoms
            ? [{ atoms: parsed.atoms, bonds: parsed.bonds ?? [] }]
            : [];

        if (matchList.length === 0) continue;

        const atomSet = new Set<number>();
        const bondSet = new Set<number>();
        for (const m of matchList) {
          m.atoms?.forEach((a) => atomSet.add(a));
          m.bonds?.forEach((b) => bondSet.add(b));
        }

        functionalGroups.push({
          def: groupDef,
          count: matchList.length,
          atoms: Array.from(atomSet),
          bonds: Array.from(bondSet),
        });
      } finally {
        qmol.delete();
      }
    }

    return { descriptors, functionalGroups };
  } finally {
    mol.delete();
  }
}

export async function renderMoleculeSvg(
  input: string,
  options: {
    width?: number;
    height?: number;
    highlightAtoms?: number[];
    highlightBonds?: number[];
    highlightColor?: string;
    showAtomIndices?: boolean;
  } = {}
): Promise<string> {
  const rdkit = await getRDKit();
  const mol = rdkit.get_mol(input.trim());
  if (!mol || !mol.is_valid()) {
    mol?.delete();
    return '';
  }

  try {
    const {
      width = 520,
      height = 340,
      highlightAtoms = [],
      highlightBonds = [],
      highlightColor = '#0D9488',
      showAtomIndices = false,
    } = options;

    const rgba = hexToRgbaTuple(highlightColor, 0.34);

    const drawDetails: Record<string, unknown> = {
      width,
      height,
      bondLineWidth: 2,
      padding: 0.08,
      clearBackground: false,
      addAtomIndices: showAtomIndices,
      addStereoAnnotation: true,
      explicitMethyl: true,
    };

    if (highlightAtoms.length > 0) {
      drawDetails.atoms = highlightAtoms;
      drawDetails.bonds = highlightBonds;
      drawDetails.highlightColour = rgba;
      drawDetails.highlightRadius = 0.35;
    }

    return mol.get_svg_with_highlights(JSON.stringify(drawDetails));
  } finally {
    mol.delete();
  }
}

export function formatFormulaSubscript(formula: string): Array<{ text: string; isSub: boolean }> {
  const tokens: Array<{ text: string; isSub: boolean }> = [];
  const regex = /(\d+|[A-Za-z]+)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(formula)) !== null) {
    const val = match[0];
    tokens.push({ text: val, isSub: /^\d+$/.test(val) });
  }
  return tokens.length > 0 ? tokens : [{ text: formula, isSub: false }];
}
