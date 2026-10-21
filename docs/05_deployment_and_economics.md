# Deployment plan and unit economics

Benefit numbers come from `04_simulation_report.md`. Prices come from `research/evidence_register.md`. Anything else is marked ASSUMPTION.

## Unit economics, honestly

Value per pump per year, at the Maharashtra average power-purchase cost of Rs 4/kWh (E8):

| Benefit | Low | High | Basis |
|---|---|---|---|
| Avoided losses | 80 kWh = Rs 320 | 190 kWh = Rs 760 | Peak-season-weighted low; base-case high |
| Avoided DT failure, per pump on an 8-pump DT | Rs 125 | Rs 1,725 | 1.0-4.6 pp fewer failures a year x Rs 1-3 lakh per failure (E17), spread over 8 pumps. Depends on the unsourced overload-share assumption |
| **Total** | **~Rs 445** | **~Rs 2,485** | |

Cost side:

| Item | Cost | Source |
|---|---|---|
| Tier 1 (voice slots) | Not costed. Per-call telephony and platform cost not yet quoted | ASSUMPTION; get quotes |
| Tier 2 GSM starter | Rs 3,000-6,000 per pump | E15 (seller listings) |

Payback for a Tier 2 device on one pump:

| Device cost | At Rs 445/yr | At Rs 2,485/yr |
|---|---|---|
| Rs 3,000 | 6.7 years | 1.2 years |
| Rs 6,000 | 13.3 years | 2.4 years |

**Conclusion:** hardware on every pump does not pay for itself on the low case. The plan therefore (a) uses Tier 1 as the default, (b) places Tier 2 only on clusters that stay overloaded even at high demand, where failure avoidance is largest, and (c) lets farmers keep the starters they already own.

## Who pays

- **DISCOM or state (proposal):** an outcome fee funded from verified avoided losses and avoided transformer failures. No source confirms that any DISCOM would pay this way. The pilot must test it.
- **Farmers:** pay nothing for Tier 1. Tier 2 starters can be financed through the FPO or subsidised by the DISCOM, since the DISCOM captures most of the benefit.

## Where to start

Priority geographies are the states with large electric pump fleets, rationed windows and feeder-solar programmes:
- **Maharashtra**: ~20% of the country's electric pumps (E6), staggered 8-hour daytime windows already in force (E9), solar feeders operating (E7).
- **Telangana and Andhra Pradesh**: documented high DT failure and widespread auto-starters (E2, E3). Telangana runs 24x7 supply, which removes the window constraint, so start where windows exist.
- **Punjab and Haryana**: 8-hour supply windows reported (search results; not READ). Confirm before listing in an application.

Farmer profile: marginal and small farmers dominate (62% and 24% in Telangana, E5), so the voice channel must work for them. Crops are not assumed; pump hours are farmer-declared.

## Roadmap

| Phase | Months | What | Exit test |
|---|---|---|---|
| 0. Data | 0-3 | Request pump registers and DT ratings for one division; fit the model to real cluster sizes and hours; replace each ASSUMPTION in the simulation report | Model matches DISCOM's own failure counts within a stated tolerance |
| 1. Shadow mode | 3-6 | Compute slots, don't send them; compare against metered DT data where available | Predicted overload hours correlate with meter data |
| 2. Pilot | 6-12 | 50-100 DT clusters. Tier 1 everywhere, Tier 2 on the worst ~20%. Control group of matched DTs | Overload hours, tail-end voltage, DT failures vs control over one full season |
| 3. Scale | 12-36 | One more state; outcome-fee contract; hand operations to an FPO or ESCO | Slot-hit rate, avoided-loss invoice accepted by DISCOM |

## What to ask for

A letter of intent from one DISCOM division for Phase 0 data access. That single document would improve our feasibility and impact claims more than any further modelling.

## Open questions

- Telephony and platform cost per farmer per year.
- Does the DISCOM accept avoided-loss verification from sampled meters, given only 42% of DTs are metered (E10)?
- Do farmers accept a slot while supply is still unreliable?
