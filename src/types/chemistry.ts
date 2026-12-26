export type AcidBaseClass = 'weak_acid' | 'weak_base' | 'amphoteric' | 'neutral';

export type FunctionalGroupCategory =
  | 'ionizable_acid'
  | 'ionizable_base'
  | 'hbond'
  | 'pharmacophore'
  | 'scaffold';

export interface CuratedDrug {
  id: string;
  name: string;
  subtitle: string;
  smiles: string;
  category: string;
  acidBaseClass: AcidBaseClass;
  pKaAcid?: number;
  pKaBase?: number;
  clinicalNote: string;
  absorptionNote: string;
  toxicityTip?: string;
}

export interface FunctionalGroupDef {
  id: string;
  name: string;
  smarts: string;
  category: FunctionalGroupCategory;
  color: string;
  pKaHint?: string;
  estimatedPKa?: number;
  role: string;
}

export interface DetectedFunctionalGroup {
  def: FunctionalGroupDef;
  count: number;
  atoms: number[];
  bonds: number[];
}

export interface MolecularDescriptors {
  mw: number;
  exactMw: number;
  logP: number;
  hbd: number;
  hba: number;
  tpsa: number;
  rotatableBonds: number;
  ringCount: number;
  aromaticRings: number;
  heavyAtoms: number;
  fsp3: number;
  formula: string;
  canonicalSmiles: string;
}

export interface RuleCheckItem {
  id: string;
  label: string;
  shortLabel: string;
  value: number;
  unit: string;
  limitText: string;
  maxLimit: number;
  passed: boolean;
  explanation: string;
}

export interface LipinskiEvaluation {
  rules: RuleCheckItem[];
  veberRules: RuleCheckItem[];
  violations: number;
  lipinskiPass: boolean;
  veberPass: boolean;
  bbbLikely: boolean;
  oralBioavailabilityLabel: 'High Oral Potential' | 'Borderline / Conditional' | 'Low Oral Potential';
  oralBioavailabilitySummary: string;
}

export interface PKaProfile {
  acidBaseClass: AcidBaseClass;
  pKaAcid: number | null;
  pKaBase: number | null;
  source: 'curated' | 'estimated' | 'custom';
  rationale: string;
}

export interface IonizationResult {
  pH: number;
  percentUnionized: number;
  percentIonized: number;
  percentAnion: number;
  percentCation: number;
  percentZwitterion: number;
  dominantForm: string;
  netCharge: number;
  ratioIonizedToUnionized: number;
  membranePermeability: 'High' | 'Moderate' | 'Low';
  mathSteps: string[];
}

export interface CompartmentSnapshot {
  id: string;
  name: string;
  pH: number;
  shortName: string;
  role: string;
  ionization: IonizationResult;
}

export interface PubChemInfo {
  cid: number;
  title: string;
  iupacName?: string;
  formula?: string;
  smiles: string;
  xlogp?: number;
  synonyms: string[];
}

export interface AnalyzedMolecule {
  name: string;
  subtitle?: string;
  category?: string;
  source: 'curated' | 'pubchem' | 'smiles' | 'molfile';
  inputSmiles: string;
  molblock?: string;
  pubchem?: PubChemInfo;
  descriptors: MolecularDescriptors;
  lipinski: LipinskiEvaluation;
  functionalGroups: DetectedFunctionalGroup[];
  pKaProfile: PKaProfile;
  clinicalNote?: string;
  absorptionNote?: string;
  toxicityTip?: string;
}
