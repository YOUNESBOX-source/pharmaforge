import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Download, ExternalLink, Loader2, Printer } from 'lucide-react';
import { InputBar } from './components/InputBar';
import { IonizationSimulator } from './components/IonizationSimulator';
import { LandingPage } from './components/LandingPage';
import { LipinskiPanel } from './components/LipinskiPanel';
import { MoleculeViewer } from './components/MoleculeViewer';
import { PharmForgeLogo } from './components/PharmForgeLogo';
import { CURATED_DRUGS } from './data/curatedDrugs';
import { estimatePKaFromGroups, evaluateLipinski } from './lib/pharmacology';
import { fetchDrugFromPubChem } from './lib/pubchem';
import { analyzeStructureWithRDKit, formatFormulaSubscript, getRDKit } from './lib/rdkit';
import type { AnalyzedMolecule, CuratedDrug, PKaProfile } from './types/chemistry';

type RouteView = 'landing' | 'workbench';

function parseHashRoute(): { view: RouteView; drugId?: string } {
  const hash = window.location.hash || '#/';
  if (hash.startsWith('#/workbench')) {
    const queryIdx = hash.indexOf('?');
    if (queryIdx !== -1) {
      const params = new URLSearchParams(hash.slice(queryIdx + 1));
      return { view: 'workbench', drugId: params.get('drug') ?? undefined };
    }
    return { view: 'workbench' };
  }
  return { view: 'landing' };
}

