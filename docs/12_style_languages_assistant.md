# Visual style, languages and the AI assistant (DRAFT addendum)

Date: 2026-10-21. Adds to `10_app_design.md` (features) and `11_screen_specs.md` (screens). Where this conflicts with the colour and layout notes in doc 11 section 1, **this document wins**. Labels: **READ** (read on a primary page), **SNIPPET** (search summary only), **MINE** (my inference, untested), **YOURS** (you decided).

---

## 1. What Vayu actually looks like (I ran it and took screenshots)

The repo has no screenshots (its contributing rules ban media files) and the live link did not resolve from here, so I installed the open-source app with install scripts disabled and rendered it in headless Chrome on sample data. Findings:

- **It is not soft.** It is a flat, Apple-style look: a cool grey page (`#f2f2f7`), white cards with 20 px corners, one blue accent, system fonts, thin separators, a translucent tab bar, no gradients, no shadows, no texture.
- **The saturated colour comes from the data.** Air-quality cards are filled with strong red, orange and purple. That is where its personality is.
- **Its one rich visual is the dark isometric "World" scene** (voxel classrooms with red particles on a navy panel).
- Its design notes say "restrained colour, generous space", and its landing page uses the same plain tokens.

So "soft colours and soft texture" is **not** something Vayu has; I read your request as a direction you want for LevelField, informed by Vayu's calm tone. The sample I built (section 2) is my interpretation. Say if you meant something else.

A rendering glitch: in forced light mode the search box and the first card rendered dark in my screenshots. I did not investigate; it may be a headless-browser artefact or a real bug in its light theme.

## 2. Soft style for LevelField (MY proposal; sample at `docs/mockups/soft_style_sample.png`, source `soft_style_sample.html`)

The sample is a throwaway sketch of three screens (Fleet, Transformer, Ask). It is not the app.

**Palette**
| Token | Value | Use |
|---|---|---|
| paper | `#f5f1ea` | page background (warm, not grey) |
| ink | `#23302b` | text (deep green-grey, never pure black) |
| ink-2 | `#5d6b64` | secondary text |
| accent | `#3f7d6e` | buttons, selected tabs, user bubbles |
| accent-soft | `#dcebe5` | selected pill backgrounds |
| rose / peach / sand / sage | soft gradients from about `#f7dadc` to `#d7e6d1` | load bands: Severe, Overloaded, Busy, Light (with Healthy between sand and sage) |

**Surface and texture**
- Large corners (24 px cards, 28 px hero tile, pill chips), soft two-layer shadows.
- Frosted-glass cards and tab bar (blur behind white at about 70% opacity).
- Gentle tinted gradient glows in the page corners and a faint paper grain overlay.
- A floating rounded tab bar instead of a hard bar.

**Rules so softness never costs honesty**
1. Every status keeps a **word** and a number, not only a tint (the sample shows "Overloaded", "Busy", "Light" next to each percentage). Contrast of text on the soft tints must pass 4.5:1; I eyeballed the sample and have **not measured contrast**, so a contrast check is required before the palette is final.
2. Forecast bars stay **striped**, and the rating line stays dashed and visible.
3. Mode chips (Simulated, Rig-measured, Imported, Field) stay outlined and on every number.
4. Grain and blur respect reduced-motion and a "data saver" setting (no blur or grain on weak phones). Blur is costly on cheap Android devices (MINE, untested), so this needs a real-device check.
5. Dark mode gets its own soft palette (deep green-grey surfaces, same tints dimmed), not an inversion.
6. The Lenses and Village View keep their darker, richer look for contrast with the soft chrome, like Vayu's World panel. Each has its fixed label.

This replaces the iOS-grey tokens in doc 11. Spacing, type scale in rem, 44-pt targets and focus rings stay as Vayu's.

## 3. Languages across the interface, voice and text (YOURS: "multiple languages spoken in India" for interface, voice assistant and text assistant)

