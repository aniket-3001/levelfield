import type { Scenario } from '@levelfield/contracts';
import { peakK } from '@levelfield/core';
import { useTranslation } from 'react-i18next';
import { percent, safeBand } from './bandOf';

const H = 40;

function clock(minutes: number): string {
  const m = Math.floor(minutes) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

/** windowStartMinute: minutes after midnight when step 0 begins (supply window starts 08:00). */
export function LoadStrip({
  scenario,
  stepMinutes,
  windowStartMinute = 480,
}: {
  scenario: Scenario;
  stepMinutes: number;
  windowStartMinute?: number;
}) {
  const { t } = useTranslation();
  const ks = scenario.K.map((k) => (Number.isFinite(k) ? k : 0));
  const peak = peakK(scenario);
  const top = Math.max(1.2, peak);
  const peakIdx = Math.max(0, ks.indexOf(peak));
  const step = Number.isFinite(stepMinutes) && stepMinutes > 0 ? stepMinutes : 0;
  const label = `${percent(peak)}% ${t(`band.${safeBand(peak)}`)} · ${clock((Number.isFinite(windowStartMinute) ? windowStartMinute : 0) + peakIdx * step)}`;
  const n = Math.max(ks.length, 1);
  const ratingY = H - (1 / top) * H;
  return (
    <svg
      role="img"
      aria-label={label}
      className="strip"
      viewBox={`0 0 ${n} ${H}`}
      preserveAspectRatio="none"
    >
      {ks.map((k, i) => {
        const hgt = Math.max(1, (k / top) * H);
        return (
          <rect
            key={i}
            x={i}
            y={H - hgt}
            width={1}
            height={hgt}
            fill={`var(--band-${safeBand(k)}-ink)`}
            opacity={0.8}
          />
        );
      })}
      <line
        data-testid="rating-line"
        x1={0}
        x2={n}
        y1={ratingY}
        y2={ratingY}
        stroke="var(--ink)"
        strokeDasharray="2 2"
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
