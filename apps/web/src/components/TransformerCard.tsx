import type { Transformer } from '@levelfield/contracts';
import { isStale, peakK, slackRatio, treatmentFor, verdictFor } from '@levelfield/core';
import { useTranslation } from 'react-i18next';
import { percent, safeBand } from './bandOf';
import { ModeChip } from './ModeChip';
import { TreatmentChip } from './TreatmentChip';

function Sparkline({ values }: { values: number[] }) {
  const v = values.map((k) => (Number.isFinite(k) ? k : 0));
  const top = Math.max(1.2, ...v);
  const w = 100;
  const h = 24;
  const pts = v
    .map((k, i) => {
      const x = v.length > 1 ? (i / (v.length - 1)) * w : 0;
      return `${x.toFixed(1)},${(h - (k / top) * h).toFixed(1)}`;
    })
    .join(' ');
  const rating = (h - (1 / top) * h).toFixed(1);
  return (
    <svg className="spark" viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      <line x1="0" x2={w} y1={rating} y2={rating} className="spark-rating" />
      {v.length > 0 && <polyline points={pts} className="spark-line" />}
    </svg>
  );
}

export function TransformerCard({
  t: tr,
  windowHours,
  now,
  onOpen,
}: {
  t: Transformer;
  windowHours: number;
  now?: Date;
  onOpen: () => void;
}) {
  const { t } = useTranslation();
  const peak = peakK(tr.before);
  const stale = isStale(tr.provenance, now ?? new Date());
  const head = (
    <>
      <span className="card-head">
        <strong>{tr.name}</strong> <span className="muted">{tr.village}</span>
      </span>
      <span className="muted">
        {tr.ratingKva} kVA ·{' '}
        {tr.pumps.length === 0 ? t('card.noPumps') : t('card.pumps', { count: tr.pumps.length })}
      </span>
    </>
  );
  if (stale || !Number.isFinite(peak)) {
    const code = verdictFor({ peakK: peak, stale }).reasons[0] ?? 'no_reading';
    const reason = t(`reason.${code}`);
    return (
      <button
        type="button"
        className="card card-neutral tap"
        aria-label={`${tr.name} ${tr.village}, ${reason}`}
        onClick={onOpen}
      >
        {head}
        <span className="tile-reason">{reason}</span>
        <span className="card-chips">
          <ModeChip mode={tr.provenance.mode} />
        </span>
      </button>
    );
  }
  const band = safeBand(peak);
  const bandWord = t(`band.${band}`);
  const treatment = treatmentFor({
    peakK: peak,
    slack: slackRatio(tr.meanHoursPerDay, windowHours),
  });
  const pct = `${percent(peak)}%`;
  const label = [`${tr.name} ${tr.village}`, pct, bandWord, t(`treatment.${treatment}`)].join(', ');
  return (
    <button type="button" className="card tap" aria-label={label} onClick={onOpen}>
      {head}
      <span className="card-peak">
        <span className="pct" style={{ color: `var(--band-${band}-ink)` }}>
          {pct}
        </span>
        <span className="band-word" data-band={band}>
          {bandWord}
        </span>
      </span>
      <Sparkline values={tr.before.K} />
      <span className="card-chips">
        <TreatmentChip treatment={treatment} />
        <ModeChip mode={tr.provenance.mode} />
      </span>
    </button>
  );
}
