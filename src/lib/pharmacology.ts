import type {
  AcidBaseClass,
  CompartmentSnapshot,
  DetectedFunctionalGroup,
  IonizationResult,
  LipinskiEvaluation,
  MolecularDescriptors,
  PKaProfile,
} from '../types/chemistry';

export const PHYSIOLOGICAL_COMPARTMENTS = [
  {
    id: 'stomach',
    name: 'Stomach (Fasted)',
    shortName: 'Stomach',
    pH: 1.5,
    role: 'Highly acidic gastric lumen; weak acids are unionized here, weak bases dissolve readily as cations.',
  },
  {
    id: 'duodenum',
    name: 'Duodenum',
    shortName: 'Duodenum',
    pH: 5.5,
    role: 'Transition zone neutralized by bicarbonate; dissolution and early passive uptake begin.',
  },
  {
    id: 'intestine',
    name: 'Small Intestine',
    shortName: 'Intestine',
    pH: 6.8,
    role: 'Primary site of oral drug absorption (~200 m² surface area with villi and microvilli).',
  },
  {
    id: 'blood',
    name: 'Blood Plasma',
    shortName: 'Blood',
    pH: 7.4,
    role: 'Systemic circulation & extracellular fluid; determines tissue distribution and BBB crossing.',
  },
  {
    id: 'urine_acid',
    name: 'Acidic Urine',
    shortName: 'Urine (Acid)',
    pH: 5.0,
    role: 'Traps weak bases as water-soluble cations, accelerating their renal excretion.',
  },
  {
    id: 'urine_alk',
    name: 'Alkaline Urine',
    shortName: 'Urine (Alk)',
    pH: 8.0,
    role: 'Traps weak acids as water-soluble anions (used clinically in salicylate & phenobarbital overdose).',
  },
] as const;

export function evaluateLipinski(desc: MolecularDescriptors): LipinskiEvaluation {
  const rules = [
    {
      id: 'mw',
      label: 'Molecular Weight',
      shortLabel: 'MW',
      value: Number(desc.mw.toFixed(1)),
      unit: 'Da',
      limitText: '≤ 500 Da',
      maxLimit: 500,
      passed: desc.mw <= 500,
      explanation: 'Smaller molecules diffuse passively across lipid bilayers more easily.',
    },
    {
      id: 'logp',
      label: 'Lipophilicity (LogP)',
      shortLabel: 'LogP',
      value: Number(desc.logP.toFixed(2)),
      unit: '',
      limitText: '≤ 5.0',
      maxLimit: 5,
      passed: desc.logP <= 5,
      explanation: 'Balances membrane permeability (lipid solubility) vs. GI fluid dissolution (water solubility). Ideal oral window is ~1–3.',
    },
    {
      id: 'hbd',
      label: 'H-Bond Donors',
      shortLabel: 'HBD',
      value: desc.hbd,
      unit: '',
      limitText: '≤ 5',
      maxLimit: 5,
      passed: desc.hbd <= 5,
      explanation: 'Too many –OH / –NH groups require high desolvation energy to leave water and enter the lipid membrane.',
    },
    {
      id: 'hba',
      label: 'H-Bond Acceptors',
      shortLabel: 'HBA',
      value: desc.hba,
      unit: '',
      limitText: '≤ 10',
      maxLimit: 10,
      passed: desc.hba <= 10,
      explanation: 'Excessive N/O lone pairs increase polarity and lower passive intestinal permeability.',
    },
  ];

  const veberRules = [
    {
      id: 'tpsa',
      label: 'Topological Polar Surface Area',
      shortLabel: 'TPSA',
      value: Number(desc.tpsa.toFixed(1)),
      unit: 'Å²',
      limitText: '≤ 140 Å²',
      maxLimit: 140,
      passed: desc.tpsa <= 140,
      explanation: 'Veber oral bioavailability threshold is ≤ 140 Å²; CNS / BBB penetration typically requires < 90 Å² (often < 60–70 Å²).',
    },
    {
      id: 'rotb',
      label: 'Rotatable Bonds',
      shortLabel: 'RotB',
      value: desc.rotatableBonds,
      unit: '',
      limitText: '≤ 10',
      maxLimit: 10,
      passed: desc.rotatableBonds <= 10,
      explanation: 'Measures conformational flexibility; fewer rotatable bonds reduce entropic penalty during membrane permeation.',
    },
  ];

  const violations = rules.filter((r) => !r.passed).length;
  const lipinskiPass = violations <= 1;
  const veberPass = veberRules.every((r) => r.passed);
  const bbbLikely = desc.tpsa < 90 && desc.mw <= 450 && desc.logP >= 0.5 && desc.logP <= 5;

  let oralBioavailabilityLabel: LipinskiEvaluation['oralBioavailabilityLabel'];
  let oralBioavailabilitySummary: string;

  if (violations === 0 && veberPass) {
    oralBioavailabilityLabel = 'High Oral Potential';
    oralBioavailabilitySummary =
      'Passes all 4 Lipinski Rule of 5 criteria and both Veber bioavailability criteria. Strong candidate for passive oral absorption.';
  } else if (lipinskiPass && veberPass) {
    oralBioavailabilityLabel = 'High Oral Potential';
    oralBioavailabilitySummary =
      'Only 1 Lipinski violation (allowed by Lipinski’s rule) and passes Veber criteria. Generally favorable for oral administration.';
  } else if (violations <= 2) {
    oralBioavailabilityLabel = 'Borderline / Conditional';
    oralBioavailabilitySummary =
      'Violates multiple drug-likeness thresholds. Oral absorption may require active transporters (e.g., OATP, PepT1), prodrug design, or specialized formulation.';
  } else {
    oralBioavailabilityLabel = 'Low Oral Potential';
    oralBioavailabilitySummary =
      'Exceeds multiple Lipinski & Veber limits for size, polarity, or flexibility. Poor passive GI absorption is expected without parenteral delivery or active transport.';
  }

  return {
    rules,
    veberRules,
    violations,
    lipinskiPass,
    veberPass,
    bbbLikely,
    oralBioavailabilityLabel,
    oralBioavailabilitySummary,
  };
}

