import { useRef, useState } from 'react';
import { BookOpen, Loader2, Search, Upload } from 'lucide-react';
import { CURATED_DRUGS } from '../data/curatedDrugs';
import type { CuratedDrug } from '../types/chemistry';

interface InputBarProps {
  activeDrugName: string;
  isLoading: boolean;
  onSearchPubChem: (name: string) => void;
  onAnalyzeSmiles: (smiles: string, label?: string) => void;
  onSelectCurated: (drug: CuratedDrug) => void;
  onUploadMolFile: (content: string, filename: string) => void;
}

type InputMode = 'drug_name' | 'smiles';

export function InputBar({
  activeDrugName,
  isLoading,
  onSearchPubChem,
  onAnalyzeSmiles,
  onSelectCurated,
  onUploadMolFile,
}: InputBarProps) {
  const [mode, setMode] = useState<InputMode>('drug_name');
  const [query, setQuery] = useState('');
  const [showAllLibrary, setShowAllLibrary] = useState(false);
  const [libraryFilter, setLibraryFilter] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    if (mode === 'drug_name') {
      const exactCurated = CURATED_DRUGS.find(
        (d) =>
          d.name.toLowerCase() === trimmed.toLowerCase() ||
          d.subtitle.toLowerCase() === trimmed.toLowerCase()
      );
      if (exactCurated) {
        onSelectCurated(exactCurated);
        return;
      }
      onSearchPubChem(trimmed);
    } else {
      onAnalyzeSmiles(trimmed);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUploadMolFile(reader.result, file.name);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filteredLibrary = CURATED_DRUGS.filter((d) => {
    const q = libraryFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.subtitle.toLowerCase().includes(q) ||
      d.category.toLowerCase().includes(q)
    );
  });

  return (
    <section
      className="border-b py-5 no-print"
      style={{ borderColor: 'var(--line)', backgroundColor: 'var(--surface)' }}
    >
      <div className="mx-auto max-w-6xl px-6">
        {/* Top Row: Mode Toggle + File Upload + Library Drawer Trigger */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-5 text-sm">
            <button
              type="button"
              onClick={() => setMode('drug_name')}
              className="cursor-pointer border-b-2 pb-1 font-medium"
              style={{
                borderColor: mode === 'drug_name' ? 'var(--brand)' : 'transparent',
                color: mode === 'drug_name' ? 'var(--ink)' : 'var(--ink-3)',
              }}
            >
              Drug name (PubChem)
            </button>
            <button
              type="button"
              onClick={() => setMode('smiles')}
              className="cursor-pointer border-b-2 pb-1 font-medium"
              style={{
                borderColor: mode === 'smiles' ? 'var(--brand)' : 'transparent',
                color: mode === 'smiles' ? 'var(--ink)' : 'var(--ink-3)',
              }}
            >
              SMILES string (offline)
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".mol,.sdf,.txt"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="pf-btn-secondary text-xs"
              style={{ padding: '0.45rem 0.8rem' }}
            >
              <Upload className="h-3.5 w-3.5" />
              Import .mol / .sdf
            </button>

            <button
              type="button"
              onClick={() => setShowAllLibrary((v) => !v)}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium"
              style={{
                backgroundColor: showAllLibrary ? 'var(--ink)' : 'transparent',
                color: showAllLibrary ? 'var(--surface)' : 'var(--ink)',
                borderColor: showAllLibrary ? 'var(--ink)' : 'var(--line-strong)',
              }}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Exam monographs ({CURATED_DRUGS.length})
            </button>
          </div>
        </div>

        {/* Search Input Row */}
        <form onSubmit={handleSubmit} className="mt-3.5 flex flex-col gap-2.5 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--ink-3)' }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                mode === 'drug_name'
                  ? 'Search any drug in PubChem (e.g. Losartan, Fluoxetine, Captopril)…'
                  : 'Paste SMILES string (e.g. CC(=O)Oc1ccccc1C(=O)O)…'
              }
              className={`w-full rounded-md border py-2.5 pl-10 pr-4 text-sm ${
                mode === 'smiles' ? 'font-mono text-xs' : ''
              }`}
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--line-strong)',
                color: 'var(--ink)',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="pf-btn-primary text-sm"
            style={{ padding: '0.625rem 1.25rem' }}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing…
              </>
            ) : (
              'Analyze compound'
            )}
          </button>
        </form>

        {/* Quiet Quick-Load Strip */}
        <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
          <span style={{ color: 'var(--ink-3)' }}>Quick load:</span>
          {CURATED_DRUGS.slice(0, 9).map((drug) => {
            const isCurrent = activeDrugName.toLowerCase() === drug.name.toLowerCase();
            return (
              <button
                key={drug.id}
                type="button"
                onClick={() => onSelectCurated(drug)}
                className="cursor-pointer border-b pb-0.5 font-medium"
                style={{
                  borderColor: isCurrent ? 'var(--brand)' : 'transparent',
                  color: isCurrent ? 'var(--brand)' : 'var(--ink-2)',
                }}
              >
                {drug.name}
              </button>
            );
          })}
        </div>

        {/* Expandable Monograph Drawer */}
        {showAllLibrary && (
          <div className="mt-5 border-t pt-5" style={{ borderColor: 'var(--line)' }}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium" style={{ color: 'var(--ink)' }}>
                Reference pharmacy monographs with experimental pKa
              </span>
              <input
                type="text"
                value={libraryFilter}
                onChange={(e) => setLibraryFilter(e.target.value)}
                placeholder="Filter by name or class…"
                className="rounded-md border px-3 py-1.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--line-strong)',
                  color: 'var(--ink)',
                }}
              />
            </div>

            <div
              className="grid grid-cols-1 border-t sm:grid-cols-2 lg:grid-cols-3"
              style={{ borderColor: 'var(--line)' }}
            >
              {filteredLibrary.map((drug) => {
                const isCurrent = activeDrugName.toLowerCase() === drug.name.toLowerCase();
                const pKaLabel =
                  drug.acidBaseClass === 'weak_acid'
                    ? `Acid pKa ${drug.pKaAcid}`
                    : drug.acidBaseClass === 'weak_base'
                      ? `Base pKa ${drug.pKaBase}`
                      : drug.acidBaseClass === 'amphoteric'
                        ? `Zwitterion ${drug.pKaAcid} / ${drug.pKaBase}`
                        : 'Neutral';

                return (
                  <button
                    key={drug.id}
                    type="button"
                    onClick={() => {
                      onSelectCurated(drug);
                      setShowAllLibrary(false);
                    }}
                    className="cursor-pointer flex items-baseline justify-between gap-2 border-b px-3 py-2.5 text-left sm:border-r"
                    style={{
                      borderColor: 'var(--line)',
                      backgroundColor: isCurrent ? 'var(--brand-soft)' : 'transparent',
                    }}
                  >
                    <div>
                      <div className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                        {drug.name}
                      </div>
                      <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
                        {drug.category}
                      </div>
                    </div>
                    <span className="font-mono text-xs" style={{ color: 'var(--brand)' }}>
                      {pKaLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
