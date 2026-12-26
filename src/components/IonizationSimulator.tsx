import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  calculateIonization,
  getAbsorptionSummary,
  getCompartmentSnapshots,
  PHYSIOLOGICAL_COMPARTMENTS,
} from '../lib/pharmacology';
import type { AcidBaseClass, AnalyzedMolecule } from '../types/chemistry';

interface IonizationSimulatorProps {
  molecule: AnalyzedMolecule;
}

const ACID_BASE_OPTIONS: Array<{ value: AcidBaseClass; label: string }> = [
  { value: 'weak_acid', label: 'Weak acid (HA)' },
  { value: 'weak_base', label: 'Weak base (B)' },
  { value: 'amphoteric', label: 'Amphoteric / zwitterion' },
  { value: 'neutral', label: 'Neutral' },
];

export function IonizationSimulator({ molecule }: IonizationSimulatorProps) {
  const [pH, setPH] = useState<number>(7.4);
  const [acidBaseClass, setAcidBaseClass] = useState<AcidBaseClass>(
    molecule.pKaProfile.acidBaseClass
  );
  const [pKaAcid, setPKaAcid] = useState<number>(molecule.pKaProfile.pKaAcid ?? 4.5);
  const [pKaBase, setPKaBase] = useState<number>(molecule.pKaProfile.pKaBase ?? 8.5);
  const [isCustomized, setIsCustomized] = useState(false);

  const [lastMolKey, setLastMolKey] = useState(
    `${molecule.name}:${molecule.descriptors.canonicalSmiles}`
  );
  const currentMolKey = `${molecule.name}:${molecule.descriptors.canonicalSmiles}`;
  if (currentMolKey !== lastMolKey) {
    setLastMolKey(currentMolKey);
    setAcidBaseClass(molecule.pKaProfile.acidBaseClass);
    setPKaAcid(molecule.pKaProfile.pKaAcid ?? 4.5);
    setPKaBase(molecule.pKaProfile.pKaBase ?? 8.5);
    setIsCustomized(false);
  }

  const effectivePKaAcid =
    acidBaseClass === 'weak_acid' || acidBaseClass === 'amphoteric' ? pKaAcid : null;
  const effectivePKaBase =
    acidBaseClass === 'weak_base' || acidBaseClass === 'amphoteric' ? pKaBase : null;

  const currentIonization = useMemo(
    () =>
      calculateIonization(
        pH,
        acidBaseClass,
        effectivePKaAcid,
        effectivePKaBase,
        molecule.descriptors.logP,
        molecule.descriptors.tpsa
      ),
    [
      pH,
      acidBaseClass,
      effectivePKaAcid,
      effectivePKaBase,
      molecule.descriptors.logP,
      molecule.descriptors.tpsa,
    ]
  );

  const compartments = useMemo(
    () =>
      getCompartmentSnapshots(
        acidBaseClass,
        effectivePKaAcid,
        effectivePKaBase,
        molecule.descriptors.logP,
        molecule.descriptors.tpsa
      ),
    [
      acidBaseClass,
      effectivePKaAcid,
      effectivePKaBase,
      molecule.descriptors.logP,
      molecule.descriptors.tpsa,
    ]
  );

  const absorptionSummary = useMemo(
    () =>
      getAbsorptionSummary(
        acidBaseClass,
        effectivePKaAcid,
        effectivePKaBase,
        molecule.descriptors.logP,
        molecule.descriptors.tpsa
      ),
    [
      acidBaseClass,
      effectivePKaAcid,
      effectivePKaBase,
      molecule.descriptors.logP,
      molecule.descriptors.tpsa,
    ]
  );

  const curveData = useMemo(() => {
    const width = 680;
    const height = 220;
    const padL = 44;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const minPH = 1;
    const maxPH = 13;
    const xForPH = (val: number) => padL + ((val - minPH) / (maxPH - minPH)) * plotW;
    const yForPct = (pct: number) => padT + ((100 - pct) / 100) * plotH;

    const unionizedPoints: string[] = [];
    const ionizedPoints: string[] = [];

    for (let step = 0; step <= 120; step++) {
      const samplePH = minPH + (step / 120) * (maxPH - minPH);
      const res = calculateIonization(
        samplePH,
        acidBaseClass,
        effectivePKaAcid,
        effectivePKaBase,
        molecule.descriptors.logP,
        molecule.descriptors.tpsa
      );
      const x = xForPH(samplePH).toFixed(1);
      unionizedPoints.push(
        `${step === 0 ? 'M' : 'L'} ${x} ${yForPct(res.percentUnionized).toFixed(1)}`
      );
      ionizedPoints.push(
        `${step === 0 ? 'M' : 'L'} ${x} ${yForPct(res.percentIonized).toFixed(1)}`
      );
    }

    return {
      width,
      height,
      padL,
      padR,
      padT,
      padB,
      xForPH,
      yForPct,
      unionizedPath: unionizedPoints.join(' '),
      ionizedPath: ionizedPoints.join(' '),
    };
  }, [
    acidBaseClass,
    effectivePKaAcid,
    effectivePKaBase,
    molecule.descriptors.logP,
    molecule.descriptors.tpsa,
  ]);

  const handleResetPKa = () => {
    setAcidBaseClass(molecule.pKaProfile.acidBaseClass);
    setPKaAcid(molecule.pKaProfile.pKaAcid ?? 4.5);
    setPKaBase(molecule.pKaProfile.pKaBase ?? 8.5);
    setIsCustomized(false);
  };

  return (
    <section className="border-t pt-10" style={{ borderColor: 'var(--line-strong)' }}>
      {/* Header */}
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <h2 className="font-editorial text-3xl sm:text-4xl" style={{ color: 'var(--ink)' }}>
            pH ionization &amp; GI absorption simulator
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--ink-2)' }}>
            Henderson–Hasselbalch speciation across stomach, intestine, blood, and urine.
          </p>
        </div>

        {isCustomized && (
          <button
            type="button"
            onClick={handleResetPKa}
            className="pf-btn-secondary text-xs no-print"
            style={{ padding: '0.4rem 0.75rem' }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset pKa
          </button>
        )}
      </div>

      {/* Model & pKa Controls Bar */}
      <div
        className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y py-4"
        style={{ borderColor: 'var(--line)' }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium" style={{ color: 'var(--ink-3)' }}>
            Ionization class:
          </span>
          {ACID_BASE_OPTIONS.map((opt) => {
            const active = acidBaseClass === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setAcidBaseClass(opt.value);
                  setIsCustomized(true);
                }}
                className="cursor-pointer rounded-md border px-3 py-1 text-xs font-medium"
                style={{
                  backgroundColor: active ? 'var(--ink)' : 'var(--surface)',
                  color: active ? 'var(--surface)' : 'var(--ink-2)',
                  borderColor: active ? 'var(--ink)' : 'var(--line-strong)',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {(acidBaseClass === 'weak_acid' || acidBaseClass === 'amphoteric') && (
            <label className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--ink-2)' }}>
              <span>pKa (acid)</span>
              <input
                type="number"
                step="0.1"
                min="0"
                max="14"
                value={pKaAcid}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (!Number.isNaN(v)) {
                    setPKaAcid(Math.max(0, Math.min(14, v)));
                    setIsCustomized(true);
                  }
                }}
                className="w-18 rounded-md border px-2 py-1 font-mono text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--line-strong)',
                  color: 'var(--ink)',
                }}
              />
            </label>
          )}

          {(acidBaseClass === 'weak_base' || acidBaseClass === 'amphoteric') && (
            <label className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--ink-2)' }}>
              <span>pKa (base)</span>
              <input
                type="number"
                step="0.1"
                min="0"
                max="14"
                value={pKaBase}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (!Number.isNaN(v)) {
                    setPKaBase(Math.max(0, Math.min(14, v)));
                    setIsCustomized(true);
                  }
                }}
                className="w-18 rounded-md border px-2 py-1 font-mono text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--line-strong)',
                  color: 'var(--ink)',
                }}
              />
            </label>
          )}
        </div>
      </div>

      <p className="mt-2.5 text-xs" style={{ color: 'var(--ink-3)' }}>
        {isCustomized ? 'Using custom pKa settings.' : molecule.pKaProfile.rationale}
      </p>

      {/* Main Instrument Panel: Slider + Readouts + Speciation Curve */}
      <div
        className="mt-5 border p-5 sm:p-6"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--line)',
          borderRadius: 'var(--radius-md)',
        }}
      >
        {/* pH Slider & Presets */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <span className="text-sm font-medium" style={{ color: 'var(--ink-2)' }}>
              Environment pH
            </span>
            <span
              className="font-mono text-2xl font-semibold"
              style={{ color: 'var(--ink)' }}
            >
              {pH.toFixed(1)}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 no-print">
            {PHYSIOLOGICAL_COMPARTMENTS.map((comp) => {
              const isActive = Math.abs(pH - comp.pH) < 0.05;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => setPH(comp.pH)}
                  className="cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: isActive ? 'var(--brand)' : 'var(--bg)',
                    color: isActive ? 'var(--surface)' : 'var(--ink-2)',
                    borderColor: isActive ? 'var(--brand)' : 'var(--line-strong)',
                  }}
                >
                  {comp.shortName} ({comp.pH})
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4">
          <input
            type="range"
            min="1.0"
            max="10.0"
            step="0.1"
            value={pH}
            onChange={(e) => setPH(parseFloat(e.target.value))}
            className="ph-slider w-full cursor-pointer"
            aria-label="Select physiological pH"
          />
          <div
            className="mt-1.5 flex justify-between font-mono text-[11px]"
            style={{ color: 'var(--ink-3)' }}
          >
            <span>1.0 Stomach</span>
            <span>5.5 Duodenum</span>
            <span>6.8 Intestine</span>
            <span>7.4 Blood</span>
            <span>10.0 Alkaline</span>
          </div>
        </div>

        {/* Live 3-Column Metric Strip */}
        <div
          className="mt-6 grid grid-cols-1 gap-6 border-y py-5 sm:grid-cols-3"
          style={{ borderColor: 'var(--line)' }}
        >
          <div>
            <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
              {acidBaseClass === 'amphoteric'
                ? 'Net-neutral (zwitterion)'
                : 'Unionized (membrane-permeable)'}
            </div>
            <div
              className="mt-1 font-mono text-3xl font-semibold"
              style={{ color: 'var(--brand)' }}
            >
              {currentIonization.percentUnionized.toFixed(1)}%
            </div>
          </div>

          <div>
            <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
              {acidBaseClass === 'amphoteric' ? 'Net-charged (+ / −)' : 'Ionized (water-soluble)'}
            </div>
            <div
              className="mt-1 font-mono text-3xl font-semibold"
              style={{ color: 'var(--base)' }}
            >
              {currentIonization.percentIonized.toFixed(1)}%
            </div>
          </div>

          <div>
            <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
              Dominant species &amp; passive diffusion
            </div>
            <div className="mt-1 text-base font-semibold" style={{ color: 'var(--ink)' }}>
              {currentIonization.dominantForm}
            </div>
            <div className="mt-0.5 font-mono text-xs" style={{ color: 'var(--ink-2)' }}>
              Net charge {currentIonization.netCharge >= 0 ? '+' : ''}
              {currentIonization.netCharge.toFixed(2)} — {currentIonization.membranePermeability}{' '}
              diffusion
            </div>
          </div>
        </div>

        {/* Speciation Curve SVG */}
        <div className="mt-6">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium" style={{ color: 'var(--ink-2)' }}>
              Speciation curve (pH 1 to 13)
            </span>
            <div className="flex items-center gap-5">
              <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--brand)' }}>
                <span className="inline-block h-0.5 w-4" style={{ backgroundColor: 'var(--brand)' }} />
                {acidBaseClass === 'amphoteric' ? 'Zwitterion (net 0)' : 'Unionized'}
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: 'var(--base)' }}>
                <span className="inline-block h-0.5 w-4" style={{ backgroundColor: 'var(--base)' }} />
                {acidBaseClass === 'amphoteric' ? 'Net-charged' : 'Ionized'}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <svg
              viewBox={`0 0 ${curveData.width} ${curveData.height}`}
              className="h-auto w-full min-w-[480px]"
              role="img"
              aria-label="Henderson-Hasselbalch ionization speciation curve"
            >
              {[0, 25, 50, 75, 100].map((pct) => {
                const y = curveData.yForPct(pct);
                return (
                  <g key={pct}>
                    <line
                      x1={curveData.padL}
                      y1={y}
                      x2={curveData.width - curveData.padR}
                      y2={y}
                      stroke={pct === 50 ? '#C2B9A5' : '#ECE7DC'}
                      strokeDasharray={pct === 50 ? '4 4' : undefined}
                      strokeWidth="1"
                    />
                    <text
                      x={curveData.padL - 8}
                      y={y + 3.5}
                      textAnchor="end"
                      fill="#6C7771"
                      className="font-mono text-[10px]"
                    >
                      {pct}%
                    </text>
                  </g>
                );
              })}

              {[
                { label: 'Stomach', val: 1.5, color: '#B83B2A', anchor: 'start' as const, dx: 4 },
                { label: 'Intestine', val: 6.8, color: '#0B5D4B', anchor: 'end' as const, dx: -5 },
                { label: 'Blood', val: 7.4, color: '#1D4E89', anchor: 'start' as const, dx: 5 },
              ].map((m) => {
                const x = curveData.xForPH(m.val);
                return (
                  <g key={m.label}>
                    <line
                      x1={x}
                      y1={curveData.padT}
                      x2={x}
                      y2={curveData.height - curveData.padB}
                      stroke={m.color}
                      strokeOpacity="0.4"
                      strokeDasharray="3 3"
                      strokeWidth="1.2"
                    />
                    <text
                      x={x + m.dx}
                      y={curveData.padT - 6}
                      textAnchor={m.anchor}
                      fill={m.color}
                      className="text-[10px] font-medium"
                    >
                      {m.label}
                    </text>
                  </g>
                );
              })}

              <path
                d={curveData.ionizedPath}
                fill="none"
                stroke="#1D4E89"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d={curveData.unionizedPath}
                fill="none"
                stroke="#0B5D4B"
                strokeWidth="2.5"
                strokeLinecap="round"
              />

              <line
                x1={curveData.xForPH(pH)}
                y1={curveData.padT}
                x2={curveData.xForPH(pH)}
                y2={curveData.height - curveData.padB}
                stroke="#111916"
                strokeWidth="1.5"
              />
              <circle
                cx={curveData.xForPH(pH)}
                cy={curveData.yForPct(currentIonization.percentUnionized)}
                r="4.5"
                fill="#0B5D4B"
                stroke="#FCFBF8"
                strokeWidth="2"
              />
              <circle
                cx={curveData.xForPH(pH)}
                cy={curveData.yForPct(currentIonization.percentIonized)}
                r="4"
                fill="#1D4E89"
                stroke="#FCFBF8"
                strokeWidth="2"
              />

              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((tick) => (
                <text
                  key={tick}
                  x={curveData.xForPH(tick)}
                  y={curveData.height - 12}
                  textAnchor="middle"
                  fill="#6C7771"
                  className="font-mono text-[10px]"
                >
                  {tick}
                </text>
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* Step-by-Step Math Console + Clinical Verdict */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div
          className="p-5 lg:col-span-6"
          style={{
            backgroundColor: 'var(--dark-bg)',
            color: 'var(--dark-ink)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div className="text-xs font-medium" style={{ color: '#6FD4B9' }}>
            Step-by-step Henderson–Hasselbalch derivation (pH {pH.toFixed(1)})
          </div>
          <ol className="mt-3 space-y-2 font-mono text-xs leading-relaxed">
            {currentIonization.mathSteps.map((step, idx) => (
              <li key={idx} className="flex gap-2.5">
                <span style={{ color: 'var(--dark-muted)' }}>{idx + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col justify-between gap-4 py-1 lg:col-span-6">
          <div className="space-y-3 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
            <div>
              <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                Primary absorption site:{' '}
              </span>
              {absorptionSummary.primarySite}
            </div>
            <div>
              <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                Biopharmaceutics principle:{' '}
              </span>
              {absorptionSummary.clinicalRule}
            </div>
            {molecule.absorptionNote && (
              <div>
                <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                  Drug-specific behavior:{' '}
                </span>
                {molecule.absorptionNote}
              </div>
            )}
          </div>

          <div
            className="border-l-2 py-1 pl-3.5 text-xs leading-relaxed"
            style={{ borderColor: 'var(--acid)', color: 'var(--ink-2)' }}
          >
            <span className="font-semibold" style={{ color: 'var(--acid)' }}>
              Urinary pH &amp; ion trapping:{' '}
            </span>
            {molecule.toxicityTip || absorptionSummary.ionTrappingNote}
          </div>
        </div>
      </div>

      {/* Physiological Compartment Comparison Ledger */}
      <div className="mt-8 overflow-x-auto border-t" style={{ borderColor: 'var(--line)' }}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr
              className="border-b text-xs font-medium"
              style={{ borderColor: 'var(--line)', color: 'var(--ink-3)' }}
            >
              <th className="py-3 pr-4 font-medium">Compartment</th>
              <th className="px-3 py-3 font-medium">pH</th>
              <th className="px-3 py-3 font-medium">Unionized</th>
              <th className="px-3 py-3 font-medium">Ionized</th>
              <th className="px-3 py-3 font-medium">Dominant form</th>
              <th className="py-3 pl-3 font-medium">Passive diffusion</th>
            </tr>
          </thead>
          <tbody>
            {compartments.map((c) => {
              const selected = Math.abs(pH - c.pH) < 0.05;
              return (
                <tr
                  key={c.id}
                  onClick={() => setPH(c.pH)}
                  className="cursor-pointer border-b"
                  style={{
                    borderColor: 'var(--line)',
                    backgroundColor: selected ? 'var(--brand-soft)' : 'transparent',
                  }}
                >
                  <td className="py-3 pr-4 font-medium" style={{ color: 'var(--ink)' }}>
                    {c.name}
                  </td>
                  <td className="px-3 py-3 font-mono text-xs" style={{ color: 'var(--ink-2)' }}>
                    {c.pH.toFixed(1)}
                  </td>
                  <td
                    className="px-3 py-3 font-mono text-xs font-semibold"
                    style={{ color: 'var(--brand)' }}
                  >
                    {c.ionization.percentUnionized.toFixed(1)}%
                  </td>
                  <td className="px-3 py-3 font-mono text-xs" style={{ color: 'var(--base)' }}>
                    {c.ionization.percentIonized.toFixed(1)}%
                  </td>
                  <td className="px-3 py-3 text-xs" style={{ color: 'var(--ink-2)' }}>
                    {c.ionization.dominantForm}
                  </td>
                  <td
                    className="py-3 pl-3 font-mono text-xs font-medium"
                    style={{
                      color:
                        c.ionization.membranePermeability === 'High'
                          ? 'var(--brand)'
                          : c.ionization.membranePermeability === 'Moderate'
                            ? 'var(--ink-2)'
                            : 'var(--acid)',
                    }}
                  >
                    {c.ionization.membranePermeability}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
