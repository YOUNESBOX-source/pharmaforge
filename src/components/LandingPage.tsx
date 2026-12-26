import { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CURATED_DRUGS } from '../data/curatedDrugs';
import { calculateIonization } from '../lib/pharmacology';
import { analyzeStructureWithRDKit, renderMoleculeSvg } from '../lib/rdkit';
import type { CuratedDrug } from '../types/chemistry';
import { PharmForgeLogo } from './PharmForgeLogo';

interface LandingPageProps {
  onOpenWorkbench: (drugId?: string) => void;
}

const FEATURED_DRUG_IDS = [
  'aspirin',
  'amoxicillin',
  'metformin',
  'lidocaine',
  'propranolol',
  'atenolol',
  'diazepam',
  'omeprazole',
  'ciprofloxacin',
  'phenobarbital',
  'amphetamine',
  'atorvastatin',
];

export function LandingPage({ onOpenWorkbench }: LandingPageProps) {
  const aspirin = CURATED_DRUGS[0];
  const [heroPH, setHeroPH] = useState<number>(1.5);
  const [highlightAcid, setHighlightAcid] = useState<boolean>(true);
  const [heroSvg, setHeroSvg] = useState<string>('');
  const [acidAtoms, setAcidAtoms] = useState<number[]>([]);
  const [acidBonds, setAcidBonds] = useState<number[]>([]);

  // Load real RDKit.js Aspirin structure + Carboxylic Acid atoms for the live hero instrument
  useEffect(() => {
    let cancelled = false;
    analyzeStructureWithRDKit(aspirin.smiles)
      .then(({ functionalGroups }) => {
        if (cancelled) return;
        const cooh = functionalGroups.find((g) => g.def.id === 'carboxylic_acid');
        setAcidAtoms(cooh?.atoms ?? []);
        setAcidBonds(cooh?.bonds ?? []);
      })
      .catch(() => {
        // Fallback handled gracefully
      });
    return () => {
      cancelled = true;
    };
  }, [aspirin.smiles]);

  useEffect(() => {
    let cancelled = false;
    renderMoleculeSvg(aspirin.smiles, {
      width: 480,
      height: 250,
      highlightAtoms: highlightAcid ? acidAtoms : [],
      highlightBonds: highlightAcid ? acidBonds : [],
      highlightColor: '#B83B2A',
    })
      .then((svg) => {
        if (!cancelled) setHeroSvg(svg);
      })
      .catch(() => {
        // Ignore
      });
    return () => {
      cancelled = true;
    };
  }, [aspirin.smiles, highlightAcid, acidAtoms, acidBonds]);

  const heroIonization = useMemo(
    () => calculateIonization(heroPH, 'weak_acid', 3.5, null, 1.31, 63.6),
    [heroPH]
  );

  const featuredDrugs = useMemo(
    () =>
      FEATURED_DRUG_IDS.map((id) => CURATED_DRUGS.find((d) => d.id === id)).filter(
        (d): d is CuratedDrug => Boolean(d)
      ),
    []
  );

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}>
      {/* Top Navigation */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{
          backgroundColor: 'rgba(245, 242, 235, 0.9)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a
            href="#/"
            className="flex items-center gap-3 text-left"
            aria-label="PharmForge home"
          >
            <PharmForgeLogo className="h-8 w-8 shrink-0" />
            <span
              className="text-lg font-semibold tracking-tight"
              style={{ color: 'var(--ink)' }}
            >
              PharmForge
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-sm md:flex" style={{ color: 'var(--ink-2)' }}>
            <a href="#instruments" className="hover:opacity-70">
              Instruments
            </a>
            <a href="#monographs" className="hover:opacity-70">
              Exam library
            </a>
            <button
              type="button"
              onClick={() => onOpenWorkbench()}
              className="hover:opacity-70 cursor-pointer"
            >
              Workbench
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onOpenWorkbench()}
            className="pf-btn-primary text-sm"
            style={{ padding: '0.55rem 1rem' }}
          >
            Open workbench
          </button>
        </div>
      </header>

      <main>
        {/* Screen 1: Editorial Hero + Live RDKit Instrument */}
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-14 md:pb-28 md:pt-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
            {/* Left Copy Column */}
            <div className="lg:col-span-6">
              <h1
                className="pf-enter font-editorial text-5xl leading-[1.03] sm:text-6xl lg:text-[4.15rem]"
                style={{ color: 'var(--ink)' }}
              >
                See how any drug ionizes and absorbs before the exam.
              </h1>

              <p
                className="pf-enter-delay-1 mt-6 max-w-xl text-base leading-relaxed sm:text-lg"
                style={{ color: 'var(--ink-2)' }}
              >
                Enter a drug name, SMILES string, or .mol file to inspect its 2D structure,
                highlight functional groups, check Lipinski’s Rule of 5, and simulate pH
                speciation across the GI tract.
              </p>

              <div className="pf-enter-delay-2 mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onOpenWorkbench()}
                  className="pf-btn-primary"
                >
                  Open the workbench
                </button>
                <button
                  type="button"
                  onClick={() => onOpenWorkbench('aspirin')}
                  className="pf-btn-secondary"
                >
                  Inspect Aspirin
                </button>
              </div>

              <div
                className="mt-10 grid grid-cols-3 gap-6 border-t pt-6 text-sm"
                style={{ borderColor: 'var(--line)' }}
              >
                <div>
                  <div className="font-mono text-lg font-medium" style={{ color: 'var(--ink)' }}>
                    RDKit WASM
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-3)' }}>
                    Runs in your browser
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-medium" style={{ color: 'var(--ink)' }}>
                    16 SMARTS
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-3)' }}>
                    Pharmacophore groups
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-medium" style={{ color: 'var(--ink)' }}>
                    pH 1.0–13.0
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-3)' }}>
                    Live speciation math
                  </div>
                </div>
              </div>
            </div>

            {/* Right Live Product Specimen (Real RDKit SVG + Real Henderson-Hasselbalch State) */}
            <div className="pf-enter-delay-1 lg:col-span-6">
              <div
                className="overflow-hidden border"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--line-strong)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                {/* Specimen Header */}
                <div
                  className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3.5"
                  style={{ borderColor: 'var(--line)' }}
                >
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-editorial text-2xl" style={{ color: 'var(--ink)' }}>
                      Aspirin
                    </span>
                    <span className="font-mono text-xs" style={{ color: 'var(--ink-3)' }}>
                      C₉H₈O₄
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setHighlightAcid((v) => !v)}
                    className="cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium"
                    style={{
                      borderColor: highlightAcid ? 'var(--acid)' : 'var(--line-strong)',
                      backgroundColor: highlightAcid ? 'var(--acid-soft)' : 'transparent',
                      color: highlightAcid ? 'var(--acid)' : 'var(--ink-2)',
                    }}
                  >
                    {highlightAcid ? 'Carboxylic acid highlighted' : 'Highlight –COOH'}
                  </button>
                </div>

                {/* Live RDKit SVG Canvas */}
                <div className="flex min-h-[245px] items-center justify-center px-4 py-4">
                  {heroSvg ? (
                    <div
                      className="rdkit-svg-container w-full max-w-[440px]"
                      dangerouslySetInnerHTML={{ __html: heroSvg }}
                    />
                  ) : (
                    <div className="font-mono text-xs" style={{ color: 'var(--ink-3)' }}>
                      Loading RDKit chemistry engine…
                    </div>
                  )}
                </div>

                {/* Interactive Compartment Switcher inside the live specimen */}
                <div
                  className="border-t px-5 py-4"
                  style={{
                    borderColor: 'var(--line)',
                    backgroundColor: 'var(--bg)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium" style={{ color: 'var(--ink-2)' }}>
                      Test physiological compartment (weak acid, pKa 3.5)
                    </span>
                    <div className="flex gap-1.5">
                      {[
                        { label: 'Stomach 1.5', val: 1.5 },
                        { label: 'Intestine 6.8', val: 6.8 },
                        { label: 'Blood 7.4', val: 7.4 },
                      ].map((item) => {
                        const active = heroPH === item.val;
                        return (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => setHeroPH(item.val)}
                            className="cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-medium"
                            style={{
                              backgroundColor: active ? 'var(--ink)' : 'var(--surface)',
                              color: active ? 'var(--surface)' : 'var(--ink-2)',
                              borderColor: active ? 'var(--ink)' : 'var(--line-strong)',
                            }}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
                        Unionized (membrane-permeable)
                      </div>
                      <div
                        className="mt-0.5 font-mono text-2xl font-semibold"
                        style={{ color: 'var(--brand)' }}
                      >
                        {heroIonization.percentUnionized.toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
                        Ionized anion (A⁻)
                      </div>
                      <div
                        className="mt-0.5 font-mono text-2xl font-semibold"
                        style={{ color: 'var(--base)' }}
                      >
                        {heroIonization.percentIonized.toFixed(1)}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Screen 2: Three Core Instruments (Editorial Architectural Grid) */}
        <section
          id="instruments"
          className="border-t py-20 md:py-28"
          style={{
            borderColor: 'var(--line)',
            backgroundColor: 'var(--surface)',
          }}
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="max-w-2xl">
              <h2
                className="font-editorial text-4xl leading-tight sm:text-5xl"
                style={{ color: 'var(--ink)' }}
              >
                Three instruments built for medicinal chemistry and biopharmaceutics.
              </h2>
            </div>

            <div
              className="mt-14 grid grid-cols-1 border-t md:grid-cols-3"
              style={{ borderColor: 'var(--line)' }}
            >
              <article
                className="border-b py-8 md:border-b-0 md:border-r md:pr-8"
                style={{ borderColor: 'var(--line)' }}
              >
                <div className="font-mono text-xs" style={{ color: 'var(--brand)' }}>
                  01
                </div>
                <h3
                  className="mt-3 font-editorial text-3xl"
                  style={{ color: 'var(--ink)' }}
                >
                  Functional group mapping
                </h3>
                <p
                  className="mt-3 text-sm leading-relaxed"
                  style={{ color: 'var(--ink-2)' }}
                >
                  Matches 16 SMARTS pharmacophores—carboxylic acids, β-lactams, sulfonamides,
                  amines, phenols, esters, and amides—and highlights their exact atoms directly on
                  the 2D structure.
                </p>
                <div
                  className="mt-6 flex flex-wrap gap-1.5 font-mono text-xs"
                  style={{ color: 'var(--ink-3)' }}
                >
                  <span className="border px-2 py-0.5" style={{ borderColor: 'var(--line)' }}>
                    –COOH
                  </span>
                  <span className="border px-2 py-0.5" style={{ borderColor: 'var(--line)' }}>
                    β-lactam
                  </span>
                  <span className="border px-2 py-0.5" style={{ borderColor: 'var(--line)' }}>
                    –SO₂NH–
                  </span>
                  <span className="border px-2 py-0.5" style={{ borderColor: 'var(--line)' }}>
                    –NR₂
                  </span>
                </div>
              </article>

              <article
                className="border-b py-8 md:border-b-0 md:border-r md:px-8"
                style={{ borderColor: 'var(--line)' }}
              >
                <div className="font-mono text-xs" style={{ color: 'var(--brand)' }}>
                  02
                </div>
                <h3
                  className="mt-3 font-editorial text-3xl"
                  style={{ color: 'var(--ink)' }}
                >
                  Lipinski &amp; Veber ledger
                </h3>
                <p
                  className="mt-3 text-sm leading-relaxed"
                  style={{ color: 'var(--ink-2)' }}
                >
                  Computes molecular weight, Crippen LogP, H-bond donors, H-bond acceptors, TPSA,
                  rotatable bonds, and fraction sp³ client-side to predict oral bioavailability and
                  blood-brain barrier entry.
                </p>
                <div
                  className="mt-6 space-y-1.5 font-mono text-xs"
                  style={{ color: 'var(--ink-3)' }}
                >
                  <div className="flex justify-between">
                    <span>MW ≤ 500 Da</span>
                    <span style={{ color: 'var(--brand)' }}>Lipinski</span>
                  </div>
                  <div className="flex justify-between">
                    <span>TPSA ≤ 140 Å² (BBB &lt; 90)</span>
                    <span style={{ color: 'var(--brand)' }}>Veber</span>
                  </div>
                </div>
              </article>

              <article className="py-8 md:pl-8">
                <div className="font-mono text-xs" style={{ color: 'var(--brand)' }}>
                  03
                </div>
                <h3
                  className="mt-3 font-editorial text-3xl"
                  style={{ color: 'var(--ink)' }}
                >
                  pH speciation &amp; trapping
                </h3>
                <p
                  className="mt-3 text-sm leading-relaxed"
                  style={{ color: 'var(--ink-2)' }}
                >
                  Plots the full Henderson–Hasselbalch curve for weak acids, weak bases, and
                  zwitterions from pH 1 to 13, complete with step-by-step algebra and urinary
                  alkalinization guidance.
                </p>
                <div
                  className="mt-6 border px-3 py-2 font-mono text-xs"
                  style={{
                    borderColor: 'var(--line)',
                    backgroundColor: 'var(--bg)',
                    color: 'var(--ink-2)',
                  }}
                >
                  pH = pKa + log₁₀([A⁻] / [HA])
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Screen 3: Dark Editorial Monograph Index (Click any drug to launch workbench) */}
        <section
          id="monographs"
          className="py-20 md:py-28"
          style={{
            backgroundColor: 'var(--dark-bg)',
            color: 'var(--dark-ink)',
          }}
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-xl">
                <h2 className="font-editorial text-4xl leading-tight sm:text-5xl">
                  Curated pharmacy exam monographs, ready offline.
                </h2>
                <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--dark-muted)' }}>
                  Select any reference drug to open its 2D structure, experimental pKa profile, and
                  absorption breakdown—or search any compound in PubChem inside the workbench.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenWorkbench()}
                className="pf-btn-primary self-start md:self-auto"
              >
                Open full library
              </button>
            </div>

            <div
              className="mt-12 grid grid-cols-1 border-t sm:grid-cols-2 lg:grid-cols-3"
              style={{ borderColor: 'var(--dark-line)' }}
            >
              {featuredDrugs.map((drug) => {
                const pKaText =
                  drug.acidBaseClass === 'weak_acid'
                    ? `Weak acid, pKa ${drug.pKaAcid}`
                    : drug.acidBaseClass === 'weak_base'
                      ? `Weak base, pKa ${drug.pKaBase}`
                      : drug.acidBaseClass === 'amphoteric'
                        ? `Zwitterion, pKa ${drug.pKaAcid} / ${drug.pKaBase}`
                        : 'Neutral across GI pH';

                return (
                  <button
                    key={drug.id}
                    type="button"
                    onClick={() => onOpenWorkbench(drug.id)}
                    className="group flex cursor-pointer flex-col justify-between border-b p-5 text-left sm:border-r"
                    style={{
                      borderColor: 'var(--dark-line)',
                    }}
                  >
                    <div className="flex w-full items-start justify-between gap-3">
                      <div>
                        <div className="font-editorial text-2xl transition group-hover:translate-x-0.5">
                          {drug.name}
                        </div>
                        <div className="mt-0.5 text-xs" style={{ color: 'var(--dark-muted)' }}>
                          {drug.category}
                        </div>
                      </div>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0 opacity-45 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                        style={{ color: 'var(--dark-ink)' }}
                      />
                    </div>
                    <div
                      className="mt-4 font-mono text-xs"
                      style={{ color: '#6FD4B9' }}
                    >
                      {pKaText}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Closing Action Band */}
        <section className="mx-auto max-w-6xl px-6 py-20 md:py-24">
          <div
            className="flex flex-col items-start justify-between gap-8 border-t pt-12 md:flex-row md:items-center"
            style={{ borderColor: 'var(--line-strong)' }}
          >
            <div className="max-w-xl">
              <h2
                className="font-editorial text-4xl leading-tight sm:text-5xl"
                style={{ color: 'var(--ink)' }}
              >
                Ready for medicinal chemistry lab or exam prep.
              </h2>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                No accounts, no backend latency. Paste a SMILES string, drop a .mol file, or look up
                any drug on PubChem and print a clean study sheet.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenWorkbench()}
              className="pf-btn-primary shrink-0"
            >
              Launch PharmForge workbench
            </button>
          </div>
        </section>
      </main>

      {/* Clean Masthead Footer */}
      <footer className="border-t py-10" style={{ borderColor: 'var(--line)' }}>
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 text-xs sm:flex-row sm:items-center" style={{ color: 'var(--ink-3)' }}>
          <div className="flex items-center gap-2.5">
            <PharmForgeLogo className="h-6 w-6" />
            <span className="font-medium" style={{ color: 'var(--ink)' }}>
              PharmForge
            </span>
          </div>
          <div>
            Client-side chemistry by RDKit.js WebAssembly and PubChem PUG-REST. For pharmacy
            education only.
          </div>
        </div>
      </footer>
    </div>
  );
}
