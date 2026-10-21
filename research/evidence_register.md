# Evidence register

The numbered, link-complete reference list is in `docs/08_research_and_references.md`. This file keeps the finer-grained E-codes used in the working documents.

Every number used anywhere in LevelField's documents comes from this table or is labelled ASSUMPTION.

Confidence labels:
- **READ**: I opened the primary document and read the sentence myself.
- **SECONDARY**: read on a secondary page (news, study guide) that cites the primary source.
- **SNIPPET**: seen only in a web-search result summary. Search summaries were truncated and sometimes garbled. Re-check before putting it in front of judges.
- **ASSUMPTION**: a modelling choice, not a fact.

## A. Facts the idea rests on

| # | Fact | Confidence | Source |
|---|---|---|---|
| E1 | Outside Telangana, agricultural supply is restricted to 8-10 hours a day. Telangana moved from 7 h (2014) to 9 h (2016) to 24x7 (2018). | READ | [Prayas, Telangana 24x7 note (Apr 2020)](https://energy.prayaspune.org/images/pdf/ts_agri_supply.pdf) |
| E2 | Annual distribution-transformer (DT) failure rate was ~11-13% in Telangana in 2015-17, and 15-17% in rural circles with many agricultural connections (Mahbubnagar, Medak, Siddipet, Warangal). Farmers also report long repair times. | READ | same Prayas note, p.2-3 (DISCOM ARR filings) |
| E3 | Because supply was unreliable, most agricultural pumps use auto-starters that switch the pump on whenever power is available. | READ | same Prayas note, p.3 |
| E4 | In much of Telangana, groundwater supports only a few hours of continuous pumping, after which wells need hours to recharge. | READ | same Prayas note, p.3 |
| E5 | 62% of Telangana farmers are marginal (<1 ha) and 24% small (1-2 ha). | READ | same Prayas note, p.4 |
| E6 | Maharashtra had ~43.6 lakh agricultural consumers in 2019, about 20% of the country's electric pump sets. | READ | [Prayas, Agriculture Solar Feeders in Maharashtra (Apr 2021)](https://energy.prayaspune.org/images/pdf/maharashtra_solarfeeder_1.pdf) |
| E7 | Reference pump: 5 hp (3.73 kW), 1,583 h/yr (MERC-approved), 5,905 kWh/yr. One MW of feeder solar supports ~350 such pumps. Daytime supply is 8-10 h between 8 a.m. and 6 p.m. | READ | same Prayas Maharashtra note, p.1, 4 |
| E8 | Feeder-solar tariff discovered ~Rs 3.11/kWh vs MSEDCL average power-purchase cost ~Rs 4/kWh (2021). | READ | same |
| E9 | MSEDCL circular (31 Jul 2026): provide 8 h of daytime 3-phase supply "wherever technically feasible, duly considering constraints of transformer loading, line loading, EHV limitations"; feeders on a substation get a "suitably staggered schedule" between 07:30 and 18:00. | READ | [MSEDCL circular, 31.07.2026](https://www.mahadiscom.in/wp-content/uploads/2026/07/Letter-to-field_AGLM-time-Sch_Aug-2026.pdf) |
| E10 | CEA data (March 2024): 1.51 crore DTs; only 42% metered (urban 69%, rural 32%); 88 lakh unmetered. RDSS sanctioned ~51 lakh DT meters. Agricultural consumer metering 48%. 99% of 2.5 lakh 11 kV feeders are metered. | SECONDARY (Prayas summary of CEA report) | [Prayas, "Metering the progress" (Jan 2025)](https://energy.prayaspune.org/power-perspectives/metering-the-progress) |
| E11 | 6th Minor Irrigation Census (2017-18): 2.314 crore irrigation schemes; 94.8% groundwater; electricity powers 76% of sources (70% in 2017, 56% in 2011). | SECONDARY | [Vajiram summary of the census](https://vajiramandravi.com/current-affairs/minor-irrigation-census/); PIB release id 1952939 returned HTTP 403, so the primary was not read |
| E12 | Agriculture used 23% of electricity sold in 2011-12 and contributed 7% of revenue. (Old data, kept only as context.) | READ (on isignal mirror of IndiaSpend) | [IndiaSpend](https://www.isignal.in/how-agriculture-consumes-23-of-indias-electricity-picks-7-of-tab-96206) |
| E13 | Solar feeders raise concerns about reverse power flow, voltage fluctuation and transformer stress; "feeder-level load planning" is one of the proposed technical fixes. | READ | [Down To Earth, PM-KUSUM 2.0](https://www.downtoearth.org.in/energy/solarising-farms-stressing-grids-what-are-the-challenges-for-pm-kusum-20) |
| E14 | All-India CO2 grid emission factor FY2024-25: 0.710 tCO2/MWh. | SNIPPET (several consistent results) | CEA CO2 Baseline Database v21.0 |
| E15 | GSM mobile pump starters retail for ~Rs 3,000-6,000 (IoT versions Rs 10,500-15,000). | SNIPPET (seller listings, not adoption data) | IndiaMART / Agrianic listings |
| E16 | 96.8% of rural persons aged 15-29 used a mobile phone in the last three months (2025). | SNIPPET | PIB, Comprehensive Modular Survey: Telecom 2025 |
| E17 | New 63 kVA oil-immersed DTs list at roughly Rs 0.6-1.25 lakh; a Gujarat DISCOM paper cites Rs 2-3 lakh per failed DT for repair/replacement. | SNIPPET (weak) | TradeIndia listings; Gujarat DISCOM failure analysis |

## B. Things I could NOT confirm, and what this means

| Gap | Consequence |
|---|---|
| Share of DT failures caused by overload or thermal stress | The only cause breakdown I saw was a paywalled Mercom headline claiming moisture ingress causes 90% of failures. The failure-avoidance benefit is therefore a **sensitivity range (10-30% overload share)**, not a headline number. |
| Pumps per agricultural DT in each state | Simulation draws 5-14 pumps per cluster. Prayas notes only that Telangana's new scheme connects four to five 5-hp pumps per 25 kVA DT. Needs a DISCOM data request. |
| Typical required pumping hours per day | Simulation uses 2.5-5.5 h (base) and x1.4 (peak season). Needs agronomic validation. |
| Share of pumps with auto-starters | Simulation uses 40% (sensitivity 10% and 70%). E3 says "most" in Telangana. |
| Any existing pilot of pump-level slotting inside a DT cluster | I found none. This is absence of evidence, not proof of novelty. MSEDCL does stagger feeders (E9). |
| National pump count | E6 implies ~2.2 crore (43.6 lakh / 20%). E11 implies ~1.8 crore (76% of 2.314 crore). Use 1.8-2.2 crore. |
| Mercom's "1.3 million DT failures a year" | Headline only; the article is behind a login. Do not quote it. |
| Water saved | Not measured anywhere. Not claimed. |

## C. Corrections to earlier messages in this session

- The earlier ranking cited "about 10% a year" DT failures from a search snippet. The READ source gives 11-13% (Telangana, 2015-17) and 15-17% (agricultural rural circles).
- "Agriculture about one-fifth of electricity" is unverified for today. The only READ figure is 23% in 2011-12.
- Earlier scores for N1 and N2 assumed a strong overload-to-failure link. The moisture-ingress headline weakens that, so LevelField does not use failure reduction as its headline.
