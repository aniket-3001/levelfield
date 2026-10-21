# LevelField

*Same water. Smarter timing. A flat load on every farm transformer.*
YuvaYodha Tech x Schneider Electric. Challenge 01: Sustainable Agriculture.

## Read this first

The brief was an idea that **genuinely clears 80** on the judging rubric. I did not find one. By my own honest scoring, **Stage 1 (pump slots) alone is about 63/100 and the two-stage concept (slots, then verified pump replacement) is about 70/100** (`docs/06_honest_scorecard.md`). Impact is the heaviest criterion (25%) and nothing here is field-proven. I did not inflate the scores. The scorecard lists what would raise them.

## What is here

| Path | What |
|---|---|
| `application/project_description.md` | Application form answers: name, challenge, 483-word description including a sources line (limit 500) |
| `application/LevelField_deck.pptx` | 12-slide deck (limit 8-12), redesigned in a clean editorial style with one big number per idea. **Team slide lists Harsh Kumar, Aniket Gupta, Shreyashi Binod Kumar and Abhishek Jha; add roles if you want them.** I rendered every slide through PowerPoint and fixed overflow, but check it on your machine too |
| `application/build_slides.py` | Regenerates the deck |
| `docs/01_solution_writeup.md` | Problem, idea, fit with Indian conditions, claims and non-claims, risks |
| `docs/02_architecture.md` | System diagram (Mermaid), components, data model, control loop, money flow |
| `docs/03_ux_wireframes.md` | Farmer voice flow, DISCOM dashboard, village coordinator screen |
| `docs/04_simulation_report.md` | Model, calibration, results, sensitivities, validity limits |
| `docs/05_deployment_and_economics.md` | Unit economics (low case shown), roadmap, who pays |
| `docs/06_honest_scorecard.md` | Rubric scoring and how to move it (includes the Stage 2 update) |
| `docs/07_stage2_verified_replacement.md` | Stage 2: same-hp pump replacement by cluster, transformer-meter verification, sourced economics |
| `docs/08_research_and_references.md` | **Start here for sources:** every finding by topic with its numbered reference, URL and confidence label, what we computed ourselves, and what we could not verify |
| `docs/figures/` | All 12 slides as images, named by figure (load curve, peak histogram, swap vs slots, verification accuracy, architecture, roadmap) |
| `application/images/` | Two openly licensed photos used in the deck (CC BY-SA 4.0, credits in `docs/08_research_and_references.md`) |
| `research/round2_findings.md` | Round-2 evidence (E18-E24): pump-efficiency pilots, AgDSM history |
| `research/evidence_register.md` | Every sourced fact with a confidence label, plus gaps and corrections |
| `simulation/` | Stage 1: `levelfield_sim.py`, `analyse.py`, `headline_numbers.json`. Stage 2: `mnv_sim.py` (transformer-meter verification, about 4 minutes), `economics.py` (sourced payback and national ceiling) |

## Reproduce the simulation

```
cd simulation
python levelfield_sim.py 600 results_base.json
python analyse.py base
```
Scenario variants use environment variables: `HRS_SCALE=1.4` (peak season), `AUTO_FRAC=0.7` (more auto-starters). Needs only Python and NumPy.

## Things to check before submitting

1. **Re-check every SNIPPET-labelled number** in the evidence register (E14-E17) and round-2 findings (E21-E24). I saw them only in search summaries.
   Stage 2 cost figures (Rs 50,000-70,000 per pump) come from the 2018 Shakti report text I extracted; check them against the original.
2. **E11 (pump census) and E10 (transformer metering)** were read on secondary pages. The primary PIB page returned an error.
3. **Simulation assumptions** are listed in `docs/04_simulation_report.md`. None is field-validated.
4. **Fill in the team details** in the deck.
5. The deck no longer shows a self-score. The scoring stays in `docs/06_honest_scorecard.md` for your own use.
