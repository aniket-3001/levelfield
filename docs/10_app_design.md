# LevelField app: written design (DRAFT for approval)

Date: 2026-10-21. Status: **not approved, nothing built.** Supersedes the ideation notes in `09_prototype_app_research_and_design.md`, which remains the source list (sources, prices, confidence labels). Where this document says **YOURS**, the team decided it in conversation. Where it says **MY CALL**, I chose it and you should check it.

---

## 1. Intent

LevelField turns a rationed, bunched farm-pump load into a scheduled one, and then into a verified pump-replacement programme. The prototype round asks for a working prototype, a 3-5 minute demo video, a repository, a 15-slide deck and a business case.

**YOURS:** build one full application for all four audiences at once, plus a real low-voltage hardware rig that the application drives, then record the demo from it. There is more than a month, a team that can do web, backend, hardware and video, a hardware budget of Rs 10-20K and about USD 2,000 of AWS credit.

**Why this shape (MY reading):** the pitch is a software and services layer over existing hardware. The rig proves the control loop is real (optimiser to farmer message to pump start to measured result). The application is the product. Its weakest point is that all field data is simulated, so honesty about data is the main design principle, not decoration.

## 2. Users and what each needs

| Role | Who | Core job in the app | Channel |
|---|---|---|---|
| **Division engineer (EE)** | DISCOM division head: the customer and payer | Find which transformers to fix and how, approve plans, prove savings, justify spending | Web, desktop first |
| **Junior engineer / lineman (JE)** | Section-level field staff | Know which transformers will overload tomorrow, acknowledge alerts, log faults | Web and phone |
| **Village coordinator** | FPO member or local agent | Register pumps and transformers, chase missed slots, request devices | Phone web app, offline-tolerant |
| **Farmer** | Marginal or small farmer, often no smartphone | Know when to run the pump, confirm or change a slot | Phone call, WhatsApp voice note, optional one-card web page |
| **Platform admin** | Our team | Users, data sources, demo mode, kill switch | Web |
| **Judge** | Challenge reviewers | Understand and test the system quickly, see what is proven and what is not | Public demo link with a role switcher |

## 3. Goals, non-goals, anti-goals

**Goals**
1. A believable end-to-end loop on the rig: bunched start, then LevelField slots, same water delivered, load flattened, measured by sensors.
2. Every role does a real job (section 5), not a tour of screens.
3. Every number shows its data mode and source (section 6).
4. The app tells the truth about where scheduling works and where it does not (the slack score, F1).
5. A reproducible repository and evidence a judge can check in minutes.

**Non-goals**
- Not a production DISCOM system: no SCADA integration, no billing, no real farmer data at scale.
- No satellite pump detection (no published India method found; see doc 09).
- No claim of water savings, yield or a measured reduction in transformer failures.
- No public village leaderboard (it could shame farmers).

