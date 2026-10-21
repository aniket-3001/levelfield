import type { Fleet } from '@levelfield/contracts';
import { peakK, summariseFleet } from '@levelfield/core';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '../components/EmptyState';
import { ErrorCard } from '../components/ErrorCard';
import { ProvenanceChip } from '../components/ProvenanceChip';
import { TransformerCard } from '../components/TransformerCard';
import { Skeleton } from './Skeleton';
import { useLoad } from './useLoad';

/** Highest before-peak first; transformers with no usable reading go last. */
function rank(fleet: Fleet): Fleet['transformers'] {
  const key = (k: number) => (Number.isFinite(k) ? k : -Infinity);
  return [...fleet.transformers].sort((a, b) => key(peakK(b.before)) - key(peakK(a.before)));
}

export function FleetScreen({
  load,
  onOpen,
}: {
  load: () => Promise<Fleet>;
  onOpen: (id: string) => void;
}) {
  const { t } = useTranslation();
  const state = useLoad(load);
  if (state.status === 'loading') return <Skeleton blocks={4} />;
  if (state.status === 'error') return <ErrorCard />;
  const fleet = state.data;
  if (fleet.transformers.length === 0) return <EmptyState />;

  const s = summariseFleet(fleet.transformers, fleet.windowHours);
  const headline =
    s.overloaded > 0
      ? t('fleet.headline', {
          count: s.overloaded,
          overloaded: s.overloaded,
          total: s.total,
          schedule: s.overloadedByTreatment.schedule,
          swap: s.overloadedByTreatment.swap,
          both: s.overloadedByTreatment.both,
        })
      : t('fleet.headline_none', { total: s.total });
  const kpis = [
    ['overloaded', s.overloaded],
    ['schedule', s.byTreatment.schedule],
    ['swap', s.byTreatment.swap],
    ['both', s.byTreatment.both],
    ['leave', s.byTreatment.leave],
  ] as const;

  return (
    <div className="screen">
      <h1 className="headline">{headline}</h1>
      <p className="muted kpi-caption">{t('fleet.kpiCaption')}</p>
      <dl className="kpis">
        {kpis.map(([k, n]) => (
          <div key={k} className="kpi" data-kpi={k}>
            <dd className="kpi-n">{n}</dd>
            <dt className="muted">{t(`fleet.kpi.${k}`)}</dt>
          </div>
        ))}
      </dl>
      <div className="cards">
        {rank(fleet).map((tr) => (
          <TransformerCard
            key={tr.id}
            t={tr}
            windowHours={fleet.windowHours}
            onOpen={() => onOpen(tr.id)}
          />
        ))}
      </div>
      <footer className="fleet-foot">
        <p className="muted">{fleet.note}</p>
        <ProvenanceChip prov={fleet.provenance} />
      </footer>
    </div>
  );
}
