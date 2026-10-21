import { peakOverlap, type PumpRun } from '@levelfield/core';
import { useTranslation } from 'react-i18next';

const TICKS = [8, 10, 12, 14, 16];
const START = 8 * 60;
const SPAN = 8 * 60;

function clock(minutes: number): string {
  const m = Math.floor(minutes) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

function hoursText(h: number): string {
  const r = Math.round(h * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

const pct = (minute: number) => Math.min(100, Math.max(0, ((minute - START) / SPAN) * 100));

/**
 * Pump run bars over the 08:00 to 16:00 supply window. Hours are written on each bar and the
 * starter type is written as a label, so nothing is carried by colour alone.
 */
export function PumpGantt({ runs }: { runs: PumpRun[] }) {
  const { t } = useTranslation();
  if (runs.length === 0) return <p className="muted">{t('pumps.none')}</p>;
  const peak = peakOverlap(runs);
  const overlap =
    peak.count > 1
      ? t('pumps.overlap', { count: peak.count, time: clock(peak.atMinute) })
      : t('pumps.overlap', { count: 1 });
  return (
    <div
      className="gantt"
      role="img"
      data-testid="gantt"
      aria-label={`${t('pumps.chart')}. ${overlap}`}
    >
      <div className="gantt-axis" aria-hidden="true">
        {TICKS.map((h) => (
          <span key={h} className="gantt-tick" style={{ insetInlineStart: `${pct(h * 60)}%` }}>
            {String(h).padStart(2, '0')}
          </span>
        ))}
      </div>
      {runs.map((r) => {
        const left = pct(r.startMinute);
        const right = pct(r.endMinute);
        return (
          <div className="gantt-row" key={r.pumpId}>
            <div className="gantt-label">
              <span className="gantt-id">{r.pumpId}</span>
              <span className="muted">
                {t('pumps.hp', { hp: r.hp })} · {t(`starter.${r.starter}`)}
              </span>
            </div>
            <div className="gantt-track">
              <span
                className="gantt-bar"
                data-late={right > 80 ? 'true' : undefined}
                style={{ insetInlineStart: `${left}%`, width: `${Math.max(right - left, 0.5)}%` }}
              >
                <span className="gantt-hours">
                  {t('pumps.hours', { hours: hoursText(r.hours) })}
                </span>
              </span>
            </div>
          </div>
        );
      })}
      <p className="gantt-overlap">{overlap}</p>
    </div>
  );
}
