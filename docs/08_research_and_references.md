# Research summary and references

Numbers in square brackets, such as [1], match the source list at the end and the source keys on the deck slides.
Confidence labels: **READ** means I opened the document and read the sentence. **SECONDARY** means a secondary page citing the primary. **SNIPPET** means a search-result summary only, so re-check before relying on it. **METHOD** means a standard or technique applied, not a data source.

## 1. What the research established

### The problem
| Finding | Source | Confidence |
|---|---|---|
| Outside Telangana, farm power is restricted to 8-10 hours a day. Telangana went 7 h (2014), 9 h (2016), then 24x7 (2018). | [1] | READ |
| Most pumps carry auto-starters that switch on whenever power returns, because supply used to be unreliable. | [1] | READ |
| Distribution transformers (DTs) failed 11-13% a year in Telangana (2015-17), and 15-17% in rural, agriculture-heavy circles. Farmer groups report long repair times. | [1] | READ |
| In many areas groundwater supports only a few hours of continuous pumping and then needs hours to recover. | [1] | READ |
| 62% of Telangana farmers are marginal (under 1 ha) and 24% small (1-2 ha). | [1] | READ |
| Maharashtra had ~43.6 lakh agricultural consumers in 2019, about 20% of India's electric pump sets. | [2] | READ |
| MSEDCL's July 2026 circular limits daytime 3-phase supply to 8 hours "wherever technically feasible, duly considering constraints of transformer loading, line loading" and staggers feeders between 07:30 and 18:00. | [3] | READ |
| 1.51 crore DTs exist; only 42% are metered (urban 69%, rural 32%). RDSS sanctioned about 51 lakh DT meters. Agricultural consumer metering is 48%. | [4] | SECONDARY (Prayas summary of a CEA report, March 2024 data) |
| Feeder solarisation raises concerns about reverse power flow, voltage fluctuation and transformer stress, and lists "feeder-level load planning" as a fix. | [8] | READ |

### The pump-replacement lever (Stage 2)
| Finding | Source | Confidence |
|---|---|---|
| About 1.9 crore pump sets; BEE star-labelled pumps could save 30-40%; farmers lack an incentive to buy costlier efficient pumps; state farm-power subsidy above Rs 65,000 crore a year. | [5] | READ |
| Solapur pilot: 2,209 pumps replaced, ~6.1 million kWh a year saved (about 2,760 kWh per pump). HESCOM Karnataka: 590 pumps, 37% savings. BEE project reports covered ~20,000 pumps on 87 feeders. | [5] | READ |
| EESL programme cost per pump: about Rs 50,000 (Karnataka) to Rs 70,000 (Andhra Pradesh). Efficient pumps cost ~20% more than conventional ones. Programme was discontinued; BEE's performance-contracting pilots had "no large scale implementation". | [6] p.27-28 | READ |
| Earlier Nalgonda project (late 1990s): farmers refused lower-hp replacement pumps, so connected load and demand savings stayed negligible. | [6] p.24 | READ |
| EESL's own full-replacement claim: ~56 TWh and Rs 24,000 crore a year, 2 crore pumps. Named risks: split ownership among 2-3 family members, farmers reluctant to hand back old pumps. Treated as a promotional upper bound, not used for our numbers. | [7] | READ |
| Reference pump: 5 hp (3.73 kW), 1,583 hours a year, 5,905 kWh a year. Feeder-solar tariff ~Rs 3.11/kWh vs MSEDCL average power-purchase cost ~Rs 4/kWh (2021). | [2] | READ |
| Punjab's pay-farmers-to-save scheme had low enrolment (4.69%) and delayed payments; this is why the project drops that model. | [15] | SNIPPET |

### Supporting figures
| Finding | Source | Confidence |
|---|---|---|
| All-India grid emission factor FY2024-25: 0.710 tCO2/MWh. | [11] | SNIPPET |
| GSM mobile pump starters retail for about Rs 3,000-6,000 (seller listings, not adoption data). | [12] | SNIPPET |
| 96.8% of rural persons aged 15-29 used a mobile phone in the last three months (2025). | [13] | SNIPPET |
| Electricity powers 76% of irrigation sources (6th Minor Irrigation Census, 2017-18); 2.314 crore sources in total. | [9] | SECONDARY |
| Agriculture used 23% of electricity sold in 2011-12 (old; context only). | [10] | READ |

## 2. What we computed ourselves (not from a source)

| Result | Where | Note |
|---|---|---|
| Stage 1 simulation, 600 clusters: overloaded clusters 58% to 16%, losses 8.5% to 5.4%, undervoltage pump-hours -67%, ~180 kWh per pump-year at light use (about 4 hours a day); planning range 15-190 after the hours sensitivity. | `simulation/levelfield_sim.py`, `docs/04_simulation_report.md` | Physics model with stated assumptions; transformer ageing follows [16] |
| Transformer-meter verification: a 24% saving is estimated within about 5 points using 20 treated and 20 control transformers over 12 months. | `simulation/mnv_sim.py`, `docs/07_stage2_verified_replacement.md` | Difference-in-differences [17]; assumed noise levels |
| Economics: payback 4.5-12.7 years; first tranche of 10 lakh pumps saves 1.8-2.8 TWh, 1.3-2.0 Mt CO2, costs Rs 5,000-7,000 crore; ceiling 34-52 TWh. | `simulation/economics.py` | Computed from [2], [5], [6], [11] |

## 3. What we could not verify (and what the project therefore does not claim)

