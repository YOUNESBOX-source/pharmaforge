import { useEffect, useState } from 'react';
import { Check, Copy, Download, Hash } from 'lucide-react';
import { renderMoleculeSvg } from '../lib/rdkit';
import type { AnalyzedMolecule, DetectedFunctionalGroup } from '../types/chemistry';

interface MoleculeViewerProps {
  molecule: AnalyzedMolecule;
}

export function MoleculeViewer({ molecule }: MoleculeViewerProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [showAtomIndices, setShowAtomIndices] = useState(false);
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [copiedSmiles, setCopiedSmiles] = useState(false);

  const activeGroup: DetectedFunctionalGroup | undefined = molecule.functionalGroups.find(
    (g) => g.def.id === selectedGroupId
  );

  useEffect(() => {
    setSelectedGroupId(null);
  }, [molecule.descriptors.canonicalSmiles]);

  useEffect(() => {
    let cancelled = false;
    const structureInput = molecule.molblock || molecule.descriptors.canonicalSmiles;

    renderMoleculeSvg(structureInput, {
      width: 560,
      height: 320,
      highlightAtoms: activeGroup?.atoms ?? [],
      highlightBonds: activeGroup?.bonds ?? [],
      highlightColor: activeGroup?.def.color ?? '#0B5D4B',
      showAtomIndices,
    }).then((svg) => {
      if (!cancelled) {
        setSvgMarkup(svg);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [molecule.molblock, molecule.descriptors.canonicalSmiles, activeGroup, showAtomIndices]);

  const handleCopySmiles = async () => {
    try {
      await navigator.clipboard.writeText(molecule.descriptors.canonicalSmiles);
      setCopiedSmiles(true);
      setTimeout(() => setCopiedSmiles(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${molecule.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-structure.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="flex h-full flex-col justify-between">
      <div>
        {/* Section Header */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
          style={{ borderColor: 'var(--line)' }}
        >
          <h2 className="font-editorial text-3xl" style={{ color: 'var(--ink)' }}>
            2D structure &amp; functional groups
          </h2>

          <div className="flex items-center gap-2 no-print">
            <button
              type="button"
              onClick={() => setShowAtomIndices((v) => !v)}
              className="cursor-pointer inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium"
              style={{
                borderColor: showAtomIndices ? 'var(--brand)' : 'var(--line-strong)',
                backgroundColor: showAtomIndices ? 'var(--brand-soft)' : 'transparent',
                color: showAtomIndices ? 'var(--brand)' : 'var(--ink-2)',
              }}
            >
              <Hash className="h-3.5 w-3.5" />
              Atom indices
            </button>

            <button
              type="button"
              onClick={handleCopySmiles}
              className="cursor-pointer inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium"
              style={{
                borderColor: 'var(--line-strong)',
                color: copiedSmiles ? 'var(--brand)' : 'var(--ink-2)',
              }}
            >
              {copiedSmiles ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedSmiles ? 'Copied SMILES' : 'Copy SMILES'}
            </button>

            <button
              type="button"
              onClick={handleDownloadSvg}
              className="cursor-pointer inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium"
              style={{ borderColor: 'var(--line-strong)', color: 'var(--ink-2)' }}
            >
              <Download className="h-3.5 w-3.5" />
              SVG
            </button>
          </div>
        </div>

        {/* Crisp Drafting Surface for 2D Structure */}
        <div
          className="relative mt-4 flex min-h-[290px] items-center justify-center border px-4 py-4"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--line)',
            borderRadius: 'var(--radius-md)',
          }}
        >
          {svgMarkup ? (
            <div
              className="rdkit-svg-container w-full max-w-[520px]"
              dangerouslySetInnerHTML={{ __html: svgMarkup }}
            />
          ) : (
            <div className="font-mono text-xs" style={{ color: 'var(--ink-3)' }}>
              Rendering 2D structure…
            </div>
          )}

          {activeGroup && (
            <div
              className="absolute right-3 top-3 flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-medium"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line-strong)',
                color: 'var(--ink)',
              }}
            >
              <span>{activeGroup.def.name}</span>
              <button
                type="button"
                onClick={() => setSelectedGroupId(null)}
                className="cursor-pointer pl-1"
                style={{ color: 'var(--ink-3)' }}
                aria-label="Clear highlight"
              >
                ×
              </button>
            </div>
          )}
        </div>

        {/* Structural Metrics Row */}
        <div
          className="mt-4 grid grid-cols-4 gap-4 border-y py-3"
          style={{ borderColor: 'var(--line)' }}
        >
          <div>
            <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
              Heavy atoms
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              {molecule.descriptors.heavyAtoms}
            </div>
          </div>
          <div>
            <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
              Rings / arom.
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              {molecule.descriptors.ringCount} / {molecule.descriptors.aromaticRings}
            </div>
          </div>
          <div>
            <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
              Fraction sp³
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              {(molecule.descriptors.fsp3 * 100).toFixed(0)}%
            </div>
          </div>
          <div>
            <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
              Exact mass
            </div>
            <div className="mt-0.5 font-mono text-sm font-semibold" style={{ color: 'var(--ink)' }}>
              {molecule.descriptors.exactMw.toFixed(2)}
            </div>
          </div>
        </div>

        {/* Functional Group Selectors */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium" style={{ color: 'var(--ink-2)' }}>
              Detected functional groups ({molecule.functionalGroups.length}) — click to highlight
            </span>
            {selectedGroupId && (
              <button
                type="button"
                onClick={() => setSelectedGroupId(null)}
                className="cursor-pointer font-medium underline"
                style={{ color: 'var(--brand)' }}
              >
                Clear highlight
              </button>
            )}
          </div>

          {molecule.functionalGroups.length === 0 ? (
            <p className="mt-2 text-xs" style={{ color: 'var(--ink-3)' }}>
              No standard pharmacophoric functional groups matched from the SMARTS library.
            </p>
          ) : (
            <div className="mt-2.5 flex flex-wrap gap-2">
              {molecule.functionalGroups.map((group) => {
                const isSelected = group.def.id === selectedGroupId;
                return (
                  <button
                    key={group.def.id}
                    type="button"
                    onClick={() => setSelectedGroupId(isSelected ? null : group.def.id)}
                    className="cursor-pointer inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-medium"
                    style={{
                      backgroundColor: isSelected ? 'var(--ink)' : 'var(--surface)',
                      borderColor: isSelected ? 'var(--ink)' : 'var(--line-strong)',
                      color: isSelected ? 'var(--surface)' : 'var(--ink)',
                    }}
                  >
                    <span>{group.def.name}</span>
                    <span
                      className="font-mono text-[11px]"
                      style={{ color: isSelected ? 'var(--dark-muted)' : 'var(--ink-3)' }}
                    >
                      ×{group.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Active Group Note or Clinical Note */}
          {activeGroup ? (
            <div
              className="mt-4 border-l-2 py-1 pl-3.5 text-xs leading-relaxed"
              style={{ borderColor: activeGroup.def.color, color: 'var(--ink-2)' }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                  {activeGroup.def.name}
                </span>
                {activeGroup.def.pKaHint && (
                  <span className="font-mono text-[11px]" style={{ color: 'var(--ink-3)' }}>
                    {activeGroup.def.pKaHint}
                  </span>
                )}
              </div>
              <p className="mt-1">{activeGroup.def.role}</p>
            </div>
          ) : (
            molecule.clinicalNote && (
              <div
                className="mt-4 border-l-2 py-1 pl-3.5 text-xs leading-relaxed"
                style={{ borderColor: 'var(--brand)', color: 'var(--ink-2)' }}
              >
                <span className="font-semibold" style={{ color: 'var(--ink)' }}>
                  Medicinal chemistry note:{' '}
                </span>
                {molecule.clinicalNote}
              </div>
            )
          )}
        </div>
      </div>

      {/* Canonical SMILES line */}
      <div className="mt-5 border-t pt-3" style={{ borderColor: 'var(--line)' }}>
        <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
          Canonical SMILES
        </div>
        <div
          className="mt-0.5 break-all font-mono text-xs"
          style={{ color: 'var(--ink-2)' }}
        >
          {molecule.descriptors.canonicalSmiles}
        </div>
      </div>
    </section>
  );
}
