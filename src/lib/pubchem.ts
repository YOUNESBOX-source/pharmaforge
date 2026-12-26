import type { PubChemInfo } from '../types/chemistry';

const PUBCHEM_BASE = 'https://pubchem.ncbi.nlm.nih.gov/rest/pug';

interface PubChemPropertyResponse {
  PropertyTable?: {
    Properties?: Array<{
      CID: number;
      MolecularFormula?: string;
      CanonicalSMILES?: string;
      ConnectivitySMILES?: string;
      IsomericSMILES?: string;
      SMILES?: string;
      IUPACName?: string;
      Title?: string;
      XLogP?: number;
    }>;
  };
}

interface PubChemSynonymsResponse {
  InformationList?: {
    Information?: Array<{
      CID: number;
      Synonym?: string[];
    }>;
  };
}

export async function fetchDrugFromPubChem(query: string): Promise<PubChemInfo> {
  const cleaned = query.trim();
  if (!cleaned) {
    throw new Error('Please enter a drug name to search.');
  }

  const encoded = encodeURIComponent(cleaned);
  const propsUrl = `${PUBCHEM_BASE}/compound/name/${encoded}/property/Title,IUPACName,MolecularFormula,CanonicalSMILES,ConnectivitySMILES,IsomericSMILES,XLogP/JSON`;

  const response = await fetch(propsUrl);
  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`No compound named "${cleaned}" was found in PubChem. Try a generic INN name (e.g. "Ibuprofen", "Amoxicillin") or paste a SMILES string.`);
    }
    throw new Error(`PubChem lookup failed (HTTP ${response.status}). Check your internet connection or use offline SMILES mode.`);
  }

  const data = (await response.json()) as PubChemPropertyResponse;
  const prop = data.PropertyTable?.Properties?.[0];
  const smiles =
    prop?.CanonicalSMILES ||
    prop?.IsomericSMILES ||
    prop?.ConnectivitySMILES ||
    prop?.SMILES;

  if (!prop || !smiles) {
    throw new Error(`PubChem returned a record for "${cleaned}", but no SMILES structure was available.`);
  }

  let synonyms: string[] = [];
  try {
    const synRes = await fetch(`${PUBCHEM_BASE}/compound/cid/${prop.CID}/synonyms/JSON`);
    if (synRes.ok) {
      const synData = (await synRes.json()) as PubChemSynonymsResponse;
      synonyms = (synData.InformationList?.Information?.[0]?.Synonym ?? []).slice(0, 6);
    }
  } catch {
    // Synonyms are optional
  }

  return {
    cid: prop.CID,
    title: prop.Title || cleaned,
    iupacName: prop.IUPACName,
    formula: prop.MolecularFormula,
    smiles,
    xlogp: prop.XLogP,
    synonyms,
  };
}
