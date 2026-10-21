# LevelField app: screens and every feature on each screen (DRAFT)

Date: 2026-10-21. Status: **draft for review, nothing built.** Builds on `10_app_design.md` (features F1-F23, roles, honesty rules). Sources and prices are in `09_prototype_app_research_and_design.md`. **MY CALL** marks a choice of mine; thresholds and colours below are proposals, not sourced facts.

Wireframes are plain text sketches of layout and hierarchy, not final visuals. Feature codes (F1...) refer to `10_app_design.md` section 5.

---

## 0. What we borrow from Vayu Labs (read from its code)

| Vayu component (file) | What it does | Our use |
|---|---|---|
| `PlaceCard` | A weather-app list row, tinted by the air colour, number and category on the right | **Transformer card**: tinted by loading, peak load and verdict on the right |
| `BandTile` | A big tinted tile: headline number, category, figure with unit, "which hour this is", provenance | **Status tile** on transformer detail: "Peak load 138% of rating" with the hour and source |
| `HourlyStrip` | Bars in status colours; solid = measured, striped = forecast; marker every 6 hours | **Load strip** for the day in 15-minute bars; solid = measured or simulated actual, striped = forecast |
| `TipCard` | Advice with a time, a comparison, a Done tap, then a result line | **Slot card** for farmer and coordinator: time, how much better, a Confirm tap, then a result line |
| `ProvenanceChip` | One quiet line: source, age, and a mode tag on the right | On **every** number: source, age, mode (Simulated, Rig-measured, Imported, Field) |
| `NerdsSheet` | A bottom sheet opened by "Stats for nerds": raw numbers, where they come from, rules | Same sheet on every screen with a card; lists formulas, thresholds, assumptions |
| `FixScreen` sub-navigation | Three segmented views under one tab (My room, Simulator, World) | Segmented views under one tab for the engineer (Load, Pumps, Voltage, Ageing) |
| `WorldScreen` | Two scenes side by side, scenario picker, sliders, replay clock with speeds | **Village View** compare mode: bunched against scheduled, scenario picker, replay speeds |
| `WatchScreen` | Plain words: what it does, who is told when, how it stays safe, how to join | **Alerts** page: same four cards |
| `RoomScreen` verdict | Headline verdict plus plain reasons, "Not sure" with a cause | **Transformer verdict** with plain reasons |
| `Lens` | Canvas particles over a photo, fixed label, no close control | **Grid Lens** |
| Skeleton loaders, empty states that teach, errors that say what to do | Calm loading and failure | Same everywhere |
| Design tokens | 8-point grid, 44-pt targets, semantic colours with light and dark values, rem type, reduced-motion support | Same tokens, our own accent |

> **Update 2026-10-21:** colours, surfaces and texture in this section are superseded by `12_style_languages_assistant.md` section 2 (soft warm palette, frosted cards, paper grain). Two additions apply to every screen: (1) a **language picker with a tier badge** on Sign-in (S1) and Profile (S3), languages English, Hindi and Marathi first; (2) a floating **assistant button** that opens the assistant sheet (F24). The Ask screen (E8) becomes the full assistant for all roles. Layouts, features and the role matrix below are unchanged.

## 1. Design system (adapted)

**Principles (from Vayu):** one answer first, detail one tap away; calm tone; honest by design; three taps to any decision; contrast at least 4.5:1; colour always paired with a shape or word; touch targets at least 44 pt; reduced-motion and dark-mode respected.

**Our status scale, "load bands" (MY CALL: thresholds are my proposal, to be tuned to the simulation):**

| Band | Peak load as share of rating (K) | Colour | Glyph fill |
|---|---|---|---|
| Light | under 0.7 | green | 1/5 |
| Healthy | 0.7 to under 0.9 | light green | 2/5 |
| Busy | 0.9 to under 1.0 | amber | 3/5 |
| Overloaded | 1.0 to under 1.2 | orange-red | 4/5 |
| Severe | 1.2 or more | deep red | 5/5 |

