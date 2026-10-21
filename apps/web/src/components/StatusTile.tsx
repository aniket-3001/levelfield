import type { Provenance } from '@levelfield/contracts';
import { isStale, verdictFor } from '@levelfield/core';
import { useTranslation } from 'react-i18next';
import { percent, safeBand } from './bandOf';
import { ProvenanceChip } from './ProvenanceChip';

export function StatusTile({
  peakK,
  provenance,
  now,
}: {
  peakK: number;
  provenance: Provenance;
  now?: Date;
}) {
  const { t } = useTranslation();
  const at = now ?? new Date();
  const stale = isStale(provenance, at);
  const verdict = verdictFor({ peakK, stale });
  if (stale || !Number.isFinite(peakK)) {
    const reason = verdict.reasons[0] ?? 'no_reading';
    return (
      <section className="tile tile-neutral">
        <p className="tile-reason">{t(`reason.${reason}`)}</p>
        <ProvenanceChip prov={provenance} now={at} />
      </section>
    );
  }
  const band = safeBand(peakK);
  return (
    <section className="tile" data-band={band}>
      <span className="tile-number" style={{ color: `var(--band-${band}-ink)` }}>
        {percent(peakK)}%
      </span>
      <span className="muted">{t('tile.ofRating')}</span>
      <span className="band-word" data-band={band}>
        {t(`band.${band}`)}
      </span>
      <ProvenanceChip prov={provenance} now={at} />
    </section>
  );
}