### 3.1 What each service really supports (checked)
| Capability | Service | Languages | Status |
|---|---|---|---|
| Speech to text | **Sarvam Saaras v4** (default) | **23**: Hindi, Bengali, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, English, Gujarati, Assamese, Urdu, Nepali, Konkani, Kashmiri, Sindhi, Sanskrit, Santali, Manipuri, Bodo, Maithili, Dogri | READ ([models page](https://docs.sarvam.ai/api-reference-docs/getting-started/models)) |
| Text to speech | **Sarvam Bulbul v3** | **11**: Hindi, Bengali, Tamil, Telugu, Gujarati, English, Kannada, Malayalam, Marathi, Punjabi, Odia | READ (same page) |
| Text to speech | Bulbul v4 Flash | **10**: Hindi, English, Hinglish, Bengali, Gujarati, Kannada, Marathi, Punjabi, Tamil, Telugu (Malayalam and Odia are not in this list) | READ (same page) |
| Translation | Sarvam Mayura | 11 (same set as Bulbul v3) | READ |
| Translation | **Sarvam-Translate** | all 23 | READ |
| Translation | Amazon Translate | includes Hindi, Bengali, Gujarati, Kannada, Malayalam, Marathi, Punjabi, Tamil, Telugu, Urdu; **no Odia or Assamese seen** | SNIPPET ([AWS docs](https://docs.aws.amazon.com/translate/latest/dg/what-is-languages.html)) |
| Speech and translation | **Bhashini** (government) | 22 scheduled languages for speech and translation, but "coverage varies materially by language"; free for non-commercial use per a summary; sign-up gives an API key | SNIPPET ([docs](https://bhashini.gitbook.io/bhashini-apis)) |
| Conversational LLM | Sarvam-105B Conversations | 11 languages, "post-trained for real-time dialogue and voice agents" | READ (models page) |
| Conversational LLM | Claude | Anthropic reportedly improved ten Indian languages (Hindi, Bengali, Marathi, Telugu, Tamil, Punjabi, Gujarati, Kannada, Malayalam, Urdu); quality is **uneven**: one robustness study found Claude deferring to wrong cues far more often in Bengali, Tamil and Telugu (about 20-24%) than in English or Hindi (about 4-5%) | SNIPPET (third-party blog and an arXiv audit; not an accuracy benchmark) |
| Fonts | Noto Sans families per script, with the "UI" variants for tight vertical space | Devanagari, Bengali, Gujarati, Gurmukhi, Kannada, Malayalam, Odia, Tamil, Telugu | SNIPPET ([Noto docs](https://notofonts.github.io/noto-docs/website/use/)) |

### 3.2 What this means for the language plan (MY CALL)

Treat languages in **three tiers**, so we promise only what the services can deliver:

| Tier | Languages | Interface | Text assistant | Voice in | Voice out (spoken answer) |
|---|---|---|---|---|---|
| **A: full** | English, Hindi, Marathi, Bengali, Tamil, Telugu, Gujarati, Kannada, Punjabi | yes | yes | yes | yes |
| **B: no spoken answers yet** | Malayalam, Odia (Bulbul v4 Flash lacks them; v3 has them, so they may be Tier A if we use v3) | yes | yes | yes | v3 only |
| **C: understand and text only** | Urdu, Assamese, and the other Sarvam STT languages | basic strings via translation | via translation | yes (Saaras) | no (no Bulbul voice) |

- Tier A has strong support on every service I checked; Claude's quality in Bengali, Tamil and Telugu is the weakest link, so the **assistant must be evaluated in each language** before the language is shown as supported (section 4.4).
- **Interface strings** in Tier A are translated by us with a review pass; do not machine-translate safety-relevant text (slot times, alerts) without review. For long-tail languages, machine translation with a visible "machine-translated" label is acceptable.
- The farmer voice scripts are **fixed, pre-rendered audio per language**, not live generation, so what farmers hear is reviewed.
- Numbers, times and units stay in Latin digits with the script's words around them (MY CALL, as in doc 11).
- Language is chosen at first run, stored on the profile, and can be switched on every screen. The assistant replies in the language the user wrote or spoke, unless the user pins one.
- **Right-to-left:** Urdu needs it (and is the only RTL language here); Tier C Urdu gets RTL layout later, not in the first release (MY CALL).

### 3.3 Interface engineering notes
- A standard i18n library with message files per language, plural and number formatting per locale, and a pseudo-locale test that flags clipped or overflowing text.
- Indic scripts have tall stacked glyphs: use the script-specific Noto "UI" fonts, a larger line height for those scripts, no fixed-height boxes or `overflow: hidden` on text (the Noto docs mention the UI variants for tight vertical space; the line-height guidance is **MINE**, to be tested).
- Embedding nine script fonts is heavy (one project reports about 5 MB for nine); load only the active language's font, and rely on system fonts first (SNIPPET).
- Charts, maps and status words must be translated too; chart screen-reader summaries are generated per language.

## 4. The AI assistant ("Ask LevelField"): text and voice

### 4.1 What it is
One assistant, reachable from a floating button on every screen (and the Ask tab), in text and voice, in the user's language, **role-aware**: it only knows what that user is allowed to see.

### 4.2 What it can do, by role
| Role | Examples (spoken or typed) | Action buttons it may offer |
|---|---|---|
| Engineer | "Which transformers overload tomorrow?" "Why is DT-0412 red?" "Which need a pump swap?" "What is the payback if we swap 500 pumps?" | Show on map, open transformer, create plan (draft only), export evidence |
| Lineman | "Which three should I visit first?" | Open transformer, log a fault |
| Coordinator | "Who has not confirmed today?" "Mark Suresh absent." | Call, message, mark absent (asks for confirmation) |
| Farmer (voice line and My Turn card) | "When do I run my pump?" "Can I change my slot?" "Why does my pump slow down?" | Confirm, change request to coordinator |
| Visitor | "What have you not proven?" "Show me the rig." | Open Evidence, open Rig |
| Everyone | "Explain this screen." "What does Overloaded mean?" | none |

### 4.3 How it works (so it stays honest)
1. **Speech in:** voice goes to a speech-to-text service (Sarvam Saaras covers 23 languages) and becomes text; typed text goes straight in.
2. **Understand and fetch:** the assistant asks for **tools** that read our data (fleet, transformer, plan, slot ledger, evidence) under the signed-in user's permissions. It never sees data outside the user's scope.
3. **Answer from facts only:** a language model writes the reply from the retrieved facts. **Fact gate (as in Vayu's Watch):** every number in the reply must appear in the retrieved facts, or the assistant falls back to a plain template answer and says so. The facts used are shown under every reply with their data mode (Simulated, Rig-measured...).
4. **Speech out:** the reply is spoken with Bulbul where the language has a voice; otherwise text only.
5. **Actions need a tap:** the assistant can propose a plan or a message but **never sends, dispatches or changes anything itself**. Anything that affects farmers or the rig needs an explicit confirmation, and the global kill switch applies.
6. **No medical, legal or official-order claims**; for questions it cannot answer from data it says "I do not have that" instead of guessing.
7. **Privacy:** farmer names and numbers are only visible to roles allowed to see them; conversation logs are stored per user with a delete option; voice audio is not kept after transcription unless the user opts in (MY CALL).

### 4.4 Language quality gate (so we do not claim what we cannot deliver)
For each Tier A language, before it is switched on: (a) a native-speaker review of the interface and the fixed scripts; (b) a test set of at least 30 typical questions per role, scored by a native speaker for correctness and tone (MY CALL on the number); (c) a check that numbers and units in replies match the facts; (d) a speech check of ASR and TTS on the farmer's likely accents and on phone-line audio quality (8 kHz audio is worse than a laptop microphone, and I have not tested it). A language that fails stays at Tier B or C and is labelled "beta".

### 4.5 Model choice (open, to settle in implementation)
Candidates: Claude (strong reasoning and tool use, uneven in some Indian languages), a Sarvam model (11 languages, tuned for dialogue), or a hybrid that routes by language. I have **not** benchmarked these on our questions. Plan: build the fact-gated tool layer first so the model can be swapped, then run the section 4.4 test set on each candidate and choose per language.

### 4.6 Voice on the phone line vs. in the app
- **In the app:** push-to-talk with a mic button; the reply is shown and spoken.
- **Phone call (farmer):** the fixed slot script, plus a limited keypad menu. Free-form spoken questions on the call use Exotel's streaming option feeding the same assistant (Exotel documents a WebSocket voicebot feature) and are a **stretch goal**; the prototype uses keypad choices (MY CALL), because live telephony audio quality and delay are unproven.
- Everything the farmer hears or is asked is logged for the coordinator and can be reviewed.

## 5. Costs and limits to keep in mind (all SNIPPET or READ as marked in doc 09)
- Sarvam TTS about Rs 2-3 per 1,000 characters, speech to text about Rs 30 per hour; a demo needs a few hundred rupees at most.
- Use pre-rendered audio for scripts and cache common assistant answers.
- The assistant model cost depends on the choice in 4.5 and is not estimated here; AWS credit may or may not cover a given model (unconfirmed).

## 6. What changed in the earlier documents (applied)
- `11_screen_specs.md`: a note at the top of section 1 says the soft palette supersedes its colours, and adds the language picker with tier badge, the assistant button on every screen, and Ask (E8) as the full assistant. The per-screen sketches themselves were **not** redrawn.
- `10_app_design.md`: added F24 (voice and text assistant), F25 (multilingual interface) and two "done" criteria (language quality gate; soft style after a contrast check).

## 6a. Decided (YOURS)
- Language order: **English, Hindi and Marathi first**, then the rest of Tier A.

## 7. Open points
1. The tier list is my proposal from what the services support. The first three languages are confirmed (see 6a).
2. Contrast of the soft palette is unmeasured.
3. Which assistant model, per language, is decided by the test in 4.4 and 4.5.
4. Whether free-form voice on the farmer phone call is worth attempting (stretch).
