"""
Stage-2 test: can a distribution-transformer (DT) meter verify a pump-replacement saving?

Setup: whole clusters (all pumps under one DT) are swapped to efficient pumps of the SAME hp.
Savings are estimated from monthly DT energy with matched control DTs in the same region
(difference-in-differences on log energy, calendar-month paired with the year before).

Everything marked ASSUMPTION is a modelling choice. SOURCED inputs are tagged.
Question answered: for a given number of treated DTs and months of data, how often is a real
saving detected, and how wide is the error on the estimated saving?
"""
import json
import sys
import numpy as np

HP = np.array([3, 5, 7.5, 10.0]); HPW = np.array([0.20, 0.45, 0.25, 0.10])   # ASSUMPTION (same as Stage 1)
SEAS_AMP = 0.40            # seasonal swing in pumping hours [ASSUMPTION]
REGION_SD = 0.20           # region-wide monthly shock (rain, crop mix) shared by all DTs [ASSUMPTION]
CLUSTER_SD, CLUSTER_RHO = 0.12, 0.6   # DT-specific monthly AR(1) shock [ASSUMPTION]
PUMP_NOISE = 0.20          # pump-month idiosyncratic noise [ASSUMPTION]
NONPUMP_SHARE = 0.20       # non-pump load on the DT [ASSUMPTION]
P_MISSING = 0.20           # share of DT-months with no valid reading. Direction SOURCED:
                           # Prayas notes valid readings from all DT meters were unavailable in Telangana.


def clusters(rng, nc, T, region, treated_effect, rebound, treated_flags):
    """Returns monthly DT energy [nc, 2T] : first T months baseline year, next T months post year."""
    month = np.arange(2 * T) % 12
    seas = 1 + SEAS_AMP * np.sin(2 * np.pi * (month - 3) / 12.0)
    E = np.zeros((nc, 2 * T))
    for c in range(nc):
        n = int(rng.integers(5, 15))
        kw = rng.choice(HP, size=n, p=HPW) * 0.7457 / 0.78
        base_kwh_month = kw.sum() * 4.0 * 30           # ~4 h/day average [ASSUMPTION]
        ar = np.zeros(2 * T); e = rng.normal(0, CLUSTER_SD * np.sqrt(1 - CLUSTER_RHO ** 2), 2 * T)
        ar[0] = rng.normal(0, CLUSTER_SD)
        for t in range(1, 2 * T):
            ar[t] = CLUSTER_RHO * ar[t - 1] + e[t]
        hours_f = seas * (1 + region) * (1 + ar)
        pump_noise = 1 + rng.normal(0, PUMP_NOISE / np.sqrt(n), 2 * T)
        eff = np.ones(2 * T)
        if treated_flags[c]:
            eff[T:] = (1 - treated_effect) * (1 + rebound)
        pump = base_kwh_month * hours_f * pump_noise * eff
        nonpump = base_kwh_month * NONPUMP_SHARE / (1 - NONPUMP_SHARE) * (1 + rng.normal(0, 0.05, 2 * T))
        E[c] = np.maximum(pump + nonpump, 1.0)
    return E


def estimate(E, flags, T, K, miss, rng):
    """DiD on paired calendar months for the first K post months. Returns (est_saving_on_pumps, se_of_log, naive)."""
    L = np.log(E)
    d = np.full(E.shape[0], np.nan)
    for c in range(E.shape[0]):
        ok = rng.random(K) > miss
        if ok.sum() == 0:
            continue
        d[c] = np.mean((L[c, T:T + K] - L[c, :K])[ok])
    t, k = d[flags], d[~flags]
    t, k = t[~np.isnan(t)], k[~np.isnan(k)]
    if len(t) < 2 or len(k) < 2:
        return None
    did = t.mean() - k.mean()
    se = np.sqrt(t.var(ddof=1) / len(t) + k.var(ddof=1) / len(k))
    naive = t.mean()
    return did, se, naive


def run(nt, K, effect, rebound, reps=1500, miss=P_MISSING, seed=0):
    rng = np.random.default_rng(seed)
    T = 12
    flags = np.array([True] * nt + [False] * nt)
    out = dict(did=[], se=[], naive=[])
    for _ in range(reps):
        region = rng.normal(0, REGION_SD, 2 * T)
        E = clusters(rng, 2 * nt, T, region, effect, rebound, flags)
        r = estimate(E, flags, T, K, miss, rng)
        if r is None:
            continue
        out["did"].append(r[0]); out["se"].append(r[1]); out["naive"].append(r[2])
    did, se, naive = map(np.array, (out["did"], out["se"], out["naive"]))
    # true DT-level saving = pump saving (after rebound) x pump share of DT energy
    true_dt = (1 - (1 - effect) * (1 + rebound)) * (1 - NONPUMP_SHARE)
    est_dt = 1 - np.exp(did)
    power = float(np.mean(did + 1.96 * se < 0))          # 95% CI excludes 'no saving'
    return dict(nt=nt, months=K, effect=effect, rebound=rebound, miss=miss,
                true_dt_saving_pct=100 * true_dt,
                did_mean_pct=100 * est_dt.mean(), did_sd_pp=100 * est_dt.std(),
                ci_halfwidth_pp=100 * float(np.mean(1.96 * se)),
                power=power,
                within_5pp=float(np.mean(np.abs(est_dt - true_dt) < 0.05)),
                naive_mean_pct=100 * (1 - np.exp(naive)).mean(), naive_sd_pp=100 * (1 - np.exp(naive)).std())


def main():
    res = []
    for nt in (5, 10, 20, 50):
        for K in (3, 6, 12):
            res.append(run(nt, K, 0.30, 0.0))
    for nt in (20,):
        for effect, rb, miss, tag in ((0.15, 0.0, P_MISSING, "half effect"), (0.30, 0.10, P_MISSING, "10% rebound"),
                                      (0.30, 0.20, P_MISSING, "20% rebound"), (0.30, 0.0, 0.40, "40% missing"),
                                      (0.30, 0.0, 0.0, "no missing")):
            r = run(nt, 12, effect, rb, miss=miss); r["tag"] = tag; res.append(r)
    global REGION_SD, CLUSTER_SD
    base = (REGION_SD, CLUSTER_SD)
    for rs_, cs_, tag in ((0.35, 0.12, "region noise 0.35"), (0.20, 0.25, "cluster noise 0.25"), (0.35, 0.25, "both noisier")):
        REGION_SD, CLUSTER_SD = rs_, cs_
        for K in (6, 12):
            r = run(20, K, 0.30, 0.0); r["tag"] = tag; res.append(r)
    REGION_SD, CLUSTER_SD = base
    json.dump(res, open("mnv_results.json", "w"), indent=1)
    print(f"{'DTs':>4} {'mo':>3} {'eff':>5} {'rb':>4} {'miss':>5} {'true%':>6} {'DiD%':>6} {'sd pp':>6} {'CI±pp':>6} {'power':>6} {'±5pp':>6} {'naive%':>7} {'nsd':>5}  tag")
    for r in res:
        print(f"{r['nt']:>4} {r['months']:>3} {r['effect']:>5.2f} {r['rebound']:>4.2f} {r['miss']:>5.2f} {r['true_dt_saving_pct']:>6.1f} {r['did_mean_pct']:>6.1f} "
              f"{r['did_sd_pp']:>6.1f} {r['ci_halfwidth_pp']:>6.1f} {r['power']:>6.2f} {r['within_5pp']:>6.2f} {r['naive_mean_pct']:>7.1f} {r['naive_sd_pp']:>5.1f}  {r.get('tag','')}")


if __name__ == "__main__":
    main()
