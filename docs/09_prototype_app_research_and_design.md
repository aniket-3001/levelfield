# Prototype app: research and page-by-page design (DRAFT for discussion)

Status: ideation draft, not an approved design. Nothing here is built. Items marked **MY CALL** are my suggestions, not decisions you have made.

Confidence labels follow the project's rule: **READ** (I read the primary page or file), **SECONDARY** (read on a secondary page), **SNIPPET** (seen only in a search summary; verify before use), **MINE** (my own idea or inference).

---

## 1. What we are building, in one paragraph

One application with four doors: the **division engineer** (control room), the **village coordinator** (mobile, offline-tolerant), the **farmer** (no app: a phone call or WhatsApp voice note, plus an optional one-card web page opened from a QR code), and the **judges** (a guided tour and an evidence page). It is driven by a real hardware rig (four small pumps on a miniature "transformer") and by our simulations. Every number on every screen carries a data label so nobody can mistake a model for a measurement.

## 2. What we take from Vayu Labs (READ, from the cloned repo)

| Vayu Labs idea | Why it matters for us | LevelField version |
|---|---|---|
| Every number carries a mode chip: Live, Replay, Model, Measured (`Mode` enum in contracts) | Our biggest weakness is simulated data. Labelling turns it into a strength | **Simulated / Rig-measured / Imported / Field** chip on every number |
| Provenance record: source, station, distance, age, fetched-at | Shows "where from, how old" | Same, for sim run id, rig node id, CSV file, DISCOM feed |
| One headline answer first, detail one tap away ("Stats for nerds") | Calm, judge-friendly | "11 of 40 transformers overload today. Slotting fixes 9." |
| "Not sure" verdict with plain reasons | Honest | Transformer verdict: Flat / Spiky / Overloaded / Not sure (+ reasons) |
| Simulator with replay clock and sliders | Interactive proof | Compliance, season, auto-starter share sliders |
| "World" animated scene | Memorable | Animated cluster: pumps, line, transformer, load curve |
| Lens: canvas particles over a photo, driven by band, fixed unremovable label "Illustration based on air-quality data" | Visual hook | **Grid Lens** (section 6) |
| Watch: alert, wait for a tap, remind, escalate, kill switch default off, AI wording must contain only facts from the data | Directly reusable for overload alerts and farmer messages | Overload alert chain JE → AE → EE; farmer slot message with fact-check |
| Contracts package (Zod) + pure `core` + fixtures; each block runs with no cloud | Lets four people work in parallel | Same pattern |
| `dev-publisher` sends fake device readings over MQTT | Build the app before the rig works | `fake-rig` publisher with scenarios (spike, flat, brownout) |
| Guest-first, no accounts, data on device | Fewer barriers | Role picker, no login for demo; coordinator/engineer demo roles |
| Design rules: 3 taps, 44 pt targets, reduced motion, contrast 4.5:1 | Accessibility | Adopt unchanged |

## 3. New real-world finding: MSEDCL's own August 2026 schedule (READ)

I fetched and extracted MSEDCL's letter dated 31.07.2026 ([PDF](https://www.mahadiscom.in/wp-content/uploads/2026/07/Letter-to-field_AGLM-time-Sch_Aug-2026.pdf), ref CE(PM&T)/LM/AgLM/8 Hrs Supply/25941). Key points:

- 8 hours of 3-phase daytime supply to agricultural feeders, "suitably staggered" between **07:30 and 18:00** (07:30 and 17:30 for solarised substations).
- Instruction 4: the daytime schedule must be built so that **switching ON/OFF agricultural load in any 15-minute block does not exceed 50 MW**.
- Earlier circulars: daytime supply "duly considering constraints of transformer loading, line loading, EHV limitations".
- The annexure lists division-wise early-morning and 8-hour daytime slots for feeders where full daytime supply is not feasible.

Why it matters:
1. It is a real, current, citable source for the **supply window** our simulation assumed (we used 08:00-16:00).
2. The 50 MW per 15-minute cap shows the DISCOM already limits **step load at feeder and substation level**. LevelField is the same idea one level down: limit step load per transformer, per pump. This is a stronger framing for the pitch than "nobody staggers".
3. Caveat: my text extraction scrambled which time belongs to which division. View the PDF before quoting any single division's window.

## 4. Data and API sources

### 4.1 Live or static data the app can pull

