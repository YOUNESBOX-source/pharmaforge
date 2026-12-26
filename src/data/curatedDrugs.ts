import type { CuratedDrug } from '../types/chemistry';

export const CURATED_DRUGS: CuratedDrug[] = [
  {
    id: 'aspirin',
    name: 'Aspirin',
    subtitle: 'Acetylsalicylic acid',
    smiles: 'CC(=O)Oc1ccccc1C(=O)O',
    category: 'NSAID / Antiplatelet',
    acidBaseClass: 'weak_acid',
    pKaAcid: 3.5,
    clinicalNote: 'Irreversibly acetylates COX-1/COX-2 via its ester group; carboxylic acid provides ionic binding.',
    absorptionNote: 'Mostly unionized in gastric juice (pH 1.5), enabling passive stomach absorption, though most total absorption still occurs in the small intestine due to its huge surface area.',
    toxicityTip: 'In salicylate overdose, alkalinize urine with NaHCO₃ (pH ~8) to trap aspirin in its ionized anion form and speed renal excretion.'
  },
  {
    id: 'ibuprofen',
    name: 'Ibuprofen',
    subtitle: 'Propionic acid NSAID',
    smiles: 'CC(C)Cc1ccc(C(C)C(=O)O)cc1',
    category: 'NSAID / Analgesic',
    acidBaseClass: 'weak_acid',
    pKaAcid: 4.9,
    clinicalNote: 'Classic lipophilic weak acid (LogP ~3.5). Carboxylic acid group is essential for COX active-site binding.',
    absorptionNote: 'Nearly 100% unionized in the stomach (pH 1.5) and well-absorbed rapidly along the upper GI tract.'
  },
  {
    id: 'paracetamol',
    name: 'Paracetamol',
    subtitle: 'Acetaminophen',
    smiles: 'CC(=O)Nc1ccc(O)cc1',
    category: 'Analgesic / Antipyretic',
    acidBaseClass: 'weak_acid',
    pKaAcid: 9.4,
    clinicalNote: 'Contains a weakly acidic phenol (pKa 9.4) and an amide. Remains >99% unionized across the entire GI tract.',
    absorptionNote: 'Rapid, uniform passive absorption in the small intestine regardless of gastric pH.'
  },
  {
    id: 'amoxicillin',
    name: 'Amoxicillin',
    subtitle: 'Aminopenicillin (β-lactam)',
    smiles: 'CC1(C)SC2C(NC(=O)C(N)c3ccc(O)cc3)C(=O)N2C1C(=O)O',
    category: 'Antibiotic (β-Lactam)',
    acidBaseClass: 'amphoteric',
    pKaAcid: 2.4,
    pKaBase: 7.4,
    clinicalNote: 'Contains a strained β-lactam ring (pharmacophore), carboxylic acid (pKa 2.4), primary amine (pKa 7.4), and phenol (pKa 9.6).',
    absorptionNote: 'Exists predominantly as a zwitterion in the small intestine; high oral bioavailability relies heavily on active PepT1 peptide transporters.'
  },
  {
    id: 'ciprofloxacin',
    name: 'Ciprofloxacin',
    subtitle: 'Fluoroquinolone antibiotic',
    smiles: 'O=C(O)c1cn(C2CC2)c2cc(N3CCNCC3)c(F)cc2c1=O',
    category: 'Antibiotic (Fluoroquinolone)',
    acidBaseClass: 'amphoteric',
    pKaAcid: 6.1,
    pKaBase: 8.7,
    clinicalNote: 'Zwitterionic drug with both a carboxylic acid (pKa 6.1) and a piperazine secondary amine (pKa 8.7), plus a fluorine atom enhancing bacterial cell entry.',
    absorptionNote: 'Maximal zwitterionic/neutral fraction occurs near intestinal pH (6.8–7.4), optimizing GI absorption. Chelates Ca²⁺/Mg²⁺/Fe²⁺ if taken with dairy or antacids.'
  },
  {
    id: 'metformin',
    name: 'Metformin',
    subtitle: 'Biguanide antidiabetic',
    smiles: 'CN(C)C(=N)NC(=N)N',
    category: 'Antidiabetic (Biguanide)',
    acidBaseClass: 'weak_base',
    pKaBase: 12.4,
    clinicalNote: 'Extremely basic and hydrophilic (negative LogP). Completely protonated (+1) at every physiological pH.',
    absorptionNote: 'Too polar and ionized for passive diffusion; absorbed via saturable PMAT/OCT transporters in the small intestine (~50–60% bioavailability).'
  },
  {
    id: 'morphine',
    name: 'Morphine',
    subtitle: 'Opioid analgesic',
    smiles: 'CN1CCC23c4c5ccc(O)c4OC2C(O)C=CC3C1C5',
    category: 'Opioid Analgesic',
    acidBaseClass: 'weak_base',
    pKaBase: 8.2,
    clinicalNote: 'Tertiary amine (pKa 8.2) is protonated at physiological pH to interact with the μ-opioid receptor; two hydroxyls limit its lipophilicity compared to heroin.',
    absorptionNote: 'Mostly ionized in the stomach; absorbed in the small intestine (pH 6.8), though it undergoes extensive first-pass glucuronidation.'
  },
  {
    id: 'diazepam',
    name: 'Diazepam',
    subtitle: 'Benzodiazepine',
    smiles: 'CN1C(=O)CN=C(c2ccccc2)c2cc(Cl)ccc21',
    category: 'CNS / Benzodiazepine',
    acidBaseClass: 'weak_base',
    pKaBase: 3.4,
    clinicalNote: 'Very weak base (pKa 3.4) with high lipophilicity and low TPSA (~33 Å²), enabling rapid blood-brain barrier (BBB) penetration.',
    absorptionNote: 'Ionized in stomach acid (dissolves well), then becomes >99% unionized in the small intestine and blood for fast absorption and CNS entry.'
  },
  {
    id: 'caffeine',
    name: 'Caffeine',
    subtitle: 'Methylxanthine stimulant',
    smiles: 'Cn1cnc2c1c(=O)n(C)c(=O)n2C',
    category: 'CNS Stimulant',
    acidBaseClass: 'neutral',
    clinicalNote: 'Extremely weak base (pKa ~0.6), effectively unionized across all physiological pH values.',
    absorptionNote: 'Almost 100% oral bioavailability with rapid passive diffusion across GI membranes and the blood-brain barrier.'
  },
  {
    id: 'omeprazole',
    name: 'Omeprazole',
    subtitle: 'Proton pump inhibitor (PPI)',
    smiles: 'COc1ccc2nc(S(=O)Cc3ncc(C)c(OC)c3C)[nH]c2c1',
    category: 'GI / Proton Pump Inhibitor',
    acidBaseClass: 'weak_base',
    pKaBase: 4.0,
    clinicalNote: 'Prodrug weak base (pKa 4.0) designed for acid trapping inside gastric parietal cell secretory canaliculi (pH ~1.0).',
    absorptionNote: 'Given as enteric-coated capsules to bypass stomach acid, absorbed unionized in the small intestine, then ion-trapped & activated in parietal cells.'
  },
  {
    id: 'propranolol',
    name: 'Propranolol',
    subtitle: 'Non-selective β-blocker',
    smiles: 'CC(C)NCC(O)COc1cccc2ccccc12',
    category: 'Cardiovascular (β-Blocker)',
    acidBaseClass: 'weak_base',
    pKaBase: 9.5,
    clinicalNote: 'Lipophilic β-blocker (LogP ~2.6, low TPSA ~41 Å²). Easily crosses the BBB, which explains CNS side effects like vivid dreams.',
    absorptionNote: 'Well absorbed in the small intestine despite high ionization because of strong lipophilicity; subject to high first-pass metabolism.'
  },
  {
    id: 'atenolol',
    name: 'Atenolol',
    subtitle: 'β₁-selective blocker',
    smiles: 'CC(C)NCC(O)COc1ccc(CC(N)=O)cc1',
    category: 'Cardiovascular (β-Blocker)',
    acidBaseClass: 'weak_base',
    pKaBase: 9.6,
    clinicalNote: 'Hydrophilic contrast to propranolol! Adding an amide raises TPSA (~85 Å²) and drops LogP (~0.2), preventing BBB penetration.',
    absorptionNote: 'Incomplete oral absorption (~50%) due to high ionization + low lipophilicity; excreted largely unchanged by the kidneys.'
  },
  {
    id: 'lidocaine',
    name: 'Lidocaine',
    subtitle: 'Amide local anesthetic',
    smiles: 'CCN(CC)CC(=O)Nc1c(C)cccc1C',
    category: 'Local Anesthetic',
    acidBaseClass: 'weak_base',
    pKaBase: 7.9,
    clinicalNote: 'Classic pharmacy exam example: tertiary amine (pKa 7.9) must be unionized to cross the nerve membrane, then protonated inside to block Na⁺ channels.',
    absorptionNote: 'In infected/acidic tissue (pH ~6.0), much more lidocaine is ionized (~99%), dramatically reducing nerve penetration and anesthetic efficacy.'
  },
  {
    id: 'atorvastatin',
    name: 'Atorvastatin',
    subtitle: 'HMG-CoA reductase inhibitor',
    smiles: 'CC(C)c1c(C(=O)Nc2ccccc2)c(-c2ccccc2)c(-c2ccc(F)cc2)n1CCC(O)CC(O)CC(=O)O',
    category: 'Cardiovascular (Statin)',
    acidBaseClass: 'weak_acid',
    pKaAcid: 4.5,
    clinicalNote: 'Famous "beyond Rule of 5" blockbuster: MW > 500 Da and LogP > 5, yet still orally active via OATP hepatic uptake transporters.',
    absorptionNote: 'Low absolute bioavailability (~14%) due to presystemic GI clearance and CYP3A4 first-pass metabolism.'
  },
  {
    id: 'phenobarbital',
    name: 'Phenobarbital',
    subtitle: 'Barbiturate anticonvulsant',
    smiles: 'CCC1(c2ccccc2)C(=O)NC(=O)NC1=O',
    category: 'CNS / Anticonvulsant',
    acidBaseClass: 'weak_acid',
    pKaAcid: 7.4,
    clinicalNote: 'pKa = 7.4 sits right at blood pH (50% ionized / 50% unionized in plasma), making it super sensitive to small pH shifts.',
    absorptionNote: 'Well absorbed orally; raising urine pH from 5 to 8 flips ionization from <1% to ~80%.',
    toxicityTip: 'Textbook urinary alkalinization target: NaHCO₃ increases renal clearance of phenobarbital in overdose.'
  },
  {
    id: 'amphetamine',
    name: 'Amphetamine',
    subtitle: 'Phenethylamine CNS stimulant',
    smiles: 'CC(N)Cc1ccccc1',
    category: 'CNS Stimulant',
    acidBaseClass: 'weak_base',
    pKaBase: 9.9,
    clinicalNote: 'Small, lipophilic primary amine with very low TPSA (26 Å²), crossing the blood-brain barrier rapidly.',
    absorptionNote: 'Ionized in stomach acid; absorbed rapidly in the small intestine.',
    toxicityTip: 'Textbook urinary acidification target: acidic urine (pH ~5) traps amphetamine as a cation (>99.99% ionized) and speeds elimination.'
  },
  {
    id: 'warfarin',
    name: 'Warfarin',
    subtitle: 'Vitamin K antagonist',
    smiles: 'CC(=O)CC(c1ccccc1)c1c(O)c2ccccc2oc1=O',
    category: 'Anticoagulant',
    acidBaseClass: 'weak_acid',
    pKaAcid: 5.1,
    clinicalNote: 'Enolic hydroxyl acts as a weak acid (pKa 5.1). Highly plasma-protein bound (~99% to albumin).',
    absorptionNote: 'Virtually complete oral absorption (~95–100%) in the upper GI tract.'
  },
  {
    id: 'sulfamethoxazole',
    name: 'Sulfamethoxazole',
    subtitle: 'Sulfonamide antibiotic',
    smiles: 'Cc1cc(NS(=O)(=O)c2ccc(N)cc2)no1',
    category: 'Antibiotic (Sulfonamide)',
    acidBaseClass: 'weak_acid',
    pKaAcid: 5.7,
    clinicalNote: 'Contains an acidic sulfonamide NH (pKa 5.7) and a para-amino group mimicking PABA to inhibit bacterial folate synthesis.',
    absorptionNote: 'Well absorbed orally; keeping urine alkaline improves solubility and prevents sulfonamide crystalluria.'
  }
];
