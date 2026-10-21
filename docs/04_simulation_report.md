# Simulation report: does choreographing pump start times help?

Code: `simulation/levelfield_sim.py` (model), `simulation/analyse.py` (statistics). Results: `simulation/results_*.json`, `simulation/headline_numbers.json`.
Reproduce: `cd simulation && python levelfield_sim.py 600 results_base.json && python analyse.py base` (about 1-2 minutes).

## Question
![Peak transformer load across 600 simulated clusters](figures/fig05_stage1_peak_histogram.png)

*Figure: where the 600 clusters peak, today vs LevelField. One simulated cluster's load curve is in [figures/fig01_cover_load_curve.png](figures/fig01_cover_load_curve.png).*


For the **same water** (same pump-hours per farmer per day), what changes if pump start times inside one transformer cluster are scheduled instead of bunched at the start of the supply window?

## Model

One Monte-Carlo draw = one agricultural LT cluster (one DT feeding a radial LT line).

| Element | Model |
|---|---|
| Cluster size | 5-14 pumps; 3 / 5 / 7.5 / 10 hp (20 / 45 / 25 / 10%). ASSUMPTION |
| Transformer | Smallest standard size (25, 63, 100, 160, 250 kVA) at least 0.7 x connected kVA, i.e. diversity-based planning. ASSUMPTION |
| LT line | 0.2-0.9 km radial, 0.55 + j0.30 ohm/km. ASSUMPTION |
| Supply | 8-hour window, 08:00-16:00 (E1, E7); HT-side voltage 0.92-1.02 pu. ASSUMPTION |
| Water demand | Each pump needs 2.5-5.5 h per day (base), x1.4 in "peak season", capped at 7.5 h. ASSUMPTION |
| Baseline behaviour | Auto-start pumps (40% base) all start when power returns (E3). Others start with an exponential offset, mean 60 min. ASSUMPTION |
| LevelField | Greedy + coordinate-descent scheduler minimising the sum of squared kVA load plus 0.5 x a tail-end-weighted load moment. Pumps that don't comply keep baseline start times. Compliance levels 30 / 60 / 90%. |
| Power flow | Radial backward/forward sweep; pumps are constant-power loads, so current rises as voltage falls. |
| Transformer ageing | IEEE C57.91 top-oil / hot-spot model, Arrhenius ageing factor at 110 C reference. |
| Start events | 6x rated kVA at power factor 0.3 (DOL). Bunched auto-starts are simultaneous. Choreographed starts are staggered. A "bad start" dips the starting motor's voltage below 0.85 pu. |
| Solar coincidence | Fraction of pump energy that falls under a bell-shaped solar profile sized to the same daily energy. A technical indicator only, not monetised. |

Calibration check before trusting results (base case, baseline policy): 58% of clusters exceed 100% transformer load at some point; median peak load 1.06 x rated; LT loss 8.5% of pump energy (10th-90th percentile 3.7%-14.2% in a 100-cluster run); median minimum voltage 0.90 pu. These sit inside the loss range quoted for rural feeders (10-20%) and the BIS tolerance of +6/-9%. A first run produced 69% losses; that was a bug in cluster sizing, fixed before any reported number.

## Results (600 clusters per scenario)

Base case, auto-start 40%, normal pumping hours. Loss-reduction intervals are 95% bootstrap over clusters. They capture sampling noise only, **not** assumption error.

| Metric | Baseline | LevelField, 60% comply | LevelField, 90% comply |
|---|---|---|---|
| Clusters overloaded (>100%) at peak | 58% | 16% | 11% |
| Median peak transformer load | 1.06 | 0.75 | 0.69 |
| LT losses (% of pump energy) | 8.5% | 5.4% | 5.3% |
| Loss reduction (percentage points) | n/a | 3.1 [2.9, 3.3] | 3.3 [3.1, 3.5] |
| Energy saved per pump-year (x 5,905 kWh) | n/a | 182 kWh | 193 kWh |
| Undervoltage (<0.90 pu) pump-hours | 100% | -67% [-71, -63] | -70% [-75, -66] |
| Starts dipping below 0.85 pu | 100% | -27% | -41% |
| Transformer ageing (relative to baseline) | 1.00 | 0.05 | 0.04 |
| Pump energy under the solar profile | 66% | 90% | 90% |

### Sensitivity: results depend heavily on how much slack farmers have

