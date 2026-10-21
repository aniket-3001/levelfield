"""Export a synthetic fleet (before/after choreography) as a Fleet JSON fixture.

Imports the golden-tested simulation without modifying it. The only simulation
global touched is HRS_SCALE, set per cluster and restored in a finally block.
"""
import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))

import levelfield_sim as sim  # noqa: E402

DEFAULT_SEED = 7
FLEET_SEED_TIME = '2026-10-21T00:00:00Z'
STEP_MINUTES = 5
METERED_SHARE = 0.42  # national share of metered agricultural feeders (Prayas, CEA data)

VILLAGES = [
    'Rampur', 'Kishanpur', 'Devgaon', 'Harnagar', 'Sundarpur', 'Bhagwanpur', 'Nayagaon',
    'Chandanpur', 'Lakshmipur', 'Mohanpur', 'Shivgaon', 'Gopalpur', 'Raipur Khurd',
    'Anandpur', 'Keshopur', 'Madhavgarh', 'Phoolpur', 'Tarapur', 'Umedpur', 'Vijaynagar',
]

NOTE = (
    'Synthetic division. Pump hours are an assumed mix of light use (about 4 hours a day), '
    'busy (about 5.6) and heavy (about 6.5); scheduling gain falls steeply as use rises '
    '(docs/04_simulation_report.md).'
)


def _village(k):
    base = VILLAGES[k % len(VILLAGES)]
    round_no = k // len(VILLAGES)
    return base if round_no == 0 else f'{base} {round_no + 1}'


def _nearest_hp(kva):
    target = kva * sim.ETA_MOTOR * sim.PF_PUMP / 0.7457
    return float(sim.HP_CHOICES[int(np.argmin(np.abs(sim.HP_CHOICES - target)))])


def _scenario(res, s, h):
    return {
        'K': [float(x) for x in res['K_win']],
        'startStep': [int(x) for x in s],
        'durationSteps': [int(x) for x in h],
    }


def build_fleet(n=40, seed=DEFAULT_SEED, mix=((1.0, 0.5), (1.4, 0.3), (1.7, 0.2)),
                compliance=0.6, now_iso=FLEET_SEED_TIME):
    rng = np.random.default_rng(seed)
    rng_mix = np.random.default_rng([seed, 1])
    rng_meter = np.random.default_rng([seed, 2])
    scales = [m[0] for m in mix]
    weights = np.array([m[1] for m in mix], dtype=float)
    weights = weights / weights.sum()

    hh = np.arange(sim.W0, sim.W0 + sim.W) * sim.STEP_H
    solar = np.clip(np.sin(math.pi * (hh - 6.5) / 11.5), 0, None) ** 1.3
    prov = {'mode': 'simulated',
            'source': f'simulation seed {seed}, {n} clusters, hours mix light/busy/heavy',
            'observedAt': now_iso, 'fetchedAt': now_iso}

    transformers = []
    for k in range(n):
        scale = float(scales[int(rng_mix.choice(len(scales), p=weights))])
        metered = bool(rng_meter.random() < METERED_SHARE)
        previous = sim.HRS_SCALE
        sim.HRS_SCALE = scale
        try:
            c = sim.draw_cluster(rng)
        finally:
            sim.HRS_SCALE = previous
        c['d'] = np.sort(rng.uniform(0.05, c['L'], size=c['n']))
        base_s, h = sim.baseline_starts(c, None)
        none = np.zeros(c['n'], bool)
        before = sim.evaluate(c, base_s, h, none, solar)
        cm = c['comply'] < compliance
        s = sim.choreograph(c, ~cm, base_s, h)
        after = sim.evaluate(c, s, h, cm, solar)
        tid = f'DT-{1000 + k}'
        village = _village(k)
        transformers.append({
            'id': tid,
            'name': f'{village} DT',
            'village': village,
            'ratingKva': float(c['rating']),
            'metered': metered,
            'pumps': [{
                'id': f'{tid}-P{i + 1}',
                'hp': _nearest_hp(c['kva'][i]),
                'distanceM': round(float(c['d'][i]) * 1000, 1),
                'starter': 'auto' if c['auto'][i] else 'manual',
                'declaredHours': round(float(c['hrs'][i]), 3),
            } for i in range(c['n'])],
            'meanHoursPerDay': round(float(np.mean(c['hrs'])), 3),
            'before': _scenario(before, base_s, h),
            'after': _scenario(after, s, h),
            'provenance': prov,
        })

    return {
        'division': 'Synthetic division',
        'windowHours': sim.W * STEP_MINUTES // 60,
        'stepMinutes': STEP_MINUTES,
        'complianceAssumed': compliance,
        'note': NOTE,
        'provenance': prov,
        'transformers': transformers,
    }


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--n', type=int, default=40)
    ap.add_argument('--seed', type=int, default=DEFAULT_SEED)
    args = ap.parse_args(argv)
    fleet = build_fleet(n=args.n, seed=args.seed)
    Path(args.out).write_text(json.dumps(fleet, indent=2) + '\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    main()