**Anti-goals (would make this a failure even if it technically works)**
- A dashboard that looks live but is driven by canned data labelled as measured.
- A rig demo that plays a recording.
- Cool visuals that hide the limits: every illustration carries a fixed, unremovable label (as in Vayu's Lens).
- Headline numbers without their conditions (for example "58% to 16%" without "at about 4 pump-hours a day").

## 4. Constraints

- Timeline: more than one month; demo recorded at the end.
- Budget: hardware Rs 10-20K; cloud paid from about USD 2,000 AWS credit (whether credit covers every AWS service we want, for example Bedrock, is unconfirmed).
- No public transformer-level Indian meter data exists (doc 09), so the app runs on simulation, the rig, imported files and, later, DISCOM data.
- Telecom: outbound voice and WhatsApp need accounts, KYC and, for SMS, DLT registration. Lead time is days.
- India's number-series rules: service calls by utilities are meant to come from a DISCOM-owned 1601 number (doc 09). In the prototype, calls go only to team phones with consent.
- Simulation finding to respect (doc 04, 21 Oct 2026): scheduling gain falls to near zero when pumps use most of the 8-hour window. Stage 2 is unaffected.

## 5. Features, with a usefulness test

Each feature must pass: **who benefits, what real decision or task does it support, and what does it become if we cut the visuals.** "All of them if useful" is **YOURS**; the shaping below is **MY CALL**.

| # | Feature | Who benefits | Real utility | Shape |
|---|---|---|---|---|
| F1 | **Slack score and triage** (new) | EE, JE | Tells each transformer cluster which treatment fits: *Schedule* (has slack), *Swap* (no slack, high use: replace pumps), *Both*, *Leave*. Without it we would schedule clusters where scheduling cannot help | Per-cluster score from declared hours and window; ranked list; "why" panel |
| F2 | **Fleet map and ranking** | EE, JE | Where to act first | Map (MapLibre), ranked list, filter by treatment |
| F3 | **Transformer detail with before/after** | EE, JE | See the spike, the voltage sag, the ageing, and the effect of slotting | Load, pumps, voltage, ageing tabs; verdict chip with reasons |
| F4 | **Planner and dispatch** | EE | Create tomorrow's slots under real constraints (supply window, well rest, fairness), approve, send | Optimiser runs in the browser; Gantt; approve and dispatch |
| F5 | **Farmer voice and WhatsApp slots** | Farmers, coordinator | Reaches people with no smartphone; confirm or change by keypress or reply | Hindi and Marathi audio, pre-rendered; opt-in; missed-call register |
| F6 | **My Turn card** (farmer web card) | Farmers with any phone browser | Today's slot and a Confirm button, nothing else, via a link or QR | Countdown ring, big type, audio button, no login |
| F7 | **Coordinator day view and register** | Coordinator | Chase missed slots, add pumps with a nameplate photo, log problems | PWA with offline queue |
| F8 | **Nameplate Lens** (OCR) | Coordinator | Builds the pump and transformer register without DISCOM data entry; the register is the foundation for Stage 2 | Camera, OCR, human confirm; fixed "assistive, please confirm" label |
| F9 | **Grid Lens** (our "air lens") | EE, JE, farmer, judge | Makes load and ageing visible on a real photo of a transformer or on the rig; teaches farmers why slots help | Particle flow density follows loading ratio; fixed label; can be driven by live rig current |
| F10 | **Village View** (isometric scene) | Coordinator, EE, farmer | A "what-if" planning board: drag a pump's slot and see the cluster load respond; also explains slots to farmers in one picture | Interactive scene tied to the same optimiser, not a video |
| F11 | **Thermal view** | JE, EE | Shows modelled hot-spot ageing and where voltage sags along the line, to prioritise lineman visits | Heat colouring on transformer and line; labelled model or rig |
| F12 | **Forecast cards** | JE, EE | "Tomorrow's load" per transformer with a risk band, so crews prepare | Weather-app-style card; seasonal baseline, tuned model, foundation model compared in Model lab |
| F13 | **Alerts with escalation** | JE, EE | Heads-up before overload; acknowledge or escalate; no duplicate alerts | Telegram first (as Vayu proved); kill switch off by default |
| F14 | **Ask LevelField** | EE, JE, coordinator | Plain-language questions answered only from our data | LLM writes from retrieved facts; every number must appear in the facts or the plain template is shown |
| F15 | **QR public status page** | Farmers, coordinator, public | Anyone scanning the transformer label sees today's status and slot times, with data age; no login, no personal data | Static page generated per transformer |
| F16 | **Evidence sheet export** | EE, finance, judges | A one-click PDF/CSV: every number, its mode, source, date | Reused for the pilot proposal |
| F17 | **Prove (verification)** | EE, finance | Pay on net kWh saved, using treated and control transformers | DiD chart, interval, pilot-size calculator, rebound slider |
| F18 | **Money (Stage 2 planner)** | EE, finance | Payback, capex, CO2 and who finances | Sourced inputs; tornado chart |
| F19 | **Replay day** | EE, judges | Replays a day against MSEDCL's published schedule to validate the model against the real window | Schedule table from MSEDCL letter |
| F20 | **Fairness view** | EE, coordinator | Shows who got early, high-voltage slots, so no farmer is always last | Heat map farmer by day |
| F21 | **Model lab and model cards** | Data-minded EE, judges | Shows forecast quality and the limits | Baseline vs tuned vs foundation model; "not validated on field data" |
| F22 | **Control-room wall mode** | Demo, control rooms | Large-type dark display | Theme only; cheap |
| F23 | **Data and trust page** | Everyone | What is simulated, imported, rig-measured; sources; freshness; assumptions | Mirrors the evidence register |
| F24 | **Voice and text assistant** (expands F14) | All roles | Ask in your own language, by voice or text, about only the data your role may see; explains screens; proposes actions that need a confirming tap | Fact-gated answers (every number must appear in the retrieved facts), role-scoped tools, facts shown under each reply; detail in `12_style_languages_assistant.md` |
| F25 | **Multilingual interface** | All roles | People use the app in the language they work in | **YOURS: English, Hindi and Marathi first, then the rest of Tier A** (Bengali, Tamil, Telugu, Gujarati, Kannada, Punjabi); a language is switched on only after the quality gate in doc 12 section 4.4 |

**Cut order if time runs short (MY CALL):** F22, F21, F19, F11, F10, F14, F20. Never cut: F1, F3, F4, F5, F9, F17, F23 and the rig link.

## 6. Data honesty (the design's backbone)

Taken from Vayu Labs and adapted:
- Every number and chart carries a **mode chip**: *Simulated*, *Rig-measured*, *Imported*, *Field*. Mixed views label each series separately. A *Field* mode exists in the schema but stays empty until a pilot.
- Every number carries **provenance**: source id (simulation run, rig node, file name, DISCOM feed), time observed, time fetched, age.
- Verdict wording includes **"Not sure"** with a reason (stale meter, sensors disagree, no control group, out of range).
- Fixed labels on illustrations (Lens, Village View, Thermal view): "Illustration based on [mode] data". No close button; a test asserts it.
- A **Stats for nerds** drawer on every page shows formulas, assumptions and sources.

## 7. Sign-in, roles and profile

**YOURS:** email sign-in and Google sign-in; phone sign-in if possible; a profile page; proper roles.

**Methods**
- Email and password, with email verification.
- Continue with Google.
- Phone number with one-time code. Possible, but in India SMS needs DLT registration for production. For the prototype, use the cloud provider's sandbox with up to 10 verified numbers (team and judge test numbers; limit from AWS docs via search, unconfirmed). Cost for production OTP was quoted at about Rs 0.15-0.25 per SMS plus GST in blogs (unconfirmed); Firebase looked far more expensive.
- **Farmers do not need accounts.** They are identified by phone number through the voice and WhatsApp channels and use the My Turn card via a signed link or QR.

**Roles and scope** (enforced on the server, not only in the interface)

| Role | Scope | Can write |
|---|---|---|
| Admin | Everything | Users, sources, demo mode, kill switch |
| EE | One division | Approve plans, alert rules, verification choices |
| JE | One section | Acknowledge alerts, log faults |
| Coordinator | One village's transformers | Register pumps, mark absent, request devices |
| Farmer | Own pumps | Confirm or change slot |
| Judge | Demo tenant only | Nothing that affects other data; can switch role view; demo can be reset by Admin |

**Profile page** (all roles): name, photo, language (English, Hindi, Marathi), email, phone, linked Google account, role and area (read-only, set by admin), notification preferences (call, WhatsApp, Telegram, quiet hours), data-mode preference for demos, sign out of all devices, delete account. Farmer cards also list pumps and slot history. Coordinators also see their village and their offline queue.

## 8. Page map

Entry: **P0** role picker (demo) or sign-in. Language toggle, mode chip and Stats for nerds everywhere.

- **Engineer (EE):** E1 Fleet (F2, F1) | E2 Transformer detail (F3, F9, F11) | E3 Planner (F4) | E4 Simulator | E5 Prove (F17) | E6 Money (F18) | E7 Alerts (F13) | E8 Ask and Model lab (F14, F21, F12) | E9 Data and trust (F23, F16) | E10 Village View (F10) | E11 Fairness (F20) | E12 Replay (F19).
- **JE:** a trimmed E1/E2/E7 with tomorrow's forecast (F12) and fault logging.
- **Coordinator (phone):** C1 Today | C2 Pump detail | C3 Register with Nameplate Lens (F7, F8) | C4 Problems | C5 Offline queue.
- **Farmer:** voice and WhatsApp scripts (F5); web card (F6); QR status (F15).
- **Judge:** J1 Guided tour | J2 Rig live | J3 Evidence | J4 What we have not proven | J5 Reproduce.
- **Everyone:** Profile; Data and trust.

Detailed wireframes are the next step after approval.

## 9. The Lens family (the "cool factor" with a job)

- **Grid Lens (F9):** camera or still photo of a transformer or the rig; particles flow along the line toward the transformer; density follows loading ratio K; bunched mode surges and pulses red, LevelField mode spreads evenly. On the rig, density follows live sensor current. Fixed label.
- **Nameplate Lens (F8):** same camera; OCR fills the register form; human must confirm.
- **Thermal view (F11):** model-driven colour on transformer and line.
- **Village View (F10):** isometric village scene bound to the real optimiser, so dragging a slot changes the load curve. Pumps pulse with live rig data when connected.

## 10. Hardware rig (summary)

Four 12 V DC submersible pumps switched by MOSFET or relay modules; a current-limited 12 V supply as the "transformer"; a series resistor as the LT line; INA219 or INA226 sensors at the supply and at the farthest pump; ESP32 controller on WiFi and MQTT; one node with a 4G GSM module that receives its schedule by SMS to stand in for the Tier 2 starter; bottles and a scale to show equal water. Low voltage only. Budget about Rs 10-13K (estimates, doc 09). It proves the control loop on a small scale and does not prove the field numbers; the app says so.

## 11. Architecture (MY CALL, to be confirmed)

- **Front end:** React, TypeScript, Vite; PWA for the coordinator; **Android app built with Capacitor from the same code (YOURS: in scope).** Vayu Labs did the same and builds a debug APK in GitHub Actions; its own notes say it was not yet confirmed running on a phone, so we should test on real devices. Android-specific parts: camera for the Lenses (needs the camera permission and a real device), push notifications for alerts, offline storage for the coordinator queue, and Google sign-in through the native flow. Distribution for the prototype is a downloadable APK linked in the form, not the Play Store (MY CALL; a Play listing would need a developer account and review time). Phone-width layouts and 44-point touch targets are required for all roles, not just coordinators.
- **Core logic in TypeScript:** power flow, optimiser, difference-in-differences and economics as pure functions so sliders respond instantly and the app works offline. The Python simulation remains the reference, with golden fixtures that both must match.
- **Back end:** Python FastAPI (reuses the simulation), Postgres, hosted on AWS.
- **Rig link:** ESP32 to MQTT. AWS IoT Core uses the credit and matches Vayu; a Mosquitto broker on the demo laptop is the fallback for recording.
- **Auth:** Amazon Cognito (email, Google federation, phone one-time codes via SNS) because the credit and Vayu's stack point there; alternative is Supabase Auth.
- **Contracts:** one shared schema package defines slot, event, reading, verdict and provenance; a fake-rig publisher produces scenarios (spike, flat, brownout) so the app is finished before the rig is.
- **Third parties** (all in doc 09): Exotel for calls, WhatsApp Cloud API for voice notes (opt-in, 24-hour window; the farmer messages first), Sarvam Bulbul for Hindi and Marathi speech (audio pre-rendered and cached), Open-Meteo and NASA POWER for weather and solar, MapLibre with OpenFreeMap for maps, Telegram for alerts, Claude (direct or via Bedrock) for Ask LevelField.

## 12. AI and ML scope

Build: slot optimiser (physics and optimisation, not a black box); next-day load forecast comparing baseline, tuned and foundation models; anomaly flags on readings; missed-slot risk (trained on simulated behaviour, labelled so); Ask LevelField with fact-check; Nameplate OCR. Every model has a **model card** (data, label, metrics, "not validated on field data"). Do not build satellite pump detection.

## 13. What "done" looks like for the demo

(The team will plan the recording itself; this section lists what the product must be able to show.)

1. A judge opens the public link, picks a role, and in under 3 minutes sees: a transformer overloaded in a bunched start on the rig; LevelField slots dispatched; a real phone ringing with the Hindi slot; the load flattening on measured sensors; equal water in the bottles; the verification chart; and the "what we have not proven" page.
2. The repository builds from a README; simulations rerun with documented commands; the fake rig lets anyone run the app without hardware.
3. The deck (max 15 slides) uses the corrected simulation numbers (doc 04 hours sensitivity).
4. English, Hindi and Marathi pass the language quality gate (native-speaker review of interface and farmer scripts; a scored question set for the assistant). Other languages ship only as labelled beta.
5. Visual style follows the soft direction in `12_style_languages_assistant.md` section 2, after a contrast check.

## 14. Phasing (MY CALL)

1. **Week 1:** schema package, TypeScript core, fake rig, auth and roles, Fleet and Transformer detail, rig wiring in parallel, telecom account applications started.
2. **Week 2:** Planner, Simulator, Slack score, MQTT live, voice and WhatsApp to a real phone.
3. **Week 3:** Prove, Money, Alerts, coordinator PWA, Nameplate and Grid Lens, Village View. The Android APK builds in CI from week 2 and is tested on real phones every week.
4. **Week 4:** Judge pages, forecasts, Ask LevelField, polish, accessibility, rehearsal.
5. **Buffer and recording:** video, deck, screenshots, cleanup.

## 15. Risks

- Telecom setup delays (KYC, DLT, WhatsApp opt-in). Start in week 1; keep a pre-recorded fallback for the call only if live fails, and label it.
- Scope. Cut order in section 5.
- Public demo link abuse or cost. Judge tenant is read-only with rate limits (MY CALL).
- Weak data. Everything labelled; nothing implies a public dataset exists.
- Simulation sensitivity: scheduling gain depends on slack. Handled by F1 and by stating conditions on every headline.
- LLM errors in Ask LevelField. Fact-check gate; plain answer when it fails.

## 16. Left to the builder

Visual design system (follow Vayu's principles: calm, contrast, 44-point targets, reduced motion), chart library, component structure, database schema details, test strategy (follow Vayu's contract-first, fixtures-first habit), and exact wording of Hindi and Marathi prompts (needs a native-speaker review).

## 17. Calls I made (please check)

1. Slack score and triage added as F1 and treated as a must-have, based on the hours sensitivity result.
2. Cognito for auth, IoT Core for MQTT, FastAPI plus Postgres, TypeScript core with Python as reference.
3. Farmers have no accounts; web card by signed link or QR.
4. Telegram for engineer alerts (not SMS) to avoid DLT.
5. Judge tenant is public, read-only and resettable.
6. Cut order in section 5.
7. No public leaderboard.

## 18. Decisions and open items

**Decided (YOURS, 2026-10-21)**
- **Android build is in scope** (see section 11). Web and PWA stay too.
- **Demo setting and how the rig is shown in the video:** you will handle these yourself later. Nothing in the design depends on them. The data layer is geography-neutral, with MSEDCL's schedule as one selectable preset (MY CALL).

**Decided (YOURS, 2026-10-21): Aniket registers the telecom accounts.** Exotel (virtual-number KYC, quoted at about 24 working hours in Exotel's docs, unconfirmed) and WhatsApp Business (a Meta business account and a dedicated number; what Meta verifies for a small team is not yet checked) are registered with Aniket's own details. Needed in week 1 because approvals take days. If either is refused or delayed, that channel falls back to clearly labelled pre-recorded audio.

**Open items:** none that block the plan. The exact registration requirements for Exotel and WhatsApp (documents, whether an individual can register, whether a dedicated number is needed) are not yet checked and are the first thing to confirm.
