# Stage 2: verified pump replacement, financed cluster by cluster

Stage 1 (`01`-`06`) schedules pumps. Stage 2 adds the larger lever found in round 2: replacing inefficient pumps with BEE 5-star pumps. Sources are in `research/round2_findings.md` (E18-E24) and the Shakti 2018 AgDSM report (page numbers below, text extracted in `research/_shakti_agdsm_text.txt`).

## Why Stage 2, and why not just copy AgDSM
![Per-pump savings: swap vs slots](figures/fig06_stage2_swap_vs_slots.png)

![Transformer-meter verification accuracy](figures/fig07_transformer_verification.png)


AgDSM has run since 2007 (E18). Its measured pilots show 30-40% savings (E19), but it never scaled. The Shakti report records the reasons:
- Farmers refused to swap to a lower-hp pump, so connected load and demand saving barely changed, and the old three-phase network stayed as backup (p.24).
- Programme costs per pump were Rs 50,000 in Karnataka and Rs 70,000 in Andhra Pradesh. The EESL programme was discontinued, the report says, as the pace was not suited to meeting government targets (p.25, p.28).
- Delivery risks named by EESL: split ownership among family members; farmers reluctant to surrender old pumps (E20).
- Pilots under the BEE performance-contracting route produced reports but "no large scale implementation" (p.28).

**What LevelField adds** is the piece those programmes lacked, not another pump swap:
1. Stage 1 first builds the pump-to-transformer register and a farmer voice channel, and gives each cluster a measured load history.
2. Pumps are replaced **same-hp, whole cluster at a time**. This avoids the downsizing refusal that sank the Nalgonda project (p.24).
3. Savings are verified at the **transformer meter** against matched control transformers, so no pump needs its own meter.

## Can a transformer meter verify the saving? (simulation)

`simulation/mnv_sim.py`: monthly DT energy for treated and control clusters with seasonal swing, region-wide shocks, cluster-level autocorrelated noise and 20% missing readings. Savings are estimated by difference-in-differences against the same calendar months of the year before.

Treated clusters get a 30% pump saving (24% at the DT, since non-pump load is 20%). 12 post months, 20 treated and 20 control DTs:

| Case | Estimated saving (truth 24%) | 95% interval half-width | Estimate within 5 points of truth |
|---|---|---|---|
| Base noise | 23.5% | ±5.1 pp | 97% |
| Region noise 0.35 (was 0.20) | 22.9% | ±6.2 pp | 93% |
| Cluster noise 0.25 (was 0.12) | 23.3% | ±9.8 pp | 79% |
| Both noisier | 22.7% | ±10.3 pp | 75% |
| 40% of readings missing | 23.5% | ±6.1 pp | 95% |

How the answer depends on size and duration (base noise):

| Treated + control DTs | 3 months | 6 months | 12 months |
|---|---|---|---|
| 5 + 5 | ±16 pp | ±13 pp | ±10 pp |
| 20 + 20 | ±8 pp | ±7 pp | ±5 pp |
| 50 + 50 | ±5 pp | ±4 pp | ±3 pp |

**Rebound:** if farmers pump more because efficient pumps deliver more water (a real groundwater risk), the DiD estimate follows the *net* saving (18.0% vs truth 18.4% at 10% rebound; 12.5% vs 12.8% at 20% rebound). Paying on net kWh therefore removes the incentive to over-pump. The simulation does not say how large rebound will be.

**What this does and does not show.** It shows that if transformer-level monthly energy is available and noise is as assumed, a saving of this size is detectable with about 20 clusters and a year of data, and that a naive before/after (no control group) is much less reliable (spread 5-19 pp, see `naive` columns in `mnv_results.json`). It does **not** show that real noise is as assumed, that a DISCOM would accept this method for payment, or that DT meters exist where needed: only 42% of transformers are metered, 32% in rural areas (E10).

## Economics from sourced ranges (`simulation/economics.py`)

| Item | Low | High | Source |
|---|---|---|---|
| Saving per pump | 1,772 kWh/yr (30% of the 5,905 kWh reference pump) | 2,760 kWh/yr (Solapur measured) | E7, E18, E19 |
| Value at Rs 3.11-4.00 per kWh | Rs 5,500 | Rs 11,000 | E8 |
| EESL cost per pump | Rs 50,000 | Rs 70,000 | Shakti p.28 |
| **Simple payback** | **4.5 years** (Rs 50k, high saving, Rs 4) | **12.7 years** (Rs 70k, low saving, Rs 3.11) | computed |

Payback of 4.5-12.7 years is too long for farmers to fund and long even for DISCOMs. EESL's own claim is that savings exceed installed cost over the pump's useful life (p.28), which I could not check without a life figure. So the programme only works if financed by someone who captures the saving (the DISCOM or the state, which pays the subsidy; E18).

**National ceiling:** replacing all 1.9 crore pumps would save about **34-52 TWh and 24-37 Mt CO2 a year** (Rs 13,000-21,000 crore of power at Rs 4), at a capital cost of roughly Rs 95,000-133,000 crore. That is a ceiling extrapolated from one reference pump, not a plan. The 34 TWh end agrees with a BEE-style national estimate of ~33 TWh seen in a search summary (E21, unverified).

**A realistic first tranche:** 10 lakh pumps (the scale EESL itself targeted): 1.8-2.8 TWh, 1.3-2.0 Mt CO2 a year, capex Rs 5,000-7,000 crore.

## Role of Stage 1 inside Stage 2

| Need | Stage 1 provides |
|---|---|
| Know which pumps sit on which transformer | Pump and DT register |
| Reach farmers to explain the swap and collect consent from co-owners | Voice channel |
| Pick the right clusters | Overload ranking; swap first where transformers are overloaded and tail-end voltage is low |
| Prove the saving | Transformer-level time series and matched controls |
| Protect against groundwater rebound | Slots keep daily pump-hours within declared limits |

## Risks specific to Stage 2

| Risk | Status |
|---|---|
| Payback too long for any payer | Real: 4.5-12.7 years. Target clusters with the highest per-pump saving and overload cost first |
| Farmers refuse to give up old pumps | Documented (E20). Needs a swap-and-scrap rule and co-owner consent; not solved here |
| Rebound raises groundwater use | Net-kWh payment removes the incentive; actual size unknown |
| DT meters absent | Only 42% metered. Start in metered clusters or fit meters to treated and control clusters; meter cost is not in our numbers |
| Noise larger than assumed | Interval widens (see table). Pilot must estimate real noise first |
