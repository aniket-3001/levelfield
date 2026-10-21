"""Turns simulation records into the headline numbers used in docs. Pure post-processing, no new assumptions
except the explicit ones at the top (all labelled)."""
import json, sys
import numpy as np
rng = np.random.default_rng(1)

KWH_PER_PUMP_YEAR = 5905      # SOURCE: Prayas/MERC: 5 hp (3.73 kW) x 1,583 h/yr (Maharashtra)
EF = 0.710                    # SOURCE: CEA all-India grid EF FY2024-25 (tCO2/MWh)
TARIFF = 4.0                  # SOURCE: Prayas: MSEDCL APPC ~Rs 4/kWh (2021)
FAIL_BASE = 0.16              # SOURCE: Prayas Telangana: 15-17% in agri-heavy rural circles
F_OV = (0.10, 0.20, 0.30)     # ASSUMPTION: share of DT failures attributable to overload/thermal (no source found; Mercom headline says 90% moisture)
COST_FAIL = (1.0e5, 3.0e5)    # Rs; new 63 kVA oil DT listings ~1.0-1.2 lakh; Gujarat study 2-3 lakh repair/replace (secondary)

def load(p): return json.load(open(p))['records']

def agg(recs, pol, key): return sum(r[pol][key] for r in recs)

def boot(recs, pol, fn, B=400):
    out = []
    n = len(recs)
    for _ in range(B):
        idx = rng.integers(0, n, n)
        rs = [recs[i] for i in idx]
        out.append(fn(rs, pol))
    return np.percentile(out, [2.5, 97.5])

def loss_pp(rs, pol):
    b = 100 * agg(rs, 'baseline', 'loss_kwh') / agg(rs, 'baseline', 'pump_kwh')
    c = 100 * agg(rs, pol, 'loss_kwh') / agg(rs, pol, 'pump_kwh')
    return b - c

def age_ratio(rs, pol): return agg(rs, pol, 'age') / agg(rs, 'baseline', 'age')
def uv_cut(rs, pol): return 100 * (1 - agg(rs, pol, 'uv_hours') / agg(rs, 'baseline', 'uv_hours'))

res = {}
for scen in sys.argv[1:]:
    recs = load(f'results_{scen}.json')
    d = {}
    b_over = np.mean([r['baseline']['peakK'] > 1 for r in recs])
    d['baseline'] = dict(
        share_clusters_overloaded=float(b_over),
        median_peakK=float(np.median([r['baseline']['peakK'] for r in recs])),
        loss_pct=100 * agg(recs, 'baseline', 'loss_kwh') / agg(recs, 'baseline', 'pump_kwh'),
        median_vmin_pu=float(np.median([r['baseline']['vmin'] for r in recs])),
        solar_cov=float(np.mean([r['baseline']['solar_cov'] for r in recs])))
    for pol in ('c0.3', 'c0.6', 'c0.9'):
        lp = loss_pp(recs, pol); lo, hi = boot(recs, pol, loss_pp)
        ar = age_ratio(recs, pol); alo, ahi = boot(recs, pol, age_ratio)
        uv = uv_cut(recs, pol); ulo, uhi = boot(recs, pol, uv_cut)
        kwh = lp / 100 * KWH_PER_PUMP_YEAR
        d[pol] = dict(
            share_overloaded=float(np.mean([r[pol]['peakK'] > 1 for r in recs])),
            median_peakK=float(np.median([r[pol]['peakK'] for r in recs])),
            loss_pct=100 * agg(recs, pol, 'loss_kwh') / agg(recs, pol, 'pump_kwh'),
            loss_cut_pp=lp, loss_cut_ci=[float(lo), float(hi)],
            kwh_per_pump_year=kwh, co2_kg_per_pump_year=kwh * EF,
            rs_per_pump_year=kwh * TARIFF,
            ageing_ratio=ar, ageing_ci=[float(alo), float(ahi)],
            uv_hours_cut_pct=uv, uv_ci=[float(ulo), float(uhi)],
            bad_start_cut_pct=100 * (1 - agg(recs, pol, 'bad_starts') / agg(recs, 'baseline', 'bad_starts')),
            solar_cov=float(np.mean([r[pol]['solar_cov'] for r in recs])),
            failures_avoided_pp={str(f): 100 * FAIL_BASE * f * (1 - ar) for f in F_OV})
    res[scen] = d
json.dump(res, open('headline_numbers.json', 'w'), indent=1)
print(json.dumps(res, indent=1))
