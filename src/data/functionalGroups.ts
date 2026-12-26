import type { FunctionalGroupDef } from '../types/chemistry';

export const FUNCTIONAL_GROUPS: FunctionalGroupDef[] = [
  {
    id: 'carboxylic_acid',
    name: 'Carboxylic Acid',
    smarts: '[CX3](=O)[OX2H1]',
    category: 'ionizable_acid',
    color: '#DC2626',
    pKaHint: 'pKa ~3.5 – 5.0',
    estimatedPKa: 4.5,
    role: 'Ionizable weak acid; forms strong ionic bonds (salt bridges) at physiological pH 7.4 and increases water solubility.'
  },
  {
    id: 'sulfonamide',
    name: 'Sulfonamide',
    smarts: '[SX4](=O)(=O)[NX3]',
    category: 'ionizable_acid',
    color: '#EA580C',
    pKaHint: 'pKa ~5.5 – 10.0',
    estimatedPKa: 6.5,
    role: 'Bioisostere of carboxylic acid / amide; key antibacterial and diuretic pharmacophore with H-bond network.'
  },
  {
    id: 'beta_lactam',
    name: 'β-Lactam Ring',
    smarts: 'C1(=O)NCC1',
    category: 'pharmacophore',
    color: '#9333EA',
    pKaHint: 'Reactive 4-membered ring',
    role: 'Strained cyclic amide that irreversibly acylates bacterial penicillin-binding proteins (PBPs).'
  },
  {
    id: 'guanidine',
    name: 'Guanidine / Biguanide',
    smarts: '[NX3][CX3](=[NX2])[NX3]',
    category: 'ionizable_base',
    color: '#1D4ED8',
    pKaHint: 'pKa ~11.5 – 13.5',
    estimatedPKa: 12.4,
    role: 'Strongly basic group; stays protonated (+1) across all physiological pH values, requiring membrane transporters.'
  },
  {
    id: 'primary_amine',
    name: 'Primary Amine',
    smarts: '[NX3;H2;!$(NC=O);!$(NS=O);!$(N=C)]',
    category: 'ionizable_base',
    color: '#2563EB',
    pKaHint: 'pKa ~8.5 – 10.5 (aliphatic) / ~4.5 (aryl)',
    estimatedPKa: 9.2,
    role: 'Basic group; protonated at blood pH 7.4, acts as H-bond donor and electrostatic receptor anchor.'
  },
  {
    id: 'secondary_amine',
    name: 'Secondary Amine',
    smarts: '[NX3;H1;!$(NC=O);!$(NS=O);!$(n)]',
    category: 'ionizable_base',
    color: '#0284C7',
    pKaHint: 'pKa ~8.5 – 10.5',
    estimatedPKa: 9.3,
    role: 'Ionizable weak base; very common in β-blockers and fluoroquinolones for receptor binding.'
  },
  {
    id: 'tertiary_amine',
    name: 'Tertiary Amine',
    smarts: '[NX3;H0;!$(NC=O);!$(NS=O);!$([N+](=O)[O-]);!$(n)]',
    category: 'ionizable_base',
    color: '#0891B2',
    pKaHint: 'pKa ~7.5 – 9.5',
    estimatedPKa: 8.2,
    role: 'Ionizable base crucial in opioids, local anesthetics, and CNS drugs; balances membrane entry and target binding.'
  },
  {
    id: 'phenol',
    name: 'Phenol',
    smarts: '[OX2H][cX3]:[c]',
    category: 'ionizable_acid',
    color: '#D97706',
    pKaHint: 'pKa ~9.0 – 10.5',
    estimatedPKa: 9.5,
    role: 'Weakly acidic aromatic hydroxyl; strong H-bond donor/acceptor and frequent site for Phase II glucuronidation.'
  },
  {
    id: 'alcohol',
    name: 'Alcohol (Hydroxyl)',
    smarts: '[OX2H][CX4]',
    category: 'hbond',
    color: '#0D9488',
    pKaHint: 'Neutral (pKa ~16)',
    role: 'Hydrogen-bond donor & acceptor; lowers LogP, increases water solubility, and enables Phase II conjugation.'
  },
  {
    id: 'amide',
    name: 'Amide',
    smarts: '[NX3][CX3](=[OX1])[#6]',
    category: 'hbond',
    color: '#059669',
    pKaHint: 'Neutral (resonance-stabilized)',
    role: 'Stable, planar H-bonding linker; much more resistant to plasma esterases than esters.'
  },
  {
    id: 'ester',
    name: 'Ester',
    smarts: '[#6][CX3](=O)[OX2H0][#6]',
    category: 'pharmacophore',
    color: '#CA8A04',
    pKaHint: 'Neutral / hydrolyzable',
    role: 'Common in prodrugs to mask polar acids and boost membrane permeability; rapidly cleaved by esterases.'
  },
  {
    id: 'ketone',
    name: 'Ketone',
    smarts: '[#6][CX3](=O)[#6]',
    category: 'hbond',
    color: '#7C3AED',
    pKaHint: 'Neutral H-bond acceptor',
    role: 'Polar carbonyl H-bond acceptor; contributes to TPSA and dipole-dipole receptor interactions.'
  },
  {
    id: 'ether',
    name: 'Ether',
    smarts: '[OD2]([#6;!$(C=O)])[#6;!$(C=O)]',
    category: 'hbond',
    color: '#4F46E5',
    pKaHint: 'Neutral H-bond acceptor',
    role: 'Chemically stable H-bond acceptor linker; modulates lipophilicity and metabolic stability.'
  },
  {
    id: 'halogen',
    name: 'Halogen (F/Cl/Br/I)',
    smarts: '[F,Cl,Br,I]',
    category: 'pharmacophore',
    color: '#16A34A',
    pKaHint: 'Inductive electron-withdrawing',
    role: 'Increases lipophilicity, blocks CYP450 aromatic oxidation, and lowers nearby pKa via inductive effect.'
  },
  {
    id: 'nitro',
    name: 'Nitro Group',
    smarts: '[$([NX3](=O)=O),$([NX3+](=O)[O-])]',
    category: 'pharmacophore',
    color: '#BE123C',
    pKaHint: 'Strong electron-withdrawing',
    role: 'Strongly polar, electron-withdrawing group; can be metabolically reduced in anaerobic pathogens.'
  },
  {
    id: 'aromatic_ring',
    name: 'Aromatic Ring (Benzene)',
    smarts: 'c1ccccc1',
    category: 'scaffold',
    color: '#475569',
    pKaHint: 'Lipophilic scaffold',
    role: 'Planar hydrophobic core enabling π–π stacking and van der Waals contacts inside drug binding pockets.'
  }
];