- **Share of transformer failures caused by overload.** A Mercom headline [14] says moisture ingress causes 90% of failures; the article is behind a login. No source gave an overload share, so failure avoidance appears only as a sensitivity range, never as a headline.
- **Pumps per agricultural transformer, required pumping hours, share of auto-starters.** Simulation assumptions, varied in sensitivity runs.
- **Water saved, yield, groundwater effects.** Not measured anywhere in our evidence. Not claimed.
- **Any existing pilot that slots individual pumps inside a transformer cluster.** None found; absence of evidence, not proof.
- **A DISCOM willingness to pay on verified transformer-level savings.** No source. Proposed, to be tested.
- **Pages that blocked access:** the PIB 6th Minor Irrigation Census release, the CEEW solarisation report, Business Standard's agriculture-electricity article. Their figures were not used.

## 4. Source list

| Key | Source |
|---|---|
| [1] | Prayas (Energy Group), *24 x 7 free agriculture supply: Lessons from Telangana's unique initiative*, Apr 2020. https://energy.prayaspune.org/images/pdf/ts_agri_supply.pdf |
| [2] | Prayas (Energy Group), *Agriculture Solar Feeders in Maharashtra*, Apr 2021. https://energy.prayaspune.org/images/pdf/maharashtra_solarfeeder_1.pdf |
| [3] | MSEDCL, Circular CE(PM&T)/LM/AgLM/8 Hrs Supply/25941, 31 Jul 2026. https://www.mahadiscom.in/wp-content/uploads/2026/07/Letter-to-field_AGLM-time-Sch_Aug-2026.pdf |
| [4] | Prayas (Energy Group), *Metering the progress* (summary of the CEA metering status report), 14 Jan 2025. https://energy.prayaspune.org/power-perspectives/metering-the-progress |
| [5] | IEA Policies Database, *Agricultural Demand Side Management (AgDSM) Programme* (BEE). https://www.iea.org/policies/7460-agricultural-demand-side-management-agdsm-programme |
| [6] | Shakti Sustainable Energy Foundation and MP Ensystems, *Agriculture Demand Side Management: New Delivery Mechanisms*, Jul 2018. https://shaktifoundation.in/wp-content/uploads/2018/10/Agriculture-DSM.pdf |
| [7] | T&D India, *AgDSM programme can help save Rs 24,000 crore annually* (EESL interview), 30 Jun 2018. https://www.tndindia.com/agdsm-programme-can-help-save-rs-24000-crore-annually/ |
| [8] | Down To Earth, *PM-KUSUM 2.0: can India's rural grids handle the next wave of farm solar?* https://www.downtoearth.org.in/energy/solarising-farms-stressing-grids-what-are-the-challenges-for-pm-kusum-20 |
| [9] | Vajiram & Ravi, summary of the 6th Minor Irrigation Census (2017-18). https://vajiramandravi.com/current-affairs/minor-irrigation-census/ |
| [10] | IndiaSpend, *How agriculture consumes 23% of India's electricity, picks 7% of the tab* (PFC data, 2011-12). https://www.isignal.in/how-agriculture-consumes-23-of-indias-electricity-picks-7-of-tab-96206 |
| [11] | Central Electricity Authority, *CO2 Baseline Database for the Indian Power Sector*, v21.0 (Dec 2025). https://cea.nic.in/wp-content/uploads/baseline/2025/12/User_Guide_V_21.0.pdf |
| [12] | IndiaMART seller listings, three-phase GSM mobile motor pump controller. https://www.indiamart.com/proddetail/three-phase-gsm-mobile-motor-pump-controller-25942330430.html |
| [13] | PIB / MoSPI, *Comprehensive Modular Survey: Telecom, 2025*. https://www.pib.gov.in/PressReleasePage.aspx?PRID=2132330 |
| [14] | Mercom India, *CEA steps in as distribution transformer failures hit 1.3 million a year*, 28 Nov 2025 (headline only; paywalled). https://www.mercomindia.com/cea-steps-in-as-distribution-transformer-failures-hit-1-3-million-a-year |
| [15] | ThePrint, *Low enrolment and farmers 'unpaid' in Punjab's 'Pani Bachao, Paise Kamao' scheme, but power saved*. https://theprint.in/india/low-enrolment-farmers-unpaid-in-punjabs-pani-bachao-paise-kamao-scheme-but-power-saved/772448/ |
| [16] | IEEE Std C57.91, *Guide for Loading Mineral-Oil-Immersed Transformers* (hot-spot and ageing method; applied from memory of the standard's equations, not fetched). |
| [17] | Difference-in-differences estimator, standard econometric method (no specific citation fetched). |
| [18] | Photo, irrigation pump set with borewell, Vrindavan, Uttar Pradesh, by Gannu03, CC BY-SA 4.0, Wikimedia Commons. https://commons.wikimedia.org/wiki/File:Agricultural_irrigation_pump_set_with_borewell,_Vrindavan,_Uttar_Pradesh,_India_02.jpg (slide 2) |
| [19] | Photo, three-phase distribution transformer, Bhoodha Ka Bas, by Chu86happychu, CC BY-SA 4.0, Wikimedia Commons. https://commons.wikimedia.org/wiki/File:Three_phase_distribution_transformer_Bhoodha_Ka_Bas.JPG (slide 7) |

Photos are used with attribution under CC BY-SA 4.0; cropped, not otherwise altered. If the deck is redistributed, keep the credits and the same licence for the photos.
