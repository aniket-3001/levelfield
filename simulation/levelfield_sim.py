"""
Pump Choreography: Monte-Carlo simulation of one agricultural LT cluster
(1 distribution transformer + radial LT trunk + N irrigation pumps).

Question: with IDENTICAL pump-hours (identical water), how much do transformer
aging, LT losses and under-voltage change when pump start times are
choreographed instead of bunched at the start of the supply window?

Physics:
  * Radial 3-phase backward/forward-sweep power flow, pumps = constant-power
    induction-motor loads (current rises as voltage falls).
  * Transformer ageing: IEEE C57.91 top-oil / hot-spot model, Arrhenius
    ageing-acceleration factor (reference hot-spot 110 C, 180,000 h life).
  * Motor starts: 6x rated kVA at pf 0.3 (DOL starter), static voltage dip.

Everything marked ASSUMPTION is a modelling choice, not a sourced fact.
"""
import json
import math
import os
import sys
import numpy as np

HRS_SCALE = float(os.environ.get('HRS_SCALE', 1.0))   # scales required pumping hours (peak-season sensitivity)
AUTO_FRAC = float(os.environ.get('AUTO_FRAC', 0.40))  # share of pumps with auto-restart starters

STEP_H = 5 / 60.0            # 5-minute resolution
NS = 288                     # steps per day
W0, W = 96, 96               # supply window 08:00-16:00 (8 h)  [ASSUMPTION: 8 h daytime supply, common in 8-10 h states]
VNOM = 415.0
R_KM, X_KM = 0.55, 0.30      # ohm/km, ACSR-Rabbit-class LT conductor [ASSUMPTION]
PF_PUMP = 0.80               # [ASSUMPTION]
ETA_MOTOR = 0.78             # wire-to-shaft [ASSUMPTION]
HP_CHOICES = np.array([3, 5, 7.5, 10.0])
HP_WEIGHTS = np.array([0.20, 0.45, 0.25, 0.10])   # [ASSUMPTION]

# IEEE C57.91 distribution-transformer parameters (typical values, ASSUMPTION)
DTO_R, DH_R, LOSS_RATIO, N_EXP, M_EXP, TAU_TO = 55.0, 25.0, 5.0, 0.8, 0.8, 3.0


def powerflow(P, Q, d, rating_kva, vsrc_ll):
    """P,Q: [E,N] 3-phase W/var at pump nodes ordered by distance d (km).
    Returns node line-line voltage [E,N], DT current [E], variable loss W [E]."""
    E, N = P.shape
    zbase = VNOM ** 2 / (rating_kva * 1000.0)
    zdt = (0.0175 + 1j * 0.036) * zbase            # 4% impedance, ~1.1 kW cu loss @63kVA
    seg = np.diff(np.concatenate([[0.0], d]))
    zseg = (R_KM + 1j * X_KM) * seg
    vs = vsrc_ll / math.sqrt(3)
    V = np.full((E, N), vs, dtype=complex)
    Sph = (P + 1j * Q) / 3.0
    for _ in range(40):
        Vc = np.where(np.abs(V) < 0.3 * vs, 0.3 * vs, V)
        I = np.conj(Sph / Vc)
        Ibr = np.cumsum(I[:, ::-1], axis=1)[:, ::-1]
        Vbus = vs - zdt * Ibr[:, 0]
        Vn = Vbus[:, None] - np.cumsum(zseg[None, :] * Ibr, axis=1)
        V = 0.5 * V + 0.5 * Vn                      # damping for start-event stability
    I = np.conj(Sph / np.where(np.abs(V) < 0.3 * vs, 0.3 * vs, V))
    Ibr = np.cumsum(I[:, ::-1], axis=1)[:, ::-1]
    loss = 3 * ((np.abs(Ibr) ** 2) @ zseg.real + np.abs(Ibr[:, 0]) ** 2 * zdt.real)
    return np.abs(V) * math.sqrt(3), np.abs(Ibr[:, 0]), loss


def ageing_hours(K, t_amb_mean):
    """K: [NS] per-unit load current. 3-day spin-up, return ageing-equivalent hours on last day
    and peak hot-spot."""
    amb = t_amb_mean + 6.0 * np.sin(2 * np.pi * (np.arange(NS) * STEP_H - 9) / 24.0)  # peak ~15:00
    dto = 0.0
    faa_sum, hs_max = 0.0, 0.0
    for day in range(3):
        faa_sum = 0.0
        for t in range(NS):
            ult = DTO_R * ((K[t] ** 2 * LOSS_RATIO + 1) / (LOSS_RATIO + 1)) ** N_EXP
            dto += (ult - dto) * (1 - math.exp(-STEP_H / TAU_TO))
            hs = amb[t] + dto + DH_R * K[t] ** (2 * M_EXP)
            faa_sum += math.exp(15000 / 383.0 - 15000 / (hs + 273.0)) * STEP_H
            hs_max = max(hs_max, hs)
    return faa_sum, hs_max


