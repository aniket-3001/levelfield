import { peakOverlap, type PumpRun } from '@levelfield/core';
import { useTranslation } from 'react-i18next';

const TICK_EVERY = 120;
// Bars at least this wide (percent of the window) carry their hours text inside.
const INSIDE_MIN_PCT = 25;

function clock(minutes: number): string {
  const m = Math.floor(minutes) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

function hoursText(h: number): string {
  const r = Math.round(h * 10) / 10;
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

/**
 * Pump run bars over the supply window (08:00 to 16:00 by default). Hours are written on each
 * bar and the starter type is written as a label, so nothing is carried by colour alone. The
 * graphic has one summary label; a visually hidden list gives each pump's schedule.
 */
export function PumpGantt({
  runs,
  windowStartMinute = 480,
  windowMinutes = 480,
}: {
  runs: PumpRun[];
  windowStartMinute?: number;
  windowMinutes?: number;
}) {
  const { t } = useTranslation();
  if (runs.length === 0) return <p className="muted">{t('pumps.none')}</p>;
  const start = Number.isFinite(windowStartMinute) ? windowStartMinute : 480;
  const span = Number.isFinite(windowMinutes) && windowMinutes > 0 ? windowMinutes : 480;
  const end = start + span;
  const pct = (minute: number) => Math.min(100, Math.max(0, ((minute - start) / span) * 100));
  const ticks: number[] = [];
  for (let m = Math.ceil(start / TICK_EVERY) * TICK_EVERY; m <= end; m += TICK_EVERY) ticks.push(m);

  const peak = peakOverlap(runs);
  const overlap =
    peak.count > 1
      ? t('pumps.overlap', { count: peak.count, time: clock(peak.atMinute) })
      : t('pumps.overlap', { count: 1 });
  const label = [
    t('pumps.chart', { from: clock(start), to: clock(end) }),
    t('pumps.total', { count: runs.length }),
    overlap,
  ].join('. ');

  return (
    <div className="gantt">
      <div className="gantt-chart" role="img" data-testid="gantt" aria-label={label}>
        <div className="gantt-axis">
          {ticks.map((m) => (
            <span
              key={m}
              className="gantt-tick"
              data-end={pct(m) >= 100 ? 'true' : undefined}
              style={{ insetInlineStart: `${pct(m)}%` }}
            >
              {String(Math.floor(m / 60) % 24).padStart(2, '0')}
            </span>
          ))}
        </div>
        {runs.map((r) => {
          const left = pct(r.startMinute);
          const right = pct(r.endMinute);
          const place = right - left >= INSIDE_MIN_PCT ? 'inside' : right > 80 ? 'before' : 'after';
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
                  data-place={place}
                  style={{
                    insetInlineStart: `${left}%`,
                    width: `${Math.max(right - left, 0.5)}%`,
                  }}
                >
                  <span className="gantt-hours">
                    {t('pumps.hours', { hours: hoursText(r.hours) })}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <ul className="sr-only">
        {runs.map((r) => (
          <li key={r.pumpId}>
            {t('pumps.row', {
              id: r.pumpId,
              hp: t('pumps.hp', { hp: r.hp }),
              starter: t(`starter.${r.starter}`),
              start: clock(r.startMinute),
              end: clock(r.endMinute),
              hours: t('pumps.hours', { hours: hoursText(r.hours) }),
            })}
          </li>
        ))}
      </ul>
      <p className="gantt-overlap">{overlap}</p>
    </div>
  );
}