| Scenario (90% comply) | Overloaded clusters | Loss cut (pp) | kWh/pump-yr | Undervoltage cut | Ageing ratio |
|---|---|---|---|---|---|
| Base | 58% to 11% | 3.3 | 193 | -70% | 0.04 |
| **Peak season (x1.4 hours)** | 62% to 56% | **1.3** | **78** | **-24%** | **0.37** |
| Auto-start 70% | 60% to 10% | 4.0 | 233 | -75% | 0.03 |
| Auto-start 10% | 59% to 11% | 3.0 | 177 | -69% | 0.05 |

**Reading this honestly:**
1. When pumps must run most of the window (peak season), there is little room to rearrange. Overload barely changes and losses fall only 1.3 points. Any annual figure has to blend these seasons. After the hours-sensitivity runs below, the defensible range is **about 15-190 kWh per pump per year, with the central value near the low end**.
2. The ageing ratio is extremely steep because the Arrhenius factor is exponential. Read it as "overload hot-spot hours mostly disappear in the base case", not as "failures fall 96%".
3. The compliance result is monotone, but with the same slack. Even 30% compliance cuts overloaded clusters by about half (58% to 27%) in the base case.

### Added sensitivity: how heavily pumps use the window

Added 21 October 2026 after comparing the assumptions with the MSEDCL Agricultural Consumption Working Group report (2020), which estimates a norm of 1,093 kWh per HP per year, about 1,465 hours. Same code and seed, 600 clusters each, only `HRS_SCALE` changed. The first two rows reproduce the published runs exactly. Results files: `results_base.json`, `results_peakseason.json`, `results_hours1.7.json`, `results_hours2.0.json`. 60% compliance unless stated.

| HRS_SCALE | Mean hours per pump per day | Baseline overloaded | LevelField overloaded | Loss cut (pp) | kWh per pump-year | Undervoltage cut | Ageing ratio | At 90% compliance: overloaded / kWh |
|---|---|---|---|---|---|---|---|---|
| 1.0 (base) | 4.0 | 58% | 16% | 3.08 | 182 | 67% | 0.05 | 11% / 193 |
| 1.4 (peak season) | 5.6 | 62% | 57% | 1.15 | 68 | 21% | 0.43 | 56% / 78 |
| 1.7 | 6.5 | 62% | 62% | 0.46 | 27 | 7% | 0.72 | 62% / 33 |
| 2.0 | 7.0 | 62% | 62% | 0.21 | 13 | 3% | 0.87 | 62% / 16 |

Reading it:
- The scheduling gain falls steeply as pumps need more of the 8-hour window. Past about 6.5 hours a day there is little to rearrange.
- The 58% to 16% result describes light use (about 4 hours a day). It should always be stated with that condition.
- The report gives annual hours, not hours per pumping day, so the real fleet cannot be placed on this table. Treat it as somewhere between the 1.0 and 1.7 rows. The report's own survey finds most consumers pump 50-150 days a year; at 1,465 hours that would mean about 9.8 hours on a pumping day, which does not fit an 8-hour window, so the norm is probably inflated by mis-mapped load (the report warns of this).
- The kWh column scales loss percentage points by a fixed 5,905 kWh per pump-year (`analyse.py`), whatever the hours. It is a rough scaling, not a re-derived annual energy.
- Stage 2 (pump replacement) is not affected: a more efficient pump saves energy however the load is timed.

## Failure-avoidance (sensitivity only, not a headline)

Assumption: a fraction f of DT failures is attributable to overload/thermal stress, and that part scales with modelled ageing; the rest is unchanged. Baseline 16% a year (E2).

| f (ASSUMPTION) | Base case | Peak season |
|---|---|---|
| 10% | 1.5 pp fewer failures a year | 1.0 pp |
| 20% | 3.1 pp | 2.0 pp |
| 30% | 4.6 pp | 3.0 pp |

No source gives f. The only cause breakdown found claims moisture ingress is behind 90% of failures. Thermal cycling can pump moisture through free-breathing transformers, but I found no India study quantifying this link.

## Validity limits

- **No field data.** Everything is physics plus assumed distributions. A DISCOM pilot is the first thing to do.
- **Compliance is assumed, not measured.** Tier 2 hardware makes it enforceable. Tier 1 voice advice relies on trust.
- **No well-hydrology constraint** is modelled; recovery-aware split sessions are a design feature, not a result.
- **Single transformer cluster**; upstream 11 kV effects are ignored.
- **Fairness**: the objective weights tail-end pumps, but it has not been checked that every farmer gets equal slot quality over a season. Rotation rules in the architecture doc are intended to handle this.
