import type { Transformer } from '@levelfield/contracts';
import {
  isStale,
  peakK,
  peakOverlap,
  pumpSchedule,
  slackRatio,
  treatmentFor,
  verdictFor,
} from '@levelfield/core';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ErrorCard } from '../components/ErrorCard';
import { LoadStrip } from '../components/LoadStrip';
import { ProvenanceChip } from '../components/ProvenanceChip';
import { PumpGantt } from '../components/PumpGantt';
import { StatusTile } from '../components/StatusTile';
import { TreatmentChip } from '../components/TreatmentChip';
import { percent } from '../components/bandOf';
import { Skeleton } from './Skeleton';
import { useLoad } from './useLoad';

type View = 'before' | 'after';

function Detail({ tr, windowHours }: { tr: Transformer; windowHours: number }) {
  const { t } = useTranslation();
  const [view, setView] = useState<View>('before');
  const scenario = tr[view];
  const peak = peakK(scenario);
  const beforePeak = peakK(tr.before);
  const afterPeak = peakK(tr.after);
  const stale = isStale(tr.provenance, new Date());
  const verdict = verdictFor({ peakK: peak, stale });
  const slack = slackRatio(tr.meanHoursPerDay, windowHours);
  // The recommendation is about the transformer as it is today, so it uses the before peak.
  const treatment = treatmentFor({ peakK: beforePeak, slack });
  const stepMinutes = (windowHours * 60) / Math.max(scenario.K.length, 1);
  const notLower =
    Number.isFinite(afterPeak) && Number.isFinite(beforePeak) && afterPeak >= beforePeak;
  const runs = pumpSchedule(tr, view, stepMinutes);
  const beforeRuns = pumpSchedule(tr, 'before', stepMinutes);
  const afterRuns = pumpSchedule(tr, 'after', stepMinutes);
  // Say so when the proposed slots leave as many pumps (or more) running together as today.
  const overlapNotLower =
    afterRuns.length > 0 && peakOverlap(afterRuns).count >= peakOverlap(beforeRuns).count;

  return (
    <>
      <h1 className="headline">
        {tr.name} <span className="muted">{tr.village}</span>
      </h1>
      <p className="muted">
        {tr.ratingKva} kVA ·{' '}
        {tr.pumps.length === 0 ? t('card.noPumps') : t('card.pumps', { count: tr.pumps.length })}
      </p>
      <StatusTile peakK={peak} provenance={tr.provenance} />
      <section className="verdict">
        <h2 className="verdict-kind">{t(`verdict.${verdict.kind}`)}</h2>
        {verdict.reasons.map((r) => (
          <p key={r}>{t(`reason.${r}`)}</p>
        ))}
      </section>
      <div className="treatment-row">
        <TreatmentChip treatment={treatment} />
        <details className="why">
          <summary className="tap">{t('detail.why')}</summary>
          <p>{t('detail.slack', { ratio: slack.toFixed(2) })}</p>
          <p>
            {t('detail.meanHours', {
              hours: tr.meanHoursPerDay.toFixed(1),
              window: windowHours,
            })}
          </p>
        </details>
      </div>
      <LoadStrip scenario={scenario} stepMinutes={stepMinutes} />
      <div className="seg" role="group" aria-label={t('detail.peak')}>
        {(['before', 'after'] as const).map((v) => (
          <button
            key={v}
            type="button"
            className="tap seg-btn"
            aria-pressed={view === v}
            onClick={() => setView(v)}
          >
            {t(`view.${v}`)}
          </button>
        ))}
      </div>
      <p className="muted">
        {t('detail.compare', { before: percent(beforePeak), after: percent(afterPeak) })}
      </p>
      {view === 'after' && notLower && <p className="notice">{t('detail.noImprovement')}</p>}
      <section className="pumps-section">
        <h2>{t('pumps.title')}</h2>
        <ProvenanceChip prov={tr.provenance} />
        <PumpGantt runs={runs} windowMinutes={windowHours * 60} />
        {view === 'after' && runs.length > 0 && <p className="muted">{t('pumps.proposal')}</p>}
        {view === 'after' && overlapNotLower && <p className="notice">{t('pumps.noReduction')}</p>}
      </section>
    </>
  );
}

export function TransformerScreen({
  load,
  windowHours,
  onBack,
}: {
  load: () => Promise<Transformer>;
  windowHours: number;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  const state = useLoad(load);
  return (
    <div className="screen">
      <button type="button" className="btn tap" onClick={onBack}>
        {t('detail.back')}
      </button>
      {state.status === 'loading' && <Skeleton />}
      {state.status === 'error' && <ErrorCard />}
      {state.status === 'ready' && <Detail tr={state.data} windowHours={windowHours} />}
    </div>
  );
}