export function estimatePKaFromGroups(groups: DetectedFunctionalGroup[]): PKaProfile {
  const byId = new Map(groups.map((g) => [g.def.id, g]));

  const hasCOOH = byId.has('carboxylic_acid');
  const hasSulfonamide = byId.has('sulfonamide');
  const hasPhenol = byId.has('phenol');

  const hasGuanidine = byId.has('guanidine');
  const hasPrimaryAmine = byId.has('primary_amine');
  const hasSecondaryAmine = byId.has('secondary_amine');
  const hasTertiaryAmine = byId.has('tertiary_amine');

  let pKaAcid: number | null = null;
  let acidLabel = '';
  if (hasCOOH) {
    pKaAcid = 4.5;
    acidLabel = 'Carboxylic Acid (~4.5)';
  } else if (hasSulfonamide) {
    pKaAcid = 6.5;
    acidLabel = 'Sulfonamide (~6.5)';
  } else if (hasPhenol) {
    pKaAcid = 9.5;
    acidLabel = 'Phenol (~9.5)';
  }

  let pKaBase: number | null = null;
  let baseLabel = '';
  if (hasGuanidine) {
    pKaBase = 12.4;
    baseLabel = 'Guanidine/Biguanide (~12.4)';
  } else if (hasSecondaryAmine) {
    pKaBase = 9.3;
    baseLabel = 'Secondary Amine (~9.3)';
  } else if (hasPrimaryAmine) {
    pKaBase = 9.2;
    baseLabel = 'Primary Amine (~9.2)';
  } else if (hasTertiaryAmine) {
    pKaBase = 8.2;
    baseLabel = 'Tertiary Amine (~8.2)';
  }

  if (pKaAcid !== null && pKaBase !== null && pKaAcid < 8.0) {
    return {
      acidBaseClass: 'amphoteric',
      pKaAcid,
      pKaBase,
      source: 'estimated',
      rationale: `Estimated from detected ${acidLabel} and ${baseLabel}. Adjust pKa values below if you have exact textbook data.`,
    };
  }

  if (pKaAcid !== null && pKaBase === null) {
    return {
      acidBaseClass: 'weak_acid',
      pKaAcid,
      pKaBase: null,
      source: 'estimated',
      rationale: `Estimated from detected ${acidLabel}. You can fine-tune pKa below.`,
    };
  }

  if (pKaBase !== null) {
    return {
      acidBaseClass: 'weak_base',
      pKaAcid: null,
      pKaBase,
      source: 'estimated',
      rationale: `Estimated from detected ${baseLabel}. You can fine-tune pKa below.`,
    };
  }

  return {
    acidBaseClass: 'neutral',
    pKaAcid: null,
    pKaBase: null,
    source: 'estimated',
    rationale: 'No strongly ionizable acidic or basic functional groups detected; behaves as neutral across physiological pH.',
  };
}