def draw_cluster(rng):
    n = int(rng.integers(5, 15))
    hp = rng.choice(HP_CHOICES, size=n, p=HP_WEIGHTS)
    kva = hp * 0.7457 / ETA_MOTOR / PF_PUMP
    return dict(
        n=n, kva=kva,
        rating=float(next(r for r in (25.0, 63.0, 100.0, 160.0, 250.0) if r >= 0.7 * kva.sum())),
        L=float(rng.uniform(0.2, 0.9)),
        hrs=np.minimum(rng.uniform(2.5, 5.5, size=n) * HRS_SCALE, 7.5),          # required daily pumping hours [ASSUMPTION, peak-season]
        vp=float(rng.uniform(0.92, 1.02)),          # HT-side voltage at DT, pu of 11 kV [ASSUMPTION]
        amb=float(rng.uniform(28, 38)),
        auto=rng.random(n) < AUTO_FRAC,                  # pumps with auto-restart starters [ASSUMPTION]
        comply=rng.random(n),
        off=rng.exponential(60 / 5.0, size=n),      # manual start offset, mean 60 min [ASSUMPTION]
    )


def baseline_starts(c, mask):
    h = np.round(c["hrs"] * 12).astype(int)
    s = np.where(c["auto"], 0, np.minimum(np.round(c["off"]).astype(int), W - h))
    return s, h


def choreograph(c, fixed_mask, base_s, h):
    """Greedy + coordinate-descent minimisation of sum(L^2)+0.5*sum(M^2); fixed_mask pumps keep base_s."""
    d = c["d"]
    dn = d / d.mean()
    S = c["kva"]
    Lb = np.zeros(W); Mb = np.zeros(W)
    for i in np.where(fixed_mask)[0]:
        Lb[base_s[i]:base_s[i] + h[i]] += S[i]
        Mb[base_s[i]:base_s[i] + h[i]] += S[i] * dn[i]
    s = base_s.copy()
    free = np.where(~fixed_mask)[0]
    order = free[np.argsort(-(S[free] * h[free]))]
    placed = []

    def best(i, L, M):
        bs, bc = 0, 1e18
        for st in range(0, W - h[i] + 1):
            sl = slice(st, st + h[i])
            cost = np.sum((L[sl] + S[i]) ** 2 - L[sl] ** 2) + 0.5 * np.sum((M[sl] + S[i] * dn[i]) ** 2 - M[sl] ** 2)
            if cost < bc:
                bc, bs = cost, st
        return bs

    for i in order:
        st = best(i, Lb, Mb)
        s[i] = st
        Lb[st:st + h[i]] += S[i]; Mb[st:st + h[i]] += S[i] * dn[i]
    for _ in range(3):
        for i in order:
            st = s[i]
            Lb[st:st + h[i]] -= S[i]; Mb[st:st + h[i]] -= S[i] * dn[i]
            st = best(i, Lb, Mb)
            s[i] = st
            Lb[st:st + h[i]] += S[i]; Mb[st:st + h[i]] += S[i] * dn[i]
    return s


def evaluate(c, s, h, choreo_mask, solar):
    n = c["n"]; d = c["d"]; kva = c["kva"]
    on = np.zeros((W, n), bool)
    for i in range(n):
        on[s[i]:s[i] + h[i], i] = True
    Pn = kva * PF_PUMP * 1000.0
    Qn = kva * math.sqrt(1 - PF_PUMP ** 2) * 1000.0
    P = on * Pn[None, :]; Q = on * Qn[None, :]
    vsrc = 433.0 * c["vp"]
    Vll, Idt, loss = powerflow(P, Q, d, c["rating"], vsrc)
    irated = c["rating"] * 1000 / (math.sqrt(3) * VNOM)
    K = np.zeros(NS); K[W0:W0 + W] = Idt / irated
    # no-load and standby state is the same for both policies, so only variable ageing differs
    age, hs = ageing_hours(K, c["amb"])
    pump_kwh = P.sum() / 1000.0 * STEP_H
    loss_kwh = loss.sum() / 1000.0 * STEP_H
    vpu = Vll / VNOM
    uv_hours = float(((vpu < 0.90) & on).sum() * STEP_H)
    vmin = float(np.where(on, vpu, 9).min())
    # motor-start dips: auto-restart group starts together, everyone else singly (choreographed starts are staggered >=30 s)
    events = {}
    for i in range(n):
        key = (int(s[i]), "grp") if (c["auto"][i] and not choreo_mask[i] and s[i] == 0) else (int(s[i]), i)
        events.setdefault(key, []).append(i)
    ev_list = list(events.values())
    Pe = np.zeros((len(ev_list), n)); Qe = np.zeros((len(ev_list), n))
    for e, grp in enumerate(ev_list):
        st = s[grp[0]]
        run = (s < st) & (st < s + h)
        run[grp] = False
        Pe[e] = run * Pn; Qe[e] = run * Qn
        for j in grp:
            Pe[e, j] = 6 * kva[j] * 0.3 * 1000.0
            Qe[e, j] = 6 * kva[j] * math.sqrt(1 - 0.09) * 1000.0
    Ve, _, _ = powerflow(Pe, Qe, d, c["rating"], vsrc)
    dips = 0
    vstart_min = 9.0
    for e, grp in enumerate(ev_list):
        v = Ve[e, grp].min() / VNOM
        vstart_min = min(vstart_min, v)
        if v < 0.85:
            dips += 1
    pel = (P.sum(axis=1) / 1000.0)
    sol = solar * pel.sum() / solar.sum()
    cover = float(np.minimum(pel, sol).sum() / pel.sum())
    return dict(peakK=float(K.max()), hrs_over=float((K > 1.0).sum() * STEP_H), age=age, hs_max=hs,
                loss_pct=100 * loss_kwh / pump_kwh, uv_hours=uv_hours, vmin=vmin,
                bad_starts=dips, vstart_min=vstart_min, solar_cov=cover, pump_kwh=pump_kwh,
                loss_kwh=loss_kwh,
                K_win=[round(float(x), 4) for x in K[W0:W0 + W]])