| Need | Source | Cost / access | Label | Notes |
|---|---|---|---|---|
| Hourly weather, solar radiation, FAO-56 reference evapotranspiration (ET0) | [Open-Meteo](https://open-meteo.com/en/docs) | Free for non-commercial use, no key; CC BY 4.0 (credit required); self-hostable (AGPLv3) | **READ** ([pricing](https://open-meteo.com/en/pricing), [terms](https://open-meteo.com/en/terms)) | `et0_fao_evapotranspiration` and `shortwave_radiation` hourly. Free limits: 600 calls a minute, 5,000 an hour, 10,000 a day, 300,000 a month, counted per IP; shared hosts such as Vercel, Netlify and Render may be throttled sooner. Non-commercial examples include non-profit and educational use with no ads or subscriptions; hackathons are not mentioned, so ask info@open-meteo.com if unsure. **Call it from our own backend with caching, or self-host** |
| Solar irradiance history, any lat/lon | [NASA POWER API](https://power.larc.nasa.gov/docs/services/api/temporal/hourly/) | Free, no key | SNIPPET | `ALLSKY_SFC_SW_DWN`; use for the solar-coincidence indicator and as Open-Meteo backup |
| Supply windows | MSEDCL AgLM letters (above) | Public PDFs | READ | Monthly letter; hand-enter into a table |
| Groundwater depth | [India-WRIS](https://indiawris.gov.in/wris/#/groundWater), [CGWB data access](https://cgwb.gov.in/old_website/GW-data-access.html), [India Data Portal CKAN](https://ckandev.indiadataportal.com/dataset/groundwater) | Free download. **No official REST API found** | SNIPPET | Use as a static file for the village "aquifer" card |
| Pump and well counts | [6th Minor Irrigation Census, data.gov.in](https://www.data.gov.in/catalog/6th-minor-irrigation-census-data) | Free | SNIPPET | I did not open the files; unknown if electric-pump columns are included |
| Pump efficiency reference | Kerala Energy Management Centre BEE star lists: [submersible](https://keralaenergy.gov.in/images/pdf/bee_star/Submersible%20Pump%20Sets.pdf), [monoset](https://keralaenergy.gov.in/images/pdf/MONOSET%20PUMPS.pdf); [Kerala field study](https://keralaenergy.gov.in/files/Energy_Efficiency_study_of_Agriculture_Pump_sets.pdf) | Free PDFs | SNIPPET | Study reports a weighted average operating efficiency of **27.6%** for 150 existing pumps; lists may be dated. Official list is on beestarlabel.com |
| Transformer locations | [OpenStreetMap](https://wiki.openstreetmap.org/wiki/Tag:power=transformer) via Overpass | Free | **READ** | Geofabrik taginfo for India, data to 2026-10-20: `power=transformer` **5,782** (5,753 nodes, 29 ways); `power=pole` **15,055**; `transformer=distribution` **321**. India has about **1.51 crore** distribution transformers (CEA via Prayas, March 2024), so OSM holds well under 0.1% of them. [Open Infrastructure Map](https://openinframap.org/stats/area/India) shows only about 1,300 km of mapped lines below 52 kV. My own Overpass count (5,681, snapshot 2026-05-31) agrees. Conclusion: use DISCOM data or synthetic locations |
| National demand context | [data.gov.in monthly peak demand](https://www.data.gov.in/catalog/monthly-peak-demand-power) | Free | SNIPPET | [Vidyut Pravah](https://vidyutpravah.in/FAQ) has no public API found; scraping may breach its terms. Use only as context |
| Feeder-level analysis (Maharashtra) | [MSEDCL Agricultural Consumption Working Group final report, 2020](https://www.mahadiscom.in/wp-content/uploads/2020/07/32_11.03.2020_-Final_Report_AG-Working-Group.pdf) | Public PDF | **READ** | **Corrects my earlier "no feeder-level data" claim.** The WG analysed slot-wise AMR/MRI meter data (30-minute slots, 15-minute on a few feeders) for FY18-19 on a 502-feeder sample; 70 feeders had at least 90% data in all 12 months. The report publishes load-duration curves and summary tables, **not the raw per-feeder series** (I did not find an annexure listing them). Also in MERC Case 217 of 2024 filings (SNIPPET) |
| Consumer-end voltage, minute by minute | [Prayas ESMI](https://energy.prayaspune.org/our-work/article-and-blog/about-the-initiative); data on [Harvard Dataverse](https://doi.org/10.7910/DVN/CLLZZM) and watchyourpower.org | Free. **Licence CC0 1.0 (READ from the Dataverse API record, v2.0).** The description also asks for non-commercial, academic or research use, a clear acknowledgement of the source, and a note to esmi@prayaspune.org with any resulting publication; data is "as is" | **READ** | 14 files (2014-2019, about 150-240 MB each; the Jan-Jun 2019 file is CSV, the rest `.tab`). Columns: location, date, hour, Min 0-59; a reading of 0 means outage; missing means no data. A separate location file gives district, state, category (rural, town, mega city) and connection type. Over 400 locations, 23 states, minute-by-minute voltage. Measured at consumer sockets, **not at agricultural feeders or transformers**. One UP analysis used 82 rural monitors. Useful as real brown-out and sag shapes for the simulator |
| Real transformer-level meter data | **None public for India found** | n/a | SNIPPET | RDSS is metering distribution transformers, but I found no open DT load dataset. Do not claim one exists. The pilot fills this gap |
| Supply hours (state-level) | data.gov.in state-level annual averages, split rural/urban, 2018-2023 | Free | SNIPPET | No finer granularity found |

### 4.2 Third-party services

| Role | Option A (recommended, MY CALL) | Alternatives | Notes (label) |
|---|---|---|---|
| Outbound voice call with "press 1 / 2" | **Exotel** (Indian CPaaS): outbound call API, ExoML, DTMF, WAV play ([docs](https://developer.exotel.com/docs/voice-v1/overview)) | Twilio (trial limits and TRAI consent rules, [guidelines](https://www.twilio.com/en-us/guidelines/in/voice)); Plivo | Twilio is a poor fit: **READ** on Twilio's pages: trial accounts call verified numbers only (up to 5), voice is limited to the sign-up country, 75 minutes, 30 days; calls into India must come from non-Indian numbers; consent is required or TRAI treats the calls as unsolicited. Exotel: virtual-number KYC is quoted at about 24 working hours and DLT registration is a separate step (SNIPPET, from Exotel docs and a third-party blog). **Exotel publishes no voice rates** (its pricing FAQ gives structure only: pay-as-you-go or bundles, 18% GST on top, one-time activation plus monthly rental for dedicated numbers, trial credits that expire 15 days after sign-up). Third-party blogs quote roughly Rs 0.30-1.50 per minute and conflict, so get a quote. **Number series (READ, via SCC Online and MediaNama coverage of TRAI's July-August 2026 notes):** 140 is for promotional calls from all sectors; 1600 is for BFSI regulated entities and government-to-citizen calls; a new **1601 series is for service and transactional calls by utilities, including electricity distribution companies**, allotted directly to eligible entities, not intermediaries or aggregators. **Implication: slot calls to farmers are service calls that a DISCOM may need to place from its own 1601 number; a startup placing them through an aggregator may not qualify.** For the prototype, calls go to our own team's phones with consent. For the pilot, the DISCOM should own the calling identity. I did not find primary text on calling hours; a third-party blog says 9 am to 9 pm |
| WhatsApp voice note | WhatsApp Cloud API, `type: audio`, `voice: true`, upload media first ([audio docs](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/audio-messages), [service messages](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/send-messages)) | A BSP such as AiSensy | **READ (Meta docs).** Voice notes need `.ogg` with the OPUS codec, mono; max 16 MB; the play icon appears only for files of 512 KB or less, so keep notes short. A 24-hour window opens when the user messages or calls us and resets on each contact; inside it, audio and other service messages need no template; outside it, only pre-approved templates. Opt-in is required. **So the farmer must message or miss-call first, as I had inferred.** Pricing: see the verification log (rates are in Meta's rate cards, which I did not read) |
| Text to speech (Hindi, Marathi) | **Sarvam Bulbul** (**READ** on [Sarvam's models page](https://docs.sarvam.ai/api-reference-docs/getting-started/models): Bulbul v4 Flash is the latest model and covers Hindi and Marathi among 10 languages; v3 is the stable API default with 11. On the [pricing page](https://www.sarvam.ai/api-pricing), pay-as-you-go shows Rs 2.00 for V4 Flash and Rs 3.00 for V3; the table text came back garbled, but v3's Rs 3.00 matches the docs page's Rs 30 per 10,000 characters, so I read both as per 1,000 characters. Speech-to-text is about Rs 30 per hour (docs page). **Free credit is unresolved:** the docs page says Rs 100, a search result said Rs 1,000. Either way a demo needs a few hundred rupees at most) | **Bhashini** (free government platform, TTS/ASR/translation for 22 languages, [docs](https://bhashini.gitbook.io/bhashini-apis)); AI4Bharat IndicTTS (open source) | SNIPPET. Pre-render and cache the audio so the demo never depends on live TTS |
| Speech to text (farmer replies, "I need more water in the afternoon") | Sarvam Saarika or Bhashini ASR | AI4Bharat IndicWhisper (open source, self-hosted) | SNIPPET. Optional; DTMF works without it |
| LLM wording + guardrail + "ask the data" | Claude API | Any | Vayu's rule: every number in the reworded message must appear in the facts, else send the plain template |
| Live rig messaging | MQTT. Free managed broker: [HiveMQ Cloud serverless](https://www.hivemq.com/products/mqtt-cloud-broker/) (100 connections, 10 GB/month, TLS) | Mosquitto on a laptop | SNIPPET. Mosquitto on the demo laptop is the most reliable for the video |
| Maps | **MapLibre GL JS + [OpenFreeMap](https://github.com/hyperknot/openfreemap)** (no key) | Self-hosted PMTiles | SNIPPET |
| Engineer alerts | Telegram Bot API (what Vayu proved) | Email, SMS | Free. Sending off by default behind a kill switch, as in Vayu |
| Hosting | Static front end on Vercel/Netlify/Cloudflare Pages; API on any small host | AWS as Vayu | MY CALL: pick what the team already knows |

## 5. AI and ML: what is worth building, what is not

Ranked by value for the judges and honesty about data.

| # | Feature | Method | Data | Verdict |
|---|---|---|---|---|
| 1 | **Slot optimiser** | Existing greedy + coordinate descent on squared kVA and tail-end moment, constraints for well rest and fairness | Our simulator | **Core.** It is optimisation with physics, not a black box. Say so |
| 2 | **Next-day transformer load forecast** | Seasonal-naive baseline, gradient boosting, and zero-shot foundation models (Chronos, TimesFM) shown side by side in a "Model lab" page | Simulator output, rig logs, optionally the [Delhi hourly demand + weather set on IEEE DataPort](https://ieee-dataport.org/documents/multi-year-hourly-electricity-demand-and-weather-dataset-probabilistic-load-forecasting) for pre-training a generic shape (SNIPPET, details garbled; not transformer-level) | **Worth building.** Evidence on foundation models is mixed: one benchmark found zero-shot models solid out of the box but a tuned XGBoost model still better ([ML6 summary](https://github.com/samy101/time-series-foundation-models-for-load-forecasting) and related papers, SNIPPET). Showing the comparison honestly is the point |
| 3 | **Anomaly flags on DT readings** | Residual z-score or isolation forest on the forecast error | Rig + simulator | Cheap and useful: flags stuck meters, outages, and bad data before the verification step uses them |
| 4 | **Missed-slot risk** | Logistic regression on the slot-hit ledger: who is likely to miss, so Tier 2 goes to the right pumps | Simulated ledger, then rig/pilot | Build, but label "trained on simulated behaviour" |
| 5 | **Nameplate OCR in the Lens** | Photo of the transformer or pump plate → kVA, serial, hp, BEE star | Phone photos | **Real field value** (builds the register without DISCOM data entry). Use open-source OCR or a vision model, with a human confirm step. MINE |
| 6 | **Voice message wording and fact-check** | Template first; optional LLM rewording; reject if any number is not in the facts | Slot plan | Reuse Vayu's guard idea |
| 7 | **Farmer reply understanding** | ASR plus intent (change request, absent, problem) | Recorded Hindi/Marathi samples | Optional stretch |
| 8 | **Irrigation-need helper** | ET0 from Open-Meteo to suggest default pump hours | Open-Meteo | Optional. Our pitch does not claim water savings, so frame it as a default for "declared hours", never a saving |
| 9 | Satellite pump detection | n/a | n/a | **Do not build.** I found **no published work detecting irrigation pumps or borewells in India from imagery**; related papers map irrigated area ([example](https://www.mdpi.com/2072-4292/10/6/893)) or detect oil and gas wells and centre-pivot rigs elsewhere. That pumps are too small for free imagery is **my inference**, not a finding. Irrigated-area change is usable only as a demand proxy |

Honesty rule for all ML pages: show a **Model card** with training data, its label (Simulated / Rig / Imported), error metrics, and the line "not validated on field data".

## 6. The Lens, our version (Grid Lens)

Vayu's Lens is a canvas of particles over a camera view or photo, with particle count driven by the air-quality band and a fixed label that cannot be dismissed. Ours:

- **Grid Lens (camera or still photo of a transformer, pole, or our rig).**
  - Animated "current" particles flow along the visible line toward the transformer. Density follows the loading ratio K (peak kVA / rating).
  - In **Bunched** mode all particles surge together at the window start and a red ring pulses; in **LevelField** mode they spread evenly and the ring stays green.
  - A thermometer-style ageing glow on the transformer body follows hot-spot ageing from the model.
  - Fixed label, no close button, tested as Vayu does: **"Illustration based on [simulated | rig-measured] data"**.
  - On the rig, particle density can follow the live current from the INA219 sensors, so the Lens is driven by a real measurement in the demo.
- **Nameplate Lens.** Same camera; point at a transformer or pump plate; OCR fills the register form; the coordinator confirms.
- **Aquifer card (not a camera).** A village card showing depth to water level from CGWB data with its date and distance to the nearest well. Illustration, labelled.

## 7. Graphs and special visuals

| Visual | Where | What it shows | Data label |
|---|---|---|---|
| Load curve with rating line, Bunched vs LevelField | Transformer detail, Tour | The spike flattening | Sim / Rig |
| **Slot Gantt**: one lane per pump, coloured bars for sessions, rest gaps hatched | Planner, Coordinator | Who runs when; well rest visible | Plan |
| Stacked area of pump kW | Transformer detail | Contribution by pump | Sim / Rig |
| Voltage profile along the LT line, before/after | Transformer detail | Tail-end sag fixed | Sim / Rig |
| Peak-load histogram across 600 clusters | Simulator | 58% to 16% overloaded | Sim |
| Hot-spot temperature / ageing over the day | Transformer detail | Overload heat | Sim |
| Season scrubber (base to peak season) | Simulator | The honest drop to about 80 kWh | Sim |
| **DiD chart**: treated vs control monthly energy, gap shaded, interval bar | Prove | Verification at the transformer meter | Sim |
| Sample-size heat map (DTs × months → interval half-width) | Prove | Pilot design | Sim |
| Naive before/after vs DiD spread | Prove | Why controls matter | Sim |
| Money waterfall and payback tornado | Money | 4.5-12.7 years and what drives it | Sourced + computed |
| Fairness heat map (farmer × day, slot quality) | Planner | No one always last | Sim |
| Slot-hit rate trend | Coordinator, Engineer | Compliance over time | Rig / Sim |
| Live rig sparklines (V, I, per-pump state) | Rig page | Real measurement | Rig |
| Map of transformers coloured by peak load | Fleet | Where to act first | Sim / Imported |
| Forecast vs actual with interval | Model lab | Forecast quality | Sim / Rig |

When we build the charts, use the `dataviz` skill for colour and accessibility.

## 8. Page-by-page design

Navigation: a role picker at the top (Engineer, Coordinator, Farmer view, Judges). Each role has its own bottom or side tabs. Language toggle (English, Hindi, Marathi) on every page. A **mode chip** and a **Stats for nerds** drawer on every page.

### 8.1 Entry
- **P0 Welcome / role picker.** Four cards. One-line promise per role. A "Take the 3-minute tour" button for judges. A data-mode banner: "Demo data: simulated + live rig".

### 8.2 Division engineer (Control room), web, desktop-first
- **E1 Fleet (home).** Headline sentence; four KPI tiles (overloaded transformers today, projected overload hours after slotting, slot-hit rate, estimated kWh); map with transformers coloured by peak load; ranked list. Click goes to E2.
- **E2 Transformer detail.** Verdict chip with reasons (like Vayu's room verdict). Tabs: Load (curve + rating line), Pumps (Gantt), Voltage (profile), Ageing. Before/After toggle. "Why" panel in plain words. "Stats for nerds" drawer lists formulas and assumptions.
- **E3 Planner.** Pick date; window pre-filled from the MSEDCL-style schedule table; constraints (well rest minutes, fairness rotation); "Run optimiser" (instant, in browser); preview Gantt and load; "Approve and dispatch" sends calls/notes and, for Tier 2 nodes, SMS/MQTT schedules.
- **E4 Simulator.** Replay clock plus sliders (compliance 30/60/90%, season hours, auto-starter share, cluster size). Results panel mirrors `04_simulation_report.md`. Always labelled Model.
- **E5 Prove (verification).** Select treated and control transformers; DiD chart and interval; naive vs DiD; rebound slider; pilot-size calculator; export an "evidence sheet" (PDF/CSV) with every number's source.
- **E6 Money (Stage 2 planner).** Inputs: pumps, cost per pump (50-70k), saving per pump (1,772-2,760 kWh), tariff (3.11-4.00). Outputs: payback range, tranche capex, CO2, national ceiling, who finances. Tornado chart. Every default links to its source.
- **E7 Alerts.** Rules (e.g., forecast K above 1.0 for 2 hours), escalation chain JE, AE, EE with wait times, Telegram linking, alert log with acknowledgements, kill switch (off by default).
- **E8 Model lab.** Forecast comparison, anomaly flags, model cards.
- **E9 Data and trust.** Source table, freshness, assumptions list from the simulation report, CSV import for real transformer data, "what is simulated" list.

### 8.3 Village coordinator, mobile PWA, offline-tolerant
- **C1 Today.** "14 pumps on DT-0412". Slot-hit rate. List of pumps with state (Done / Running / Waiting / Missed). Big Call and Mark absent buttons.
- **C2 Pump detail.** Farmer name, hp, slot Gantt for the day, history, Request Tier 2 device, Request swap (Stage 2).
- **C3 Register.** Missed-call inbox (new farmers), Nameplate Lens to add a transformer or pump, GPS capture, confirm form.
- **C4 Problems.** Grievance flow: supply failed during slot, slot too late, pump fault. Logs the reason so the DISCOM sees it.
- **C5 Queue.** Offline actions waiting to sync. Plain "You are offline; this will send later".

### 8.4 Farmer (no app)
- **F1 Voice call script.** Under 20 seconds, Hindi/Marathi: slot, press 1 to accept, 2 to change; change asks one question about afternoon water. Pre-recorded TTS audio, cached.
- **F2 WhatsApp voice note.** Same script as Ogg/Opus; reply by voice or tap.
- **F3 "My slot" web card (optional).** Opened from a QR on the transformer or a link. One large card in the local language: today's slots, a Confirm button, nothing else. No login.
- **F4 Phone simulator (in the app, for judges).** Shows the call screen and the WhatsApp thread side by side so the video can show the farmer's experience without a real phone, plus a real-phone test for the demo.

### 8.5 Judges
- **J1 Guided tour.** Five steps matching the demo script: problem, bunched start on the rig, LevelField slotting, farmer call, verification and money. Each step highlights one number and its source.
- **J2 Rig live.** MQTT stream: per-pump state, current, voltage at transformer and tail, event log. A "Bunched / LevelField" switch drives the real rig. Mode chip: **Rig-measured**.
- **J3 Evidence.** Claims register: every claim, its number, label (Simulated / Rig / Sourced), source link, and confidence. Mirrors `research/evidence_register.md`.
- **J4 What we have not proven.** Plain list: no field data, compliance assumed, noise assumed, rebound size unknown, DT meters absent in 58% of transformers, payer unconfirmed.
- **J5 Reproduce.** How to rerun the simulations; link to the repository; the rig bill of materials and wiring photo.

## 9. Architecture sketch (MY CALL)

- **Front end:** React + TypeScript + Vite, PWA for the coordinator, optional Capacitor Android build (as Vayu did). Same stack Vayu used, so Harsh's experience carries over.
- **Core logic in TypeScript** (`@levelfield/core`): power flow, optimiser, DiD, economics as pure functions, so sliders react instantly and the app works offline. The Python simulation stays as the reference; golden fixtures test that both agree.
- **Backend:** small API (Python FastAPI keeps the existing sim code usable) with Postgres; endpoints for plans, slots, events, readings, alerts.
- **Rig link:** ESP32 nodes to MQTT; backend subscribes, stores readings, publishes slots.
- **Contracts:** one shared schema package (Zod, with Pydantic generated or mirrored) for slot, event, reading, verdict, provenance.
- **Fake rig:** a publisher with scenarios, so the app is finished before the hardware is.

## 10. Phasing for a month-plus build (MY CALL)

1. **Week 1:** contracts, core in TS, fake rig, Fleet and Transformer detail, rig wiring in parallel.
2. **Week 2:** Planner, Simulator, MQTT live, voice call and WhatsApp note working to a real phone.
3. **Week 3:** Prove, Money, Alerts, Coordinator PWA, Grid Lens.
4. **Week 4:** Judges section, Model lab, polish, accessibility pass, demo rehearsal.
5. **Buffer:** recording, deck (max 15 slides), screenshots zip, repository clean-up.

## 11. Risks and honest limits

- **Telecom setup time** (KYC, DLT, WhatsApp template approval) can take days. Start in week 1.
- **Scope.** This is a lot. Cut order if time runs short: Model lab, speech-to-text, Aquifer card, Android build.
- **No real transformer data.** Everything stays labelled. Do not imply a public dataset exists.
- **Cost figures** for Sarvam, Exotel and WhatsApp come from search summaries and vendor blogs; confirm on the provider pages before budgeting.
- **Second-hand facts:** Kerala efficiency numbers and the IEEE Delhi dataset details are SNIPPET level.

## 12. Open questions for the team

1. Demo geography: set it in Maharashtra, using MSEDCL's real schedule?
2. Languages: Hindi plus Marathi?
3. Port the optimiser to TypeScript, or keep it server-side only?
4. Android APK, or web/PWA only?
5. Is a real WhatsApp voice note required in the demo, or is a real phone call enough?

---

## 13. Verification log (re-check on 2026-10-21)

| Earlier claim | Result | Evidence |
|---|---|---|
| No public Indian transformer-level meter data | **Holds** (not found) | Searches on RDSS DT metering found no open DT load dataset |
| No feeder-level supply-hours data | **Wrong as stated; corrected** | MSEDCL's 2020 Working Group report analysed 30-minute AMR/MRI feeder data on 502 feeders (READ). Summaries are published; raw series are not |
| OSM does not map Indian pole transformers well | **Supported for transformer nodes; pole tag unmeasured** | 5,681 `power=transformer` nodes (my Overpass query, snapshot 2026-05-31); pole-tag query failed |
| Satellite pump detection would not work | **Softened** | No India pump-detection paper found; "too small" is my inference |
| WhatsApp 24-hour rule is my inference | **Confirmed in Meta docs** | 24-hour window, audio allowed inside, templates only outside, opt-in required |
| Prices are SNIPPET level | **Partly improved** | Sarvam docs page read (Rs 30 per 10,000 characters for Bulbul v3, Rs 100 credit; earlier figures were wrong). Meta's page names no India rates. Exotel's page lists no voice prices |

Newer WhatsApp pricing facts from Meta's pricing page (READ, but the page summary was terse; re-check before budgeting): each business number gets 1,000 free service messages a month, then charges apply; the page says per-message charging for service messages sent in an open window resumed from 1 Oct 2026; billing in INR began 1 Jan 2026. For a demo this is negligible.

**New evidence that bears on the pitch (MSEDCL Working Group report, READ):**
- Of 502 sample agricultural feeders, 307 registered actual load above 100% of connected load and 28 above 300%. The report says this means unregistered load or theft, or consumer-mapping errors, not necessarily bunched starts. It is feeder-level (11 kV), not transformer-level. Do not present it as proof of transformer overload.
- Survey: about 70% of pump users run 50-150 days a year, and 98% under 1,500 hours a year. The report's estimated norm is 1,093 kWh per HP per year (about 1,465 hours). **Check this against our simulation's assumption of 2.5-5.5 pumping hours a day, because our results depend heavily on how much slack there is.** I have not reconciled the two.

### Second pass (same day): items that were unverified

| Item | Result |
|---|---|
| Pole-mounted transformer counts in OSM | **Resolved** via Geofabrik taginfo: 15,055 poles, 321 tagged `transformer=distribution`, 5,782 `power=transformer`, against 1.51 crore DTs |
| ESMI licence | **Resolved**: CC0 1.0 in the Dataverse API record, with a request for non-commercial/research use, acknowledgement and a note to Prayas |
| Sarvam V4 Flash | **Resolved**: live per the models page; Rs 2.00 vs Rs 3.00 for v3. **I was wrong last pass to call my earlier "about Rs 2 per 1,000 characters" a mistake**: it was the V4 Flash price. Free credit still unresolved (Rs 100 vs Rs 1,000) |
| Exotel voice rates | **Not obtainable**: Exotel does not publish them. Needs a sales quote |
| Meta INR rate cards | **Not obtainable**: official pages load the numbers dynamically. Third-party blogs quote about Rs 0.115 for a utility message. **Conflict:** Meta's developer pricing page says per-message charging for service messages in an open window resumed on 1 Oct 2026 (with 1,000 free service messages a month per number), while the Hindi marketing page says service messages in the window are free. Budget for the developer page |
| TRAI rules | **Partly resolved**: 140, 1600 and the new 1601 utilities series confirmed through news coverage (not the regulation text; TRAI's PDF failed a certificate check, so I did not download it). Calling hours: only a third-party blog says 9 am-9 pm |
| DT metering | **READ** (Prayas on CEA, 31 March 2024): 1.51 crore DTs, 42% metered, 32% in rural areas, 88 lakh unmetered |

### Do the pumping-hours assumptions fit the MSEDCL report?

- The report's norm is 1,093 kWh per HP per year, which it converts to about 1,465 hours a year.
- Our simulation draws 2.5-5.5 hours a day (mean 4.0). Over 365 days that is 1,460 hours: **a near-exact match, but only if every pump runs every day of the year.**
- The report's own survey says about 70% of consumers use pumps 50-150 days a year (it rounds up) and 98% use them under 1,500 hours. At 1,465 hours, 150 pumping days means about 9.8 hours per pumping day, and 250 days means 5.9, which is above the 8-hour window in many cases.
- The two figures do not sit together comfortably: the feeder-based norm may be inflated by mis-mapped load, which the report itself warns about, or the survey may under-report. I cannot tell which.
- **What this means for us:** on days when a pump is running, the plausible hours are higher than the base case's mean of 4. That moves us toward the **peak-season case (x1.4, capped at 7.5 hours), where the saving is about 78 kWh per pump-year and overload barely falls (62% to 56%).** The honest planning range is therefore at the low end of 80-190, and the headline 58% to 16% overload result should be described as the base-case (light-use) result. I have not changed any simulation code or number. Decide whether to rerun with a MSEDCL-calibrated hours distribution before the demo.

### Rerun with heavier pumping hours (done)

Same code, same seed, 600 clusters each, only `HRS_SCALE` changed (the existing hours draw of 2.5-5.5 h per pump, multiplied and capped at 7.5 h inside an 8-hour window). The 1.0 and 1.4 runs reproduce `results_base.json` and `results_peakseason.json` exactly. New outputs: `simulation/results_hours1.7.json` and `results_hours2.0.json`. Nothing existing was overwritten. Figures below are for 60% compliance unless stated.

| HRS_SCALE | Mean hours per pump per day | Baseline overloaded | LevelField overloaded | Loss cut (pp) | kWh per pump-year | Undervoltage cut | Ageing ratio | 90% compliance: overloaded / kWh |
|---|---|---|---|---|---|---|---|---|
| 1.0 (published base) | 4.0 | 58% | 16% | 3.08 | 182 | 67% | 0.05 | 11% / 193 |
| 1.4 (published peak season) | 5.6 | 62% | 57% | 1.15 | 68 | 21% | 0.43 | 56% / 78 |
| 1.7 | 6.5 | 62% | 62% | 0.46 | 27 | 7% | 0.72 | 62% / 33 |
| 2.0 | 7.0 | 62% | 62% | 0.21 | 13 | 3% | 0.87 | 62% / 16 |

Note: the 1.4 row at 60% compliance (68 kWh) differs slightly from the 78 kWh published at 90% compliance; both are the same run.

What this shows:
- Scheduling gain collapses as pumps need more of the window. By about 6.5 hours a day (out of 8) it is near zero for overload and about 27-33 kWh per pump-year. This is physics (no room to rearrange), not a bug.
- **The published 58% to 16% claim holds only for light use (about 4 hours a day).** It should be described that way.
- The MSEDCL survey gives annual hours, not hours per pumping day, so I cannot place the real fleet on this table. The report's norm implies 9.8 hours on a pumping day if pumps run 150 days, which exceeds an 8-hour window and is not feasible, so either the norm is inflated by mis-mapped load (the report warns of this) or pumps run more days than the survey says. Treat the real fleet as somewhere between the 1.0 and 1.7 rows.
- The kWh column converts loss percentage points using a fixed 5,905 kWh per pump-year (`analyse.py`), whatever the hours. It is a rough scaling, not a re-derived annual energy.
- **Consequence for Stage 1 (scheduling):** its energy saving is modest and fragile; the defensible planning range should be widened from 80-190 to roughly 15-190 kWh, with the honest central value near the low end. Its remaining value is voltage support and transformer stress only where there is slack.
- **Consequence for Stage 2 (pump replacement):** it is not affected by this, because a more efficient pump saves energy however the load is timed. Heavy usage makes replacement more valuable, not less. This strengthens the case for leading the pitch with Stage 2 and presenting scheduling as the way to build the register and relieve stress in lightly used clusters.
- **Updated on 21 Oct 2026:** `01_solution_writeup.md`, `04_simulation_report.md` (new sensitivity section), `06_honest_scorecard.md`, `08_research_and_references.md`, `research/round2_findings.md`, the deck script and rebuilt deck (slides 5 and 6, PDF, and `docs/figures/fig05` and `fig06`) now state the light-use condition and the 15-190 kWh range. **Not changed:** the simulation code, and `application/project_description.md/.txt` (the round-1 form answer already submitted). The round-1 originals of the deck, PDF, form text and the two figures are kept in `application/round1_submitted/` and `docs/figures/round1_submitted/`.