export function calculateIonization(
  pH: number,
  acidBaseClass: AcidBaseClass,
  pKaAcid: number | null,
  pKaBase: number | null,
  logP = 2.0,
  tpsa = 60
): IonizationResult {
  const clampedPH = Math.max(0, Math.min(14, pH));

  if (acidBaseClass === 'neutral') {
    return {
      pH: clampedPH,
      percentUnionized: 100,
      percentIonized: 0,
      percentAnion: 0,
      percentCation: 0,
      percentZwitterion: 0,
      dominantForm: 'Unionized (Neutral)',
      netCharge: 0,
      ratioIonizedToUnionized: 0,
      membranePermeability: ratePermeability(100, logP, tpsa),
      mathSteps: [
        'Drug is classified as Neutral (no ionizable group in physiological pH 1–14).',
        'Fraction unionized = 100.0% regardless of pH.',
        'Passive absorption depends primarily on LogP, MW, and TPSA.',
      ],
    };
  }

  if (acidBaseClass === 'weak_acid') {
    const pKa = pKaAcid ?? 4.5;
    const diff = clampedPH - pKa;
    const ratio = Math.pow(10, diff); // [A-] / [HA]
    const percentIonized = (100 * ratio) / (1 + ratio);
    const percentUnionized = 100 - percentIonized;

    return {
      pH: clampedPH,
      percentUnionized,
      percentIonized,
      percentAnion: percentIonized,
      percentCation: 0,
      percentZwitterion: 0,
      dominantForm:
        Math.abs(percentIonized - 50) < 2
          ? '50/50 HA ⇌ A⁻'
          : percentUnionized >= 50
            ? 'Unionized (HA)'
            : 'Ionized Anion (A⁻)',
      netCharge: -(percentIonized / 100),
      ratioIonizedToUnionized: ratio,
      membranePermeability: ratePermeability(percentUnionized, logP, tpsa),
      mathSteps: [
        `Weak Acid: pH = pKa + log₁₀([A⁻] / [HA])`,
        `[A⁻] / [HA] = 10^(pH − pKa) = 10^(${clampedPH.toFixed(1)} − ${pKa.toFixed(1)}) = 10^(${diff.toFixed(2)}) = ${formatRatio(ratio)}`,
        `% Ionized (A⁻) = 100 / (1 + 10^(pKa − pH)) = ${percentIonized.toFixed(1)}%`,
        `% Unionized (HA, membrane-permeable) = ${percentUnionized.toFixed(1)}%`,
      ],
    };
  }

  if (acidBaseClass === 'weak_base') {
    const pKa = pKaBase ?? 8.5;
    const diff = pKa - clampedPH;
    const ratio = Math.pow(10, diff); // [BH+] / [B]
    const percentIonized = (100 * ratio) / (1 + ratio);
    const percentUnionized = 100 - percentIonized;

    return {
      pH: clampedPH,
      percentUnionized,
      percentIonized,
      percentAnion: 0,
      percentCation: percentIonized,
      percentZwitterion: 0,
      dominantForm:
        Math.abs(percentIonized - 50) < 2
          ? '50/50 BH⁺ ⇌ B'
          : percentUnionized >= 50
            ? 'Unionized Base (B)'
            : 'Protonated Cation (BH⁺)',
      netCharge: percentIonized / 100,
      ratioIonizedToUnionized: ratio,
      membranePermeability: ratePermeability(percentUnionized, logP, tpsa),
      mathSteps: [
        `Weak Base: pH = pKa + log₁₀([B] / [BH⁺])`,
        `[BH⁺] / [B] = 10^(pKa − pH) = 10^(${pKa.toFixed(1)} − ${clampedPH.toFixed(1)}) = 10^(${diff.toFixed(2)}) = ${formatRatio(ratio)}`,
        `% Ionized (BH⁺) = 100 / (1 + 10^(pH − pKa)) = ${percentIonized.toFixed(1)}%`,
        `% Unionized (B, membrane-permeable) = ${percentUnionized.toFixed(1)}%`,
      ],
    };
  }

  // Amphoteric / Diprotic (Zwitterion): H2A+ <-> HA± <-> A-
  const pKa1 = Math.min(pKaAcid ?? 3.5, pKaBase ?? 8.5);
  const pKa2 = Math.max(pKaAcid ?? 3.5, pKaBase ?? 8.5);
  const h = Math.pow(10, -clampedPH);
  const k1 = Math.pow(10, -pKa1);
  const k2 = Math.pow(10, -pKa2);
  const denom = h * h + h * k1 + k1 * k2;

  const percentCation = ((h * h) / denom) * 100;
  const percentZwitterion = ((h * k1) / denom) * 100;
  const percentAnion = ((k1 * k2) / denom) * 100;
  // For passive permeability display, zwitterion/net-neutral species is the least net-charged state
  const percentNetNeutral = percentZwitterion;
  const percentNetCharged = percentCation + percentAnion;
  const pI = (pKa1 + pKa2) / 2;

  let dominantForm = 'Zwitterion (Net 0)';
  if (percentCation > percentZwitterion && percentCation > percentAnion) {
    dominantForm = 'Cation (+1)';
  } else if (percentAnion > percentZwitterion && percentAnion > percentCation) {
    dominantForm = 'Anion (−1)';
  }

  return {
    pH: clampedPH,
    percentUnionized: percentNetNeutral,
    percentIonized: percentNetCharged,
    percentAnion,
    percentCation,
    percentZwitterion,
    dominantForm,
    netCharge: (percentCation - percentAnion) / 100,
    ratioIonizedToUnionized: percentNetNeutral > 0.001 ? percentNetCharged / percentNetNeutral : 9999,
    membranePermeability: ratePermeability(percentNetNeutral * 0.65, logP, tpsa),
    mathSteps: [
      `Amphoteric Diprotic Equilibrium: H₂A⁺ ⇌(pKa₁=${pKa1.toFixed(1)}) HA± ⇌(pKa₂=${pKa2.toFixed(1)}) A⁻`,
      `Isoelectric Point (pI) = (pKa₁ + pKa₂) / 2 = ${pI.toFixed(2)}`,
      `At pH ${clampedPH.toFixed(1)}: Cation (+1) = ${percentCation.toFixed(1)}% | Zwitterion (0) = ${percentZwitterion.toFixed(1)}% | Anion (−1) = ${percentAnion.toFixed(1)}%`,
      `Net-neutral zwitterion peaks around pH ${pI.toFixed(1)}, though internal charges often favor carrier-mediated GI uptake.`,
    ],
  };
}

