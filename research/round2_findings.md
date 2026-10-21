# Round 2: where is the biggest sourced benefit?

Question: is there a larger, better-evidenced lever than pump scheduling? Same rules as before: every figure is labelled READ, SECONDARY or SNIPPET (definitions in `evidence_register.md`).

## New evidence

| # | Fact | Confidence | Source |
|---|---|---|---|
| E18 | BEE's AgDSM programme: ~1.9 crore pump sets in India, 2.5-5 lakh added a year. Star-labelled efficient pumps could give 30-40% energy savings. Farmers have no incentive to buy costlier efficient pumps because tariffs are low; state agricultural subsidies exceed Rs 65,000 crore a year. | READ | [IEA policy database, AgDSM](https://www.iea.org/policies/7460-agricultural-demand-side-management-agdsm-programme) |
| E19 | Measured pilots: Solapur (Maharashtra) replaced 2,209 pumps and saved ~6.1 million kWh a year (about 2,760 kWh per pump, ~30%); HESCOM (Karnataka) replaced 590 pumps with 37% savings. BEE's project reports covered ~20,000 pumps on 87 feeders, saving potential 97 million kWh. | READ (same IEA page) | same |
| E20 | EESL claims ~56 TWh and Rs 24,000 crore a year if all ~2 crore grid-connected pumps were replaced. **This is the implementer's own claim, a full-replacement scenario with no stated method.** Named delivery risks: pump ownership split among 2-3 family members; farmers reluctant to hand back old pumps. | READ | [T&D India, EESL interview, Jun 2018](https://www.tndindia.com/agdsm-programme-can-help-save-rs-24000-crore-annually/) |
| E21 | A search summary gave BEE's national estimate as ~33 TWh at the meter and ~44 TWh at generation. | SNIPPET only | search result; verify before use |
| E22 | Punjab's Paani Bachao Paise Kamao paid farmers for electricity saved. Enrolment was 4.69% of eligible consumers across 12 districts; some farmers reported payment delays of months; participants cut consumption by up to ~20% (method unclear). | SNIPPET | [ThePrint](https://theprint.in/india/low-enrolment-farmers-unpaid-in-punjabs-pani-bachao-paise-kamao-scheme-but-power-saved/772448/), GKToday |
| E23 | All-India AT&C losses were 15.04% in FY2024-25 (15.97% in FY24). | SNIPPET (consistent across results) | [T&D India](https://www.tndindia.com/overall-atc-losses-of-distribution-utilities-improve-to-15-04-per-cent-in-fy25/) |
| E24 | Cold-store retrofit savings: 15-26% for best-practice technologies in one review; 30-40% in audits that optimised and repaired equipment; vendor claims of 25-38% are unreviewed marketing. | SNIPPET | AEEE, ScienceDirect; vendor blog excluded |

## What this means

1. **The largest sourced lever is pump efficiency, not scheduling.** Per pump, replacement saves about 2,760 kWh a year in the Solapur pilot (E19), against about 15-190 kWh for LevelField scheduling (80-190 when this was written; widened on 21 Oct 2026, see `docs/04_simulation_report.md`). If we trust the lower national estimate (E21), that is on the order of 33 TWh a year, ten times or more LevelField's ceiling of roughly 0.3-4.2 TWh. The EESL 56 TWh figure is a promotional upper bound.
2. **It already exists as a national programme** (since 2007, E18), so it is weak on originality. The open question is why it hasn't scaled. The sourced reasons are: no farmer incentive (E18), split ownership and reluctance to give up old pumps (E20), and unmetered pumps that make savings hard to verify. I could not read the 2018 Shakti report that analyses delivery models, so I have no sourced cost or payback figures for the replacement itself.
3. **Pay-farmers-to-save schemes have a poor record in the evidence I found.** Punjab's scheme had 4.69% enrolment and late payments (E22, snippet). That weakens my earlier "the earlier pay-farmers-to-save idea" idea (A1), which relied on this model.
4. **Earlier claim retracted.** I previously described LevelField's baseline for failures as ~10%. The READ figure is 11-13%, with 15-17% in agricultural circles (E2).

## A possible combined concept (not built)

Use LevelField's cheap, no-hardware layer first. It builds a pump-to-transformer register and a farmer channel, which is exactly the verification infrastructure AgDSM lacks. Then finance pump replacement for whole transformer clusters, with savings measured at the transformer meter instead of at each unmetered pump. This is a hypothesis. I found no source showing transformer-level measurement is accepted for payment, and only 42% of transformers are metered (E10).

Honest score for the combined concept on the same scale as `06_honest_scorecard.md`: Idea 7, Architecture 7, Impact 7 (sourced pilots, but delivery unproven), Feasibility 6 (financing and ownership barriers), Sustainability 8, giving roughly **70/100**. That is better than LevelField alone (about 63) but still under 80.

## Why 80 may be the wrong target

My scale gives 5 to "a typical strong entry" and reserves 9 for rare cases, so 80 needs 8s on nearly every criterion. I do not know how the judges calibrate. What matters for winning is ranking against other teams, and most will not have a sourced baseline, a simulation and a stated list of limits. Treat my scores as a guide to relative strength between ideas, not a prediction of the judges' number.
