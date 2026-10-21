# LevelField: solution write-up

*Challenge 01: Sustainable Agriculture (with a feeder-reliability angle).*
Every number is traced in `research/evidence_register.md` (E-codes) or `04_simulation_report.md`.

## 1. The problem, in Indian terms

Outside Telangana, farmers get 8-10 hours of agricultural power a day (E1). Supply is rationed and unreliable, so most pumps carry **auto-starters** that switch the pump on the moment power returns (E3). The effect is predictable: when the window opens, every pump on a transformer starts together.

Rural agricultural transformers are sized assuming not everyone runs at once, and they do. The consequences documented in the literature:
- Distribution-transformer failures of 11-13% a year in Telangana, and 15-17% in agriculture-heavy rural circles, with long repair delays (E2).
- Low voltage at the tail end, which raises motor current and losses.
- Feeder solarisation (PM-KUSUM Component C) adds a new load-matching question, and Down To Earth lists "feeder-level load planning" as a needed fix (E13).

DISCOMs already know the problem exists. MSEDCL's own circular limits daytime supply "duly considering constraints of transformer loading, line loading" and staggers whole feeders (E9). **What nobody appears to do is stagger individual pumps inside one transformer cluster.** (I found no pilot; that is absence of evidence, not proof.)

## 2. The idea

**Same water, different timing.** LevelField gives every pump on a transformer a start time and session length inside the supply window, so the transformer sees a flat load instead of a spike. Each farmer's pumping hours do not change.

Three design rules make it fit Indian conditions:

1. **Two-tier delivery, no smartphone needed.**
   - *Tier 1, advisory:* a voice call or WhatsApp voice note in the local language: "Your turn: 9:40 to 12:10." Mobile use is near-universal among rural young adults (96.8% of 15-29 year-olds, E16), and a voice message needs no literacy.
   - *Tier 2, enforced:* where a cluster is badly overloaded, use the GSM mobile starter many farmers already buy (Rs 3,000-6,000 per unit, E15) with a schedule feature, so the slot happens automatically.
2. **Two constraints, not one.** Slots respect the *transformer* (do not exceed rating) and the *well*: in many areas groundwater supports only a few hours of continuous pumping before it needs to recover (E4). Sessions are split with rest gaps, so the schedule works with the aquifer instead of ignoring it. *(Design feature; the simulation does not model hydrology.)*
3. **Fair by construction.** Tail-end pumps get early, high-voltage slots on a rotating basis so the same farmer is not always last. Slot order rotates daily.

The DISCOM sees a dashboard that ranks transformers by overload hours and shows the effect of slotting on voltage and losses.

## 3. How it connects to what already exists

| Existing programme | How LevelField fits |
|---|---|
| MSEDCL staggered feeder schedules (E9) | Adds the missing last level: pumps within a feeder's transformers |
| PM-KUSUM Component C feeder solar (E7, E13) | Aligns pump energy to the solar bell: modelled coincidence 66% to 90% |
| RDSS DT metering (E10) | DT meters give the overload signal where they exist (only 42% of DTs metered; 32% rural), so Tier 1 works from pump registers plus a sample of meters |
| Existing GSM starters (E15) | Tier 2 reuses them rather than adding hardware |

## 4. What we claim, and what we do not

Modelled in a Monte-Carlo physics simulation (details in `04_simulation_report.md`):

| Light-use base case (pumps run about 4 hours a day), 60% of farmers comply | Result |
|---|---|
| Clusters overloaded at peak | 58% to 16% |
| LT line + transformer losses | 8.5% to 5.4% of pump energy |
| Undervoltage pump-hours | -67% |
| Energy saved | ~180 kWh per pump-year |

**These are simulation results, not field results, and they depend heavily on how much of the supply window pumps already use.** At about 5.6 hours a day the saving falls to about 70 kWh per pump-year and overloaded clusters only go from 62% to 57%; at 6.5 hours or more it is near zero for overload and about 15-35 kWh. The MSEDCL Agricultural Consumption Working Group (2020) estimates about 1,465 pump hours a year, but gives no hours per pumping day, so we cannot place the real fleet on this scale. The defensible planning range is **15-190 kWh per pump-year, with the central value near the low end**. Detail in `04_simulation_report.md`.

If applied to every electric pump in India (1.8-2.2 crore, from E6 and E11), that is a **ceiling of roughly 0.3-4.2 TWh and 0.2-3 Mt CO2 a year**, not a forecast. Rollout would only ever reach a fraction.

We do **not** claim: water saved, yield gains, or a specific reduction in transformer failures. We show failure avoidance only as a sensitivity (1-5 percentage points a year, depending on how much of failure is overload-driven, which no source we found establishes).

## 5. Risks

| Risk | Mitigation |
|---|---|
| Farmers distrust slots because supply has been unreliable | Start where the DISCOM guarantees the window; use Tier 2 for enforcement; publish slot-hit statistics |
| Gains vanish in peak season | Report seasonally; target clusters that are overloaded *even at high demand* |
| DISCOM does not adopt | Offer a free read-only overload map first; pilot with one division |
| Energy value per pump is small (Rs 320-760 a year at Rs 4/kWh) | Do not put a Rs 3-6k device on every pump; use Tier 1 widely, Tier 2 only on the worst clusters |
| Pump-level data does not exist | Pump register built from DISCOM connection records plus farmer self-registration by missed call |