**Verdict chips on a transformer (like Vayu's room verdict):** *Flat* (even load), *Spiky* (high peak but short), *Overloaded*, *Not sure* (with a reason: stale meter, sensors disagree, no control group, out of range). **Treatment chips from the slack score (F1):** *Schedule*, *Swap*, *Both*, *Leave*.

**Mode chip colours (neutral, not status colours):** Simulated (grey outline), Rig-measured (blue), Imported (purple), Field (green, empty until a pilot). A line mixing modes shows each series with its own chip.

**Type and layout:** system font stack, rem scale, tabular figures for numbers; cards radius 20 px; 16 px side margins; translucent tab bar; skeleton loaders, not spinners; Hindi and Marathi scripts tested for line height and clipping.

**Navigation by role and width**
- Phone (all roles, Android app): bottom tab bar, 4 tabs maximum per role.
- Desktop (engineer, admin, judge): left rail with the same destinations, a top bar with search, language toggle, mode filter, profile avatar.
- Every screen has: a title, a data-mode chip, a freshness line, and a "Stats for nerds" action when it shows numbers.

## 2. Shared components

| Component | Contents |
|---|---|
| **TransformerCard** | Name and village; peak load as a big number tinted by band; verdict chip; treatment chip; a 24-hour sparkline; provenance line |
| **StatusTile** | Big number with unit, band name, "this is the peak between 10:15 and 10:30", the source chip |
| **LoadStrip** | 96 bars of 15 minutes; rating line; striped bars for forecast; now marker |
| **SlotCard** | Time range, a one-line benefit ("about 12% less sag at the far pump"), Confirm button, then result line |
| **VerdictPanel** | Headline verdict, plain reasons list, "Stats for nerds" link |
| **Gantt** | One lane per pump, session bars, hatched rest gaps, supply window shading, drag handles in edit mode |
| **ProvenanceChip** | Source, age, mode tag |
| **NerdsSheet** | Bottom sheet or side panel: raw numbers, formulas, assumptions, sources, "export this" |
| **EmptyState** | One icon, one line, one next step (dashed-border style from Vayu's reference) |
| **ErrorCard** | What happened, why, what to do |
| **RoleSwitcher (demo only)** | Pill at the top of the demo tenant |

---

## 3. Shared screens (all signed-in roles)

### S1. Welcome and sign-in
**Purpose:** get in quickly with the method each person has.
```
+------------------------------------------+
|              LevelField                  |
|   Same water. Smarter timing.            |
|                                          |
|   [ Continue with Google            ]    |
|   [ Continue with phone number      ]    |
|   --------------- or ---------------     |
|   Email  [______________________]        |
|   Password [____________] [show]         |
|   [ Sign in ]     Forgot password?       |
|   New here? Create account               |
|   [ English | हिन्दी | मराठी ]            |
|   [ Try the demo as a visitor ]          |
+------------------------------------------+
```
Features: Google sign-in (native flow on Android); phone with one-time code (6 digits, resend after 30 s, clear error text, automatic fill where the phone allows); email and password with verification mail; password rules shown as you type; language choice before sign-in; "Try the demo" enters the judge tenant read-only. Errors are specific ("That code expired. Send a new one."). Phone sign-in works only for numbers on the allowed list in the prototype (sandbox) and says so plainly instead of failing silently.

### S2. Role and area setup (first sign-in only)
Self-selection of role is **not** trusted: a new account lands as "pending" until an admin or an engineer assigns role and area. The screen shows: name, preferred language, which role you are asking for, your division or village, a short note to the approver, and a status line ("Waiting for approval; you can look around the demo meanwhile"). Engineers can approve coordinators in their division; admins approve engineers. Farmers are not created here; they are added by coordinators (see C3).

### S3. Profile (all roles)
```
+------------------------------------------+
|  [photo]  Anita Joshi                    |
|           Village coordinator            |
|           Shirur village, Pune district  |
+------------------------------------------+
| Account                                  |
|  Email  anita@...   [Verified]  Change   |
|  Phone  +91 98xxxxxx21 [Verified] Change |
|  Google [Linked]   Unlink                |
|  Password            Change              |
+------------------------------------------+
| Language   [ मराठी v ]                   |
| Notifications                            |
|   Slot reminders       [call][WhatsApp]  |
|   Alerts               [Telegram][push]  |
|   Quiet hours  [ 21:00 - 06:00 ]         |
+------------------------------------------+
| My area (set by admin, read only)        |
| My pumps / my queue / my activity        |
+------------------------------------------+
| Sign out of all devices                  |
| Download my data     Delete my account   |
+------------------------------------------+
```
Features: edit name and photo; add, verify, change email and phone; link or unlink Google (blocked if it is the only sign-in method); change password; language; per-channel notification choices and quiet hours; read-only role and area with "ask admin to change"; sign out everywhere; export and delete account (deleting removes personal data but keeps anonymous slot history, stated on the screen). Role-specific blocks: **farmer** sees own pumps and slot history; **coordinator** sees village and offline queue; **engineer** sees division, alert chain position and approval history.

### S4. Data and trust (all roles; the honesty page)
Sections: *What is simulated, imported, rig-measured, field* (a table with counts and the date of last data for each); *Sources* (each with link, licence, last fetched); *Assumptions* (the list from the simulation report, each with its value and who set it); *Known limits* (from doc 04, including the hours sensitivity); *Freshness* (per feed, green or stale). Feature: "Download evidence sheet" (F16).

### S5. Notifications
List of alerts, slot changes and approvals, grouped by day, each with its mode chip and an Acknowledge action where relevant. Filter by type. Empty state teaches what appears here.

### S6. Settings (small)
Language, text size, theme (light, dark, system), reduced motion, data-saver (skip animations and maps on slow links), about (app version, licences), and **Stats for nerds on by default** toggle for engineers.

---

## 4. Division engineer (EE): desktop-first, phone-capable

Left rail: **Fleet, Plan, Prove, Money, Alerts, Ask, Village, More** (More holds Fairness, Replay, Evidence, Model lab). On phone the same become 4 tabs: **Fleet, Plan, Prove, More**.

### E1. Fleet (home)
**Purpose:** answer "which transformers should I act on today?"
```
+--------------------------------------------------------------------------+
| Good morning, Rao.   Division: Shirur   Mode: Simulated + Rig            |
| HEADLINE: 9 of 40 transformers will overload tomorrow.                   |
|           Scheduling helps 5. For 3 only a pump swap will.               |
+--------------------------------------------------------------------------+
| [Overloaded 9] [Slot-hit 71%] [Est. saving 38 MWh/yr] [Unmetered 24]     |
+--------------------------------------+-----------------------------------+
| Ranked list      [Treatment: all v]  |  MAP (MapLibre)                   |
| DT-0412  63 kVA   138%  [Both]    >  |   dots tinted by band             |
|  ~~~ sparkline ~~~                   |   click a dot -> card             |
| DT-0377  25 kVA   131%  [Swap]    >  |   toggle: load | voltage | slack   |
| DT-0501  100 kVA  127%  [Schedule]>  |   cluster zoom                    |
+--------------------------------------+-----------------------------------+
| Source: simulation run 14 + rig node 1 · 12 min ago · [Stats for nerds]  |
+--------------------------------------------------------------------------+
```
Features: headline sentence generated from data (with fact check); four KPI tiles (each opens its detail); ranked TransformerCards sortable by load, slack, voltage, pumps, ageing; filter by treatment (Schedule, Swap, Both, Leave), village, metered or not; map with layer toggle (load, voltage, slack score, metered or not); selecting a card highlights the map and vice versa; bulk select to start a plan; "Add transformer" shortcut; empty state when there is no data ("Load a CSV of transformer ratings or use demo data"); skeleton loading; stale-data banner when the feed is old.

### E2. Transformer detail
**Purpose:** understand one transformer and decide.
```
+--------------------------------------------------------------------------+
| < Fleet    DT-0412 · 63 kVA · Shirur West · 8 pumps   [Stats for nerds]  |
+--------------------------------------------------------------------------+
| [ StatusTile: Peak load 138% of rating, between 08:00-08:15 ]            |
| VERDICT: Overloaded.  Why: all 5 auto-start pumps start at 08:00;        |
|          far pump falls to 0.86 pu.   TREATMENT: Both                    |
+--------------------------------------------------------------------------+
| [ Load | Pumps | Voltage | Ageing | Slack | History ]   [Before|After]   |
|  LoadStrip with rating line; striped = forecast                          |
|  Tab Pumps: Gantt (before/after), per-pump kW stack                      |
|  Tab Voltage: profile along the LT line, far-pump minimum                |
|  Tab Ageing: hot-spot temperature, ageing index (labelled model)         |
|  Tab Slack: hours needed vs window, per pump; why scheduling can help    |
|  Tab History: readings, events, slot-hit ledger                          |
+--------------------------------------------------------------------------+
| [ Open Grid Lens ]  [ Open in Village View ]  [ Create plan ]            |
+--------------------------------------------------------------------------+
```
Features: status tile; verdict with plain reasons or "Not sure" with cause; treatment chip with expandable "why" (slack score, usage hours, window); five tabs as above; **Before / After toggle** (bunched against scheduled, simulated, with the rig overlay when linked); scrub the day with a time slider and see pumps light up; per-pump list (hp, distance, starter type, declared hours); data-quality flags (stale, out of range, gap); add note; open Grid Lens (F9) and Village View (F10); create plan (goes to E3 prefilled); export this transformer's evidence (one page).

### E3. Planner and dispatch (F4)
**Purpose:** turn a treatment into tomorrow's slots and send them.
```
+--------------------------------------------------------------------------+
| New plan: Shirur West (9 transformers)   Date [tomorrow]  Window [08-16] |
| Constraints: well rest [45 min] fairness [rotate] declared hours [on]    |
| [ Run optimiser ]          Result: peak 138% -> 74%, far pump 0.94 pu    |
+--------------------------------------------------------------------------+
| Gantt: DT-0412   (lanes = pumps)  drag a bar to edit; warnings inline    |
| Compliance assumption [ 60% ]  Tier 2 candidates: pumps 3, 9, 11         |
+--------------------------------------------------------------------------+
| Preview what farmers hear:  [ Hindi ▶ ]  [ Marathi ▶ ]  (cached audio)   |
| [ Save draft ]   [ Request approval ]   [ Approve and dispatch ]         |
+--------------------------------------------------------------------------+
```
Features: choose scope (one transformer, several, a village); supply window preset (MSEDCL August schedule or custom); constraints with live validation (nobody exceeds recovery limit, declared hours met, transformer within rating); optimiser runs in the browser and shows before/after at once; manual edits by dragging bars with immediate re-check; compliance assumption slider for the forecast; Tier 2 candidates list; audio preview of the message in each language; plan states (draft, awaiting approval, dispatched, superseded); dispatch sends voice and WhatsApp to opted-in farmers and coordinators, and SMS or MQTT to Tier 2 nodes, with a **kill switch** shown (off by default; dispatch is simulated until switched on); re-pack if the window shortens; undo within a minute; audit log.

### E4. Simulator (F-sim)
Controls: compliance (30, 60, 90%), pump hours per day (the HRS_SCALE axis shown as hours), auto-starter share, cluster size, season, window length. Outputs: overloaded share, loss cut, kWh saved, undervoltage cut, ageing, with the published table available beside the live result. A banner states the condition: "Gain depends on slack: see Slack." Scenario chips: *Light use*, *Peak season*, *Heavy use*, *My division's declared hours*. Always labelled Simulated. Download the run's inputs and seed.

### E5. Prove (F17)
**Purpose:** show a saving at the transformer meter against controls.
Features: choose treated and control transformers (suggest matched controls by rating and use); the **difference-in-differences chart** (treated against control by month, gap shaded, interval bar); estimate with half-width and the true value when simulated; naive before/after beside it to show why controls matter; **pilot-size calculator** (treated and control counts, months, resulting interval); rebound slider (pay on net kWh); noise assumptions editable; readiness checklist (how many selected transformers are metered; only 42% nationally are); export evidence. States clearly: assumed noise, no field validation.

### E6. Money (F18)
Inputs with sourced defaults and links: pumps, cost per pump (Rs 50-70K), saving per pump (1,772-2,760 kWh), tariff (Rs 3.11-4.00), financing. Outputs: payback range, tranche capex, CO2, national ceiling, who finances, tornado chart of what moves payback. A toggle for **Scheduling only**, **Swap only**, **Both** using the slack score to drop clusters that gain nothing from scheduling. Export a one-page business case.

### E7. Alerts (F13)
Four cards like Vayu's Watch: *What alerts do* (rule in words: "when forecast load stays above 100% for 2 hours"), *Who is told and when* (JE then AE then EE with waits), *How it stays safe* (linked chats only, no duplicates, time limits, wording fact-checked, sending off until switched on, "Unofficial" tag), *Join* (link your Telegram with a code). Plus: rule editor, alert log with acknowledgements, test alert to yourself.

### E8. Ask LevelField and Model lab (F14, F21, F12)
**Ask:** a chat box and suggested questions ("Which transformers overload tomorrow?", "Which need pump swaps?"). Every answer shows its facts in a collapsible list; if a number is not in the facts, a plain template answer is shown instead and says so. **Model lab:** forecast comparison (baseline, tuned model, foundation model) with errors, anomaly flags, and model cards. Labelled "trained on simulated and rig data; not validated on field data".

### E9. Village View (F10)
Isometric scene: transformer, poles, line, pumps as glowing blocks, tanks. Compare mode shows *Bunched* and *Scheduled* side by side on the same day. Controls: scenario (light use, peak season, rig replay), replay clock speeds (1 hour, 3 hours, 6 hours a second), drag a pump's slot to see the load curve and voltage respond using the real optimiser, toggle labels, toggle "show far pump sag". Pumps pulse with live rig current when connected. Fixed label: "Illustration based on [mode] data". Reduced-motion mode shows still frames with a scrub bar.

### E10. Fairness (F20)
Heat map farmers by day showing slot quality (early, high voltage = good); rotation rules; flag anyone last three days in a row; "rebalance" suggests a swap for the next plan.

### E11. Replay (F19)
Pick a division and month from MSEDCL's letter schedule; replay a day against a simulated cluster; compare start-time spread with the 50 MW per 15-minute switching limit; export. Labelled with its sources.

### E12. Evidence (F16)
List of claims with value, mode, source link, confidence; export to PDF and CSV; includes a signed time stamp and software version so a reader can reproduce.

---

## 5. Junior engineer (lineman): phone first

Tabs: **Tomorrow, Alerts, Log, Profile**.

### L1. Tomorrow (F12)
A vertical list of TransformerCards for the lineman's section, each with a forecast sparkline, risk band ("likely to exceed rating 09:30-11:00") and a **Visit first** badge on the top three. Features: sort by risk or by distance (uses phone location); open a card; mark visited; offline-capable.

### L2. Transformer (compact)
StatusTile, verdict, load strip, far-pump voltage, treatment chip, nearby coordinator contact, "Open Grid Lens" (uses the camera to compare with the label), "Log a fault".

### L3. Alerts
List with Acknowledge and Escalate buttons; time left before auto-escalation shown as a ring; history.

### L4. Fault log
Fast form: transformer (scan the QR on the label), type (oil leak, fuse, pole damage, supply failure during slot), photo, note, GPS. Saves offline and syncs. Feeds the grievance flow so a missed slot due to supply failure is not blamed on the farmer.

---

## 6. Village coordinator: phone-first PWA and Android app, offline-tolerant

Tabs: **Today, Register, Problems, Profile.**

### C1. Today
```
+--------------------------------------+
| Today · DT-0412 · 14 pumps           |
| [ Slot hit 71% ]  [ Not confirmed 3 ]|
| Window 08:00-16:00   Supply: on      |
| ---- SlotCard list ----------------- |
| Pump 7  Suresh · 5 hp  09:40-11:10   |
|   Not started  [ Call ] [ Absent ]   |
| Pump 3  Ramesh · 3 hp  08:15-09:40   |
|   Running ▓▓▓▓░░  [ Message ]        |
| ---- Tier 2 candidates: 3, 9, 11 --  |
|   [ Request device ]                 |
+--------------------------------------+
```
Features: header summary; per-pump SlotCards with live state (waiting, running, done, missed, absent); one-tap Call or WhatsApp to the farmer; mark absent or swap with a neighbour (re-packs and re-sends only to those affected); supply status banner (if supply fails, slots show "paused"); Tier 2 candidates with Request device; unconfirmed list; daily summary to share with the engineer.

### C2. Pump detail
Farmer name and consent status, hp, distance, starter type, declared hours, today's Gantt lane, 14-day slot history, notes, Request swap (Stage 2), edit declared hours (needs farmer confirmation), photo.

### C3. Register (F7, F8)
Missed-call inbox (new farmers who called to register; tap to call back and fill details); **Add transformer or pump with Nameplate Lens**: open the camera, frame the plate, OCR proposes kVA, serial, hp, make; the coordinator confirms or corrects each field; GPS pin; link pumps to a transformer; consent capture (voice call confirmation or signed link) before any farmer receives messages. Label: "Assistive reading; please confirm".

### C4. Problems
Log and track: supply failed during slot, slot too late, pump fault, dispute. Each has a reason code, optional photo, and a status; resolved items stay visible so the pattern shows up on the engineer's dashboard.

### C5. Offline queue
Shows what is waiting to send, with retry and conflict resolution (e.g. two coordinators edited the same pump). Plain text: "You are offline; this will send when you are connected."

### C6. Grid Lens (F9)
Camera view of a transformer or the rig; particles flow along the visible line; density follows current loading; a toggle between *Today (bunched)* and *With slots*; a fixed bottom label; photo mode for still images; share image with the label burned in.

---

## 7. Farmer (no app needed)

### F1. Voice call (F5)
Script, under 20 seconds, Hindi or Marathi, from a cached recording:
"Namaste Ramesh-ji. Kal aapke pump ka number: subah 9:40 se 11:10, phir dopahar 1:30 se 2:50. Is samay transformer par kam load rahega, voltage achha milega. Slot ke liye 1 dabaiye. Badalna ho to 2 dabaiye." Press 2: one question about afternoon water, then the cluster is re-packed and only affected neighbours are called back. A missed call to our number registers a new farmer and triggers a callback. Wording needs native-speaker review. Calls only go to people who opted in; calling hours respected.

### F2. WhatsApp voice note
Same message as a short OPUS note (kept small so it shows a play icon), with quick-reply buttons (Yes, Change). Works only after the farmer has messaged or miss-called us (the 24-hour window).

### F3. My Turn card (F6)
```
+--------------------------------------+
|  नमस्ते रमेश                           |
|        Your turn                     |
|          ( 09:40 )  ring countdown   |
|        until 11:10 · 5 hp pump       |
|  [ ▶ Listen ]      [ ✓ I will run ]  |
|  [ Change my slot ]                  |
|  Later today: 13:30-14:50            |
|  Last week: you ran 6 of 7 slots     |
+--------------------------------------+
```
Features: signed link or QR, no login; big type; language toggle; listen button plays the cached audio; Confirm and Change (changes go to the coordinator and the optimiser); a neutral "supply was off" button that records the cause; no scores against other farmers. Works on a basic Android browser, loads in a few seconds on a slow link.

### F4. QR status page (F15)
Printed on the transformer label. Public, no login, no personal data: today's windows by anonymous pump number, transformer status band with its mode chip, data age, how to register (call this number), how to report a fault. Static page, cheap to host.

---

## 8. Visitor and judge: public demo tenant (read-only)

Tabs: **Tour, Rig, Evidence, Not proven, Reproduce, Profile.**

### V1. Guided tour
A stepper with five chapters, each highlighting one number and its source: the problem; the bunched start; LevelField slots; the farmer's call; verification and money. Each step has *Show me* (opens the real screen in demo mode) and *Why this is honest* (mode and limits). Role switcher lets a visitor see the engineer, coordinator and farmer views in one tap. The tour states the light-use condition on the slots chapter.

### V2. Rig live
Live MQTT view: four pump lanes with state, current and voltage at the supply and the far pump, event log, a *Bunched / LevelField* switch that drives the real rig (rate-limited and only when the rig is online), water totals per bottle, a camera-feed slot, and a clear **Rig online / offline** state with the last reading time. If offline, it replays the last recorded run labelled *Replay of a rig recording*. Mode chip: Rig-measured.

### V3. Evidence
The claims register: claim, value, mode, source, confidence, and a link to the screen it appears on. Search and filter by mode.

### V4. What we have not proven
Plain list: no field data; compliance assumed; noise assumed; rebound size unknown; most rural transformers unmetered; payer unconfirmed; scheduling gain collapses when pumps use most of the window. Each line links to the evidence.

### V5. Reproduce
Commands to rerun the simulations, repository link, rig bill of materials and wiring photo, the fake-rig command, download of the APK, version and build time.

---

## 9. Platform admin (desktop)

Rail: **Users, Sources, Devices, Safety, Demo.**

- **A1 Users and roles:** approve pending accounts; assign role and area; suspend; audit of role changes; invite by email or phone; judge tenant accounts.
- **A2 Data sources:** each feed with status, last fetch, quota use (Open-Meteo limits, Sarvam credit, telecom credit), keys held in a secret store (never shown), import CSV of real transformer data with a validation report.
- **A3 Rig and devices:** list of ESP32 nodes (online, firmware version, last reading), over-the-air update, test relays safely (low-voltage only), calibration notes for sensors.
- **A4 Safety:** the global **kill switch** for dispatch, per-channel switches (voice, WhatsApp, Telegram, SMS to Tier 2), rate limits, calling-hours guard, consent register export.
- **A5 Demo:** reset the judge tenant to a known state, load scenarios, generate fake-rig runs, toggle wall mode (dark, large type).

---

## 10. Role matrix (who sees which screen)

| Screen | Admin | EE | JE | Coordinator | Farmer | Visitor |
|---|---|---|---|---|---|---|
| Sign-in, Profile, Settings, Data and trust | yes | yes | yes | yes | profile only via link | sign-in only |
| Fleet, Transformer detail | all | division | section | village (limited) | no | demo |
| Planner, Simulator, Prove, Money | yes | yes | no | no | no | demo (read-only) |
| Alerts | yes | yes | yes | no | no | demo |
| Ask, Model lab | yes | yes | no | no | no | demo |
| Village View | yes | yes | view | view | no | demo |
| Fairness, Replay, Evidence | yes | yes | no | no | no | demo |
| Today, Register, Problems | yes | yes | no | yes | no | demo |
| Tomorrow, Fault log | yes | yes | yes | no | no | demo |
| Grid Lens | yes | yes | yes | yes | no | demo |
| My Turn card, voice, WhatsApp, QR status | n/a | n/a | n/a | n/a | yes | demo |
| Tour, Rig, Evidence, Not proven, Reproduce | yes | no | no | no | no | yes |
| Users, Sources, Devices, Safety, Demo | yes | no | no | no | no | no |

Enforced on the server; hiding a menu item is not security.

## 11. Cross-cutting behaviour

- **States on every screen:** loading skeleton, empty state that teaches, error card with next step, stale-data banner, offline banner (coordinator and lineman), "Not sure" where a verdict cannot be given.
- **Languages:** English, Hindi, Marathi for all strings; right-to-left not needed; numerals stay in Latin digits (MY CALL, to keep tables readable).
- **Accessibility:** everything in section 1; screen-reader labels for charts summarise the shape ("Peak 138% at 08:00, falling to 74% with slots"); every colour paired with text or shape.
- **Android:** camera, push, offline storage, native Google sign-in, share sheet; tested on real phones weekly.
- **Privacy:** farmers' names appear only to their coordinator and engineer; the QR page is anonymous; consent is recorded before messaging; delete account removes personal data.
- **Performance:** first screen on a slow 4G link under 3 seconds for the farmer card and QR page; charts use cached data and skeletons.

## 12. Screen count and build order (MY CALL)

Count: 6 shared + 12 engineer + 4 lineman + 6 coordinator + 4 farmer + 5 visitor + 5 admin = **42 screens**, many sharing components. Build order follows the design's phasing: shared and E1, E2 first; E3, E4 and F-channel next; then E5, E6, C-screens and the Lenses; then V-screens, Village View, Ask and polish. Cut order from `10_app_design.md` still applies.

## 13. Open points (none block the next step)

1. Load-band thresholds (section 1) are proposals; I will tune them to the simulation once results are in the app.
2. Whether the lineman role earns its own tab set or shares the coordinator's; it is separate here because the jobs differ (visit order and faults against slots and registers). Say if you want it merged.
3. Marathi and Hindi copy needs a native-speaker pass before the video.