def main(n_clusters=600, seed=7):
    rng = np.random.default_rng(seed)
    hh = np.arange(W0, W0 + W) * STEP_H
    solar = np.clip(np.sin(math.pi * (hh - 6.5) / 11.5), 0, None) ** 1.3
    comp_levels = [0.3, 0.6, 0.9, 1.0]
    recs = []
    for k in range(n_clusters):
        c = draw_cluster(rng)
        c["d"] = np.sort(rng.uniform(0.05, c["L"], size=c["n"]))
        base_s, h = baseline_starts(c, None)
        none = np.zeros(c["n"], bool)
        rec = {"cluster": k, "n": c["n"], "rating": c["rating"],
               "load_ratio": float(c["kva"].sum() / c["rating"]),
               "mean_ratio": float((c["kva"] * h / 12).sum() / W * 12 / c["rating"]),
               "baseline": evaluate(c, base_s, h, none, solar)}
        for lvl in comp_levels:
            cm = c["comply"] < lvl
            s = choreograph(c, ~cm, base_s, h)
            rec[f"c{lvl}"] = evaluate(c, s, h, cm, solar)
        recs.append(rec)
        if (k + 1) % 100 == 0:
            print(f"  {k + 1}/{n_clusters}", file=sys.stderr)
    return recs, comp_levels


def summarise(recs, levels):
    def agg(keyf, sel=lambda r: True):
        rs = [r for r in recs if sel(r)]
        return rs
    out = {}
    for name in ["baseline"] + [f"c{l}" for l in levels]:
        rs = recs
        out[name] = dict(
            clusters=len(rs),
            median_peakK=float(np.median([r[name]["peakK"] for r in rs])),
            median_hrs_over=float(np.median([r[name]["hrs_over"] for r in rs])),
            age_total=float(sum(r[name]["age"] for r in rs)),
            loss_kwh=float(sum(r[name]["loss_kwh"] for r in rs)),
            pump_kwh=float(sum(r[name]["pump_kwh"] for r in rs)),
            uv_hours=float(sum(r[name]["uv_hours"] for r in rs)),
            bad_starts=float(sum(r[name]["bad_starts"] for r in rs)),
            median_vmin=float(np.median([r[name]["vmin"] for r in rs])),
            solar_cov=float(np.mean([r[name]["solar_cov"] for r in rs])),
        )
    return out


if __name__ == "__main__":
    nc = int(sys.argv[1]) if len(sys.argv) > 1 else 600
    recs, levels = main(nc)
    summ = summarise(recs, levels)
    with open(sys.argv[2] if len(sys.argv) > 2 else "results.json", "w") as f:
        json.dump(dict(summary=summ, records=recs), f)
    b = summ["baseline"]
    print(f"{'policy':10} {'peakK':>6} {'h>100%':>7} {'ageing':>8} {'loss%':>7} {'UVh':>8} {'badStarts':>10} {'solar':>6}")
    for name, v in summ.items():
        print(f"{name:10} {v['median_peakK']:6.2f} {v['median_hrs_over']:7.2f} "
              f"{v['age_total'] / b['age_total']:8.3f} {100 * v['loss_kwh'] / v['pump_kwh']:7.2f} "
              f"{v['uv_hours'] / max(b['uv_hours'], 1e-9):8.3f} {v['bad_starts'] / max(b['bad_starts'], 1e-9):10.3f} "
              f"{v['solar_cov']:6.3f}")
