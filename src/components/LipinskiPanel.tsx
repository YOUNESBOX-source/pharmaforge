import type { AnalyzedMolecule, RuleCheckItem } from '../types/chemistry';

interface LipinskiPanelProps {
  molecule: AnalyzedMolecule;
}

function LedgerRow({ rule }: { rule: RuleCheckItem }) {
  const pct =
    rule.id === 'logp'
      ? Math.max(0, Math.min(100, ((rule.value + 2) / 8) * 100))
      : Math.max(0, Math.min(100, (rule.value / (rule.maxLimit * 1.25)) * 100));

  return (
    <div
      className="border-b py-3.5 last:border-b-0"
      style={{ borderColor: 'var(--line)' }}
    >
      <div className="flex items-baseline justify-between gap-3">
        <div className="text-sm font-medium" style={{ color: 'var(--ink)' }}>
          {rule.label}
        </div>
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-base font-semibold" style={{ color: 'var(--ink)' }}>
            {rule.value}
            {rule.unit ? ` ${rule.unit}` : ''}
          </span>
          <span
            className="font-mono text-xs font-medium"
            style={{ color: rule.passed ? 'var(--brand)' : 'var(--acid)' }}
          >
            {rule.passed ? 'Pass' : 'Exceeds'} ({rule.limitText})
          </span>
        </div>
      </div>

      <div
        className="mt-2 h-1 w-full overflow-hidden"
        style={{ backgroundColor: 'var(--surface-2)' }}
      >
        <div
          className="h-full"
          style={{
            width: `${pct}%`,
            backgroundColor: rule.passed ? 'var(--brand)' : 'var(--acid)',
          }}
        />
      </div>

      <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-3)' }}>
        {rule.explanation}
      </p>
    </div>
  );
}

export function LipinskiPanel({ molecule }: LipinskiPanelProps) {
  const { lipinski } = molecule;

  return (
    <section>
      {/* Header */}
      <div
        className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-3"
        style={{ borderColor: 'var(--line)' }}
      >
        <h2 className="font-editorial text-3xl" style={{ color: 'var(--ink)' }}>
          Lipinski &amp; Veber ledger
        </h2>

        <span
          className="font-mono text-xs font-semibold"
          style={{ color: lipinski.lipinskiPass ? 'var(--brand)' : 'var(--acid)' }}
        >
          {lipinski.violations === 0
            ? '0 violations — Lipinski pass'
            : `${lipinski.violations} violation${lipinski.violations > 1 ? 's' : ''} — ${
                lipinski.lipinskiPass ? 'Pass (≤1 allowed)' : 'Rule of 5 fail'
              }`}
        </span>
      </div>

      {/* Oral Bioavailability & BBB Summary Band */}
      <div
        className="mt-4 flex flex-col justify-between gap-3 border p-4 sm:flex-row sm:items-center"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--line)',
          borderRadius: 'var(--radius-md)',
        }}
      >
        <div className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
          <span className="font-semibold" style={{ color: 'var(--ink)' }}>
            {lipinski.oralBioavailabilityLabel}:{' '}
          </span>
          {lipinski.oralBioavailabilitySummary}
        </div>
        <div
          className="shrink-0 font-mono text-xs font-semibold"
          style={{ color: lipinski.bbbLikely ? 'var(--base)' : 'var(--ink-3)' }}
        >
          {lipinski.bbbLikely ? 'BBB entry likely' : 'Low BBB entry'}
        </div>
      </div>

      {/* Lipinski 4 Rules */}
      <div className="mt-4">
        {lipinski.rules.map((rule) => (
          <LedgerRow key={rule.id} rule={rule} />
        ))}
      </div>

      {/* Veber 2 Rules */}
      <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--line-strong)' }}>
        <div className="mb-1 flex items-baseline justify-between text-xs">
          <span className="font-medium" style={{ color: 'var(--ink-2)' }}>
            Veber oral bioavailability criteria
          </span>
          <span
            className="font-mono font-semibold"
            style={{ color: lipinski.veberPass ? 'var(--brand)' : 'var(--acid)' }}
          >
            {lipinski.veberPass ? 'Veber pass' : 'Veber warning'}
          </span>
        </div>
        {lipinski.veberRules.map((rule) => (
          <LedgerRow key={rule.id} rule={rule} />
        ))}
      </div>
    </section>
  );
}