export function App() {
  const initialRoute = parseHashRoute();
  const [view, setView] = useState<RouteView>(initialRoute.view);
  const [pendingDrugId, setPendingDrugId] = useState<string | undefined>(initialRoute.drugId);

  const [rdkitReady, setRdkitReady] = useState(false);
  const [rdkitError, setRdkitError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [molecule, setMolecule] = useState<AnalyzedMolecule | null>(null);

  const analyzeCuratedDrug = useCallback(async (drug: CuratedDrug) => {
    setIsLoading(true);
    setError(null);
    try {
      const { descriptors, functionalGroups } = await analyzeStructureWithRDKit(drug.smiles);
      const lipinski = evaluateLipinski(descriptors);
      const pKaProfile: PKaProfile = {
        acidBaseClass: drug.acidBaseClass,
        pKaAcid: drug.pKaAcid ?? null,
        pKaBase: drug.pKaBase ?? null,
        source: 'curated',
        rationale: `Experimental textbook pKa from PharmForge reference library (${drug.category}).`,
      };

      setMolecule({
        name: drug.name,
        subtitle: drug.subtitle,
        category: drug.category,
        source: 'curated',
        inputSmiles: drug.smiles,
        descriptors,
        lipinski,
        functionalGroups,
        pKaProfile,
        clinicalNote: drug.clinicalNote,
        absorptionNote: drug.absorptionNote,
        toxicityTip: drug.toxicityTip,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze molecule.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSearchPubChem = useCallback(async (query: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const pubchem = await fetchDrugFromPubChem(query);
      const { descriptors, functionalGroups } = await analyzeStructureWithRDKit(pubchem.smiles);
      const lipinski = evaluateLipinski(descriptors);
      const pKaProfile = estimatePKaFromGroups(functionalGroups);

      setMolecule({
        name: pubchem.title,
        subtitle: pubchem.iupacName,
        category: 'PubChem compound',
        source: 'pubchem',
        inputSmiles: pubchem.smiles,
        pubchem,
        descriptors,
        lipinski,
        functionalGroups,
        pKaProfile,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PubChem lookup failed.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleAnalyzeSmiles = useCallback(async (smiles: string, label?: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const { descriptors, functionalGroups } = await analyzeStructureWithRDKit(smiles);
      const lipinski = evaluateLipinski(descriptors);
      const pKaProfile = estimatePKaFromGroups(functionalGroups);

      setMolecule({
        name: label || 'Custom SMILES molecule',
        subtitle: `Formula ${descriptors.formula}`,
        category: 'Custom SMILES',
        source: 'smiles',
        inputSmiles: smiles,
        descriptors,
        lipinski,
        functionalGroups,
        pKaProfile,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid SMILES string.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleUploadMolFile = useCallback(async (content: string, filename: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const { descriptors, functionalGroups } = await analyzeStructureWithRDKit(content);
      const lipinski = evaluateLipinski(descriptors);
      const pKaProfile = estimatePKaFromGroups(functionalGroups);

      setMolecule({
        name: filename.replace(/\.(mol|sdf|txt)$/i, ''),
        subtitle: `Imported from ${filename}`,
        category: 'MOL / SDF import',
        source: 'molfile',
        inputSmiles: descriptors.canonicalSmiles,
        molblock: content,
        descriptors,
        lipinski,
        functionalGroups,
        pKaProfile,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not parse the uploaded .mol/.sdf file.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Listen to browser hash changes (Back/Forward buttons work naturally)
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setView(parsed.view);
      if (parsed.drugId) {
        setPendingDrugId(parsed.drugId);
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Boot RDKit WebAssembly once
  useEffect(() => {
    let cancelled = false;
    getRDKit()
      .then(() => {
        if (!cancelled) {
          setRdkitReady(true);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setRdkitError(
            err instanceof Error ? err.message : 'Failed to initialize RDKit WebAssembly engine.'
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Load requested or default drug once RDKit is ready and user is on Workbench
  useEffect(() => {
    if (!rdkitReady || view !== 'workbench') return;
    if (pendingDrugId) {
      const target = CURATED_DRUGS.find((d) => d.id === pendingDrugId) ?? CURATED_DRUGS[0];
      analyzeCuratedDrug(target);
      setPendingDrugId(undefined);
    } else if (!molecule) {
      analyzeCuratedDrug(CURATED_DRUGS[0]);
    }
  }, [rdkitReady, view, pendingDrugId, molecule, analyzeCuratedDrug]);

  const navigateToWorkbench = (drugId?: string) => {
    const targetHash = drugId ? `#/workbench?drug=${encodeURIComponent(drugId)}` : '#/workbench';
    window.location.hash = targetHash;
    setView('workbench');
    if (drugId) {
      setPendingDrugId(drugId);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const navigateToLanding = () => {
    window.location.hash = '#/';
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleExportJson = () => {
    if (!molecule) return;
    const payload = {
      generatedBy: 'PharmForge',
      timestamp: new Date().toISOString(),
      name: molecule.name,
      category: molecule.category,
      descriptors: molecule.descriptors,
      lipinski: {
        violations: molecule.lipinski.violations,
        lipinskiPass: molecule.lipinski.lipinskiPass,
        veberPass: molecule.lipinski.veberPass,
        bbbLikely: molecule.lipinski.bbbLikely,
      },
      pKaProfile: molecule.pKaProfile,
      functionalGroups: molecule.functionalGroups.map((g) => ({
        name: g.def.name,
        count: g.count,
        pKaHint: g.def.pKaHint,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${molecule.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-pharmforge.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (view === 'landing') {
    return <LandingPage onOpenWorkbench={navigateToWorkbench} />;
  }

  const formulaTokens = molecule
    ? formatFormulaSubscript(molecule.pubchem?.formula || molecule.descriptors.formula)
    : [];

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}>
      {/* Workbench Header */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md no-print"
        style={{
          backgroundColor: 'rgba(245, 242, 235, 0.92)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={navigateToLanding}
              className="cursor-pointer flex items-center gap-2.5 text-left"
              aria-label="Return to PharmForge landing page"
            >
              <PharmForgeLogo className="h-7 w-7 shrink-0" />
              <span className="text-base font-semibold tracking-tight" style={{ color: 'var(--ink)' }}>
                PharmForge
              </span>
            </button>

            <span className="hidden h-4 w-px sm:inline-block" style={{ backgroundColor: 'var(--line-strong)' }} />

            <button
              type="button"
              onClick={navigateToLanding}
              className="cursor-pointer hidden items-center gap-1 text-xs font-medium sm:inline-flex"
              style={{ color: 'var(--ink-3)' }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Overview
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            {molecule && (
              <>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="pf-btn-secondary text-xs"
                  style={{ padding: '0.45rem 0.8rem' }}
                >
                  <Download className="h-3.5 w-3.5" />
                  JSON
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="pf-btn-primary text-xs"
                  style={{ padding: '0.45rem 0.85rem' }}
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print study sheet
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Search & Input Strip */}
      <InputBar
        activeDrugName={molecule?.name ?? ''}
        isLoading={isLoading}
        onSearchPubChem={handleSearchPubChem}
        onAnalyzeSmiles={handleAnalyzeSmiles}
        onSelectCurated={analyzeCuratedDrug}
        onUploadMolFile={handleUploadMolFile}
      />

      {/* Main Analytical Workspace */}
      <main className="mx-auto max-w-6xl px-6 py-10">
        {(rdkitError || error) && (
          <div
            className="mb-8 flex items-start gap-3 border-l-2 p-4 text-sm"
            style={{
              backgroundColor: 'var(--acid-soft)',
              borderColor: 'var(--acid)',
              color: 'var(--ink)',
            }}
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--acid)' }} />
            <div>
              <div className="font-semibold">Unable to analyze compound</div>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--ink-2)' }}>
                {rdkitError || error}
              </p>
            </div>
          </div>
        )}

        {!molecule && !rdkitError && (
          <div className="flex min-h-[320px] flex-col items-center justify-center py-12 text-center">
            <Loader2 className="h-6 w-6 animate-spin" style={{ color: 'var(--brand)' }} />
            <p className="mt-3 text-sm font-medium" style={{ color: 'var(--ink)' }}>
              Initializing RDKit.js WebAssembly chemistry engine…
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--ink-3)' }}>
              All molecular calculations run locally in your browser.
            </p>
          </div>
        )}

        {molecule && (
          <div className="space-y-12">
            {/* Molecule Monograph Title Band */}
            <div
              className="flex flex-wrap items-end justify-between gap-4 border-b pb-6"
              style={{ borderColor: 'var(--line-strong)' }}
            >
              <div>
                <div className="flex flex-wrap items-baseline gap-4">
                  <h1
                    className="font-editorial text-5xl leading-none sm:text-6xl"
                    style={{ color: 'var(--ink)' }}
                  >
                    {molecule.name}
                  </h1>
                  <span
                    className="font-mono text-base font-medium"
                    style={{ color: 'var(--brand)' }}
                  >
                    {formulaTokens.map((t, i) =>
                      t.isSub ? <sub key={i}>{t.text}</sub> : <span key={i}>{t.text}</span>
                    )}
                  </span>
                </div>
                <div
                  className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm"
                  style={{ color: 'var(--ink-2)' }}
                >
                  {molecule.category && <span>{molecule.category}</span>}
                  {molecule.subtitle && (
                    <span className="truncate max-w-2xl" style={{ color: 'var(--ink-3)' }}>
                      {molecule.subtitle}
                    </span>
                  )}
                </div>
              </div>

              {molecule.pubchem && (
                <a
                  href={`https://pubchem.ncbi.nlm.nih.gov/compound/${molecule.pubchem.cid}`}
                  target="_blank"
                  rel="noreferrer"
                  className="pf-btn-secondary text-xs no-print"
                  style={{ padding: '0.45rem 0.8rem' }}
                >
                  PubChem CID {molecule.pubchem.cid}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            {/* Split Analytical Grid: 2D Structure (Left) + Lipinski Ledger (Right) */}
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <MoleculeViewer molecule={molecule} />
              </div>
              <div className="lg:col-span-6">
                <LipinskiPanel molecule={molecule} />
              </div>
            </div>

            {/* Full-Width pH Ionization & GI Absorption Simulator */}
            <IonizationSimulator molecule={molecule} />
          </div>
        )}
      </main>

      <footer className="mt-14 border-t py-8 no-print" style={{ borderColor: 'var(--line)' }}>
        <div
          className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-6 text-xs sm:flex-row sm:items-center"
          style={{ color: 'var(--ink-3)' }}
        >
          <div className="flex items-center gap-2">
            <PharmForgeLogo className="h-5 w-5" />
            <span className="font-medium" style={{ color: 'var(--ink)' }}>
              PharmForge
            </span>
          </div>
          <div>
            RDKit.js WebAssembly and PubChem PUG-REST. Educational medicinal chemistry tool.
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
