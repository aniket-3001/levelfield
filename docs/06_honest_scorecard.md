# Honest scorecard against the judging rubric

You asked for an idea that genuinely clears 80. **LevelField does not, on the evidence we have.** This file shows my scoring and what would change it. I scored on the same scale as earlier: 5 is a typical strong entry, 7 is clearly strong, 9 is rare.

| Criterion (weight) | Score /10 | Why |
|---|---|---|
| Problem understanding and idea quality (20%) | **7** | Grounded in sourced Indian practice (rationed windows, auto-starters, transformer failures). Pump-level slotting inside a transformer cluster, plus a well-recovery constraint, looks novel; I found no pilot, but absence of evidence is not proof. Docked because MSEDCL already staggers feeders, so the step is incremental. |
| Architecture and design (20%) | **7** | Clear tiers, low-hardware path, defined data model and control loop, physics-based optimiser. Not 8+ because DISCOM integration and the farmer trust loop are untested designs. |
| Impact and measurability (25%) | **5** | Measured against a stated baseline in simulation, with sensitivity. But gains are modest (15-190 kWh per pump-year, near the low end when pumps use most of the window; see the hours sensitivity in `04_simulation_report.md`), the national ceiling is roughly 0.3-4.2 TWh, and **no field data** exists. The failure-avoidance benefit depends on an overload share that no source supports. |
| Feasibility and affordability (20%) | **7** | Tier 1 needs no hardware; Tier 2 reuses Rs 3-6k commodity starters; read-only DISCOM integration. Docked because the energy value per pump (Rs 320-760 a year) can't fund hardware on its own, and the payer is a proposal. |
| Sustainability (15%) | **6** | Up to ~1-3 Mt CO2 a year ceiling; modest. Well-recovery-aware sessions could help groundwater, but that is not modelled or claimed. |

**Weighted total: 0.20x7 + 0.20x7 + 0.25x5 + 0.20x7 + 0.15x6 = 6.35, i.e. about 63 / 100.**

## Why it doesn't reach 80

- The 25%-weight criterion is Impact. A scheduling layer that saves a few percent of pump energy cannot score high on size of benefit without field proof.
- Research changed the picture: the only transformer-failure cause breakdown I found claimed moisture ingress behind 90% of failures. That weakened my main impact lever.
- The simulation answered the question honestly: gains are real but season-dependent.

## What would raise the score, in order of effect

| Action | Criterion lifted | Likely new total |
|---|---|---|
| Real pump and DT data from one division, replacing assumptions | Impact 5 to 6-7, Feasibility +1 | ~68-71 |
| DISCOM letter of intent | Feasibility 7 to 8 | +1.5 |
| A study showing overload share of DT failures (CPRI, or DISCOM failure logs by cause) | Impact | +1-2 if it is large |
| Field pilot with a control group | Impact to 7-8 | ~72-76 |

Even with all of these, I would expect **roughly 70-76**, not 80+. A score above 80 would need either far larger measured benefit (for example verified water savings across millions of hectares) or a very different idea. I did not find evidence for either in this research, and I'd rather say so than inflate the number.

## Honest comparison with earlier candidates

Earlier ranking scores (N1 at 71.5) assumed a strong overload-to-failure link and larger impact. After research those assumptions did not hold, so the same idea now scores lower. That is the correction, not a regression in the idea.

## Suggested next move when you wake

Pick one of:
1. **Submit LevelField** as it stands (honest, defensible, well-sourced, mid-60s).
2. **Search for a higher-impact idea** with the same evidence discipline. Candidates are those whose benefit scales with a large, sourced baseline and doesn't depend on behaviour change, for example a verification layer for savings or a DISCOM-side tool using meters that already exist. None are developed yet.
3. **Strengthen LevelField** by requesting data from a DISCOM division and re-running the model.


---

## Update after Stage 2 (verified, cluster-financed pump replacement)

See `docs/07_stage2_verified_replacement.md`. Scored on the same scale for the **two-stage** concept:

| Criterion (weight) | Stage 1 only | Two stages | Reason for change |
|---|---|---|---|
| Problem and idea (20%) | 7 | 7 | Stage 2 reuses a 2007 national programme; the new part is the delivery design (same-hp, whole-cluster, transformer-verified) |
| Architecture (20%) | 7 | 7 | Verification method simulated, but not field-tested |
| Impact (25%) | 5 | **7** | Pilots measured 30-40% savings (about 1,800-2,800 kWh per pump a year). Ceiling 34-52 TWh; 10-lakh-pump tranche 1.8-2.8 TWh |
| Feasibility (20%) | 7 | **6** | Payback 4.5-12.7 years, programme history of stalling, DT meters on only 42% of transformers |
| Sustainability (15%) | 6 | **8** | Up to 24-37 Mt CO2 a year ceiling; rebound risk noted |
| **Total** | **63** | **about 70** | 0.2x7 + 0.2x7 + 0.25x7 + 0.2x6 + 0.15x8 = 6.95 |

Still below 80, and I have no evidence that would justify more. What would move it: a DISCOM willing to finance one cluster tranche and accept transformer-level verification, and real cluster data to replace the noise assumptions.