function ratePermeability(
  effectiveUnchargedPct: number,
  logP: number,
  tpsa: number
): 'High' | 'Moderate' | 'Low' {
  if (tpsa > 140 || logP < -1.0) {
    return 'Low';
  }
  if (effectiveUnchargedPct >= 50 && logP >= 0.3 && tpsa <= 110) {
    return 'High';
  }
  if (effectiveUnchargedPct >= 10 && logP >= 0) {
    return 'Moderate';
  }
  return 'Low';
}

function formatRatio(ratio: number): string {
  if (!Number.isFinite(ratio)) return '∞';
  if (ratio >= 10000 || (ratio > 0 && ratio < 0.001)) {
    return ratio.toExponential(2);
  }
  return ratio.toFixed(2);
}

export function getCompartmentSnapshots(
  acidBaseClass: AcidBaseClass,
  pKaAcid: number | null,
  pKaBase: number | null,
  logP: number,
  tpsa: number
): CompartmentSnapshot[] {
  return PHYSIOLOGICAL_COMPARTMENTS.map((comp) => ({
    ...comp,
    ionization: calculateIonization(comp.pH, acidBaseClass, pKaAcid, pKaBase, logP, tpsa),
  }));
}

export function getAbsorptionSummary(
  acidBaseClass: AcidBaseClass,
  pKaAcid: number | null,
  pKaBase: number | null,
  logP: number,
  tpsa: number
): {
  primarySite: string;
  ionTrappingNote: string;
  clinicalRule: string;
} {
  const stomach = calculateIonization(1.5, acidBaseClass, pKaAcid, pKaBase, logP, tpsa);
  const intestine = calculateIonization(6.8, acidBaseClass, pKaAcid, pKaBase, logP, tpsa);
  const urineAcid = calculateIonization(5.0, acidBaseClass, pKaAcid, pKaBase, logP, tpsa);
  const urineAlk = calculateIonization(8.0, acidBaseClass, pKaAcid, pKaBase, logP, tpsa);

  if (acidBaseClass === 'neutral') {
    return {
      primarySite: 'Small Intestine (pH-independent)',
      ionTrappingNote: 'No pH-dependent ion trapping; urine pH manipulation does not alter renal reabsorption.',
      clinicalRule: 'Absorption is governed by lipophilicity (LogP), TPSA, and dissolution rate rather than GI pH.',
    };
  }

  if (acidBaseClass === 'weak_acid') {
    const alkGain = urineAlk.percentIonized - urineAcid.percentIonized;
    return {
      primarySite:
        stomach.percentUnionized > 70
          ? 'Stomach (passive starts) + Small Intestine (main surface area)'
          : 'Small Intestine',
      ionTrappingNote:
        alkGain > 15
          ? `Alkalinizing urine (pH 5 → 8) boosts ionization from ${urineAcid.percentIonized.toFixed(0)}% to ${urineAlk.percentIonized.toFixed(0)}%, promoting renal excretion via ion trapping.`
          : 'Weakly sensitive to urinary pH shifts within pH 5–8.',
      clinicalRule:
        'Weak acids are MORE unionized in acidic environments (stomach) and MORE ionized in basic environments (blood/alkaline urine).',
    };
  }

  if (acidBaseClass === 'weak_base') {
    const acidGain = urineAcid.percentIonized - urineAlk.percentIonized;
    return {
      primarySite:
        intestine.percentUnionized >= 10
          ? 'Small Intestine (higher pH increases unionized fraction)'
          : 'Small Intestine (likely slow passive or transporter-assisted)',
      ionTrappingNote:
        acidGain > 15
          ? `Acidic urine (pH 5) increases ionization from ${urineAlk.percentIonized.toFixed(0)}% to ${urineAcid.percentIonized.toFixed(0)}%, reducing tubular reabsorption.`
          : 'Strongly protonated across physiological urine pH; largely trapped in tubular fluid.',
      clinicalRule:
        'Weak bases are MORE ionized in acidic environments (stomach) and MORE unionized in more alkaline environments (small intestine/blood).',
    };
  }

  return {
    primarySite: 'Small Intestine (near isoelectric point pI)',
    ionTrappingNote: 'Amphoteric drugs carry opposing charges at pH extremes; solubility and absorption peak near their isoelectric point.',
    clinicalRule: 'Zwitterions often have low passive LogD and rely on intestinal uptake transporters (e.g., PepT1) for oral bioavailability.',
  };
}
