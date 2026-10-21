# Locale review

**Hindi (`hi.json`) and Marathi (`mr.json`) are drafts awaiting native-speaker review.** English (`en.json`) is the source of truth. Do not ship the drafts to field users as final.

## Fleet headline usage (for Task 10)

Call `t('fleet.headline', { count: overloaded, overloaded, total, schedule, swap, both })` when `overloaded > 0`, and `t('fleet.headline_none', { total })` otherwise. `schedule`, `swap` and `both` are counts among the overloaded transformers only (`overloadedByTreatment`). The KPI tiles are fleet-wide counts, captioned `fleet.kpiCaption`. The headline is a recommendation, not a prediction.

## Keys added for the Fleet and Transformer screens (Task 10)

Also review: `fleet.kpi.*` (five count labels, including "both" so the counts add up), `detail.*` (back, why, slack ratio, mean pump hours, before/after comparison, and the "slots do not lower the peak" notice), `loading`, `nav.label`, `lang.label`. `detail.noImprovement` must stay neutral: it must not suggest the slots help.

## Keys added for the Pumps schedule (Pumps Gantt)

Also review: `starter.auto|gsm|manual` (starter types as people say them on site; they are the text that tells starters apart, never colour), `pumps.title`, `pumps.none`, `pumps.overlap_one|_other` (the `_other` form takes `{{count}}` and `{{time}}`; `_one` means pumps never run together), `pumps.chart` (screen reader label for the chart; takes `{{from}}` and `{{to}}` clock times), `pumps.total_one|_other` (total pump count read out with the chart), `pumps.row` (one screen reader sentence per pump: id, HP, starter word, start and end time, hours), `pumps.hours`, `pumps.hp` and `pumps.proposal`. `pumps.noReduction` is shown only when the After slots do not lower the number of pumps running together; it must stay neutral and must not suggest an improvement. `pumps.proposal` must stay neutral: it must say the After schedule is simulated and must not suggest it is better.

## How to review

Reviewers must check **every key** in both files, not only the short labels. The sentence-level keys need the most care:

- `fleet.headline`, `fleet.empty.*`, `error.*`, `reason.*`: each must say what happened and what to do, in plain words a field engineer or operator uses.
- `age.*` and `card.pumps_*`: both `_one` and `_other` forms are present because i18next selects by plural category; confirm each reads correctly for 1 and for larger numbers.
- Technical terms (transformer, pump, rating, slot, rig): confirm the term is the one people actually say on site, and whether the English or the Devanagari form is preferred.
- Numbers always arrive through `{{interpolation}}` and stay Latin digits (0-9) in every language. Do not type Devanagari digits.
- `lang.en`, `lang.hi`, `lang.mr` are each language's name in its own script and should not be translated.

Review steps: open `en.json` beside the file under review, go key by key, edit the value, then run `npx vitest run apps/web/src/i18n` (checks keys match, Devanagari present, no Devanagari digits). Record the reviewer name and date below when a file is signed off.

| File    | Status | Reviewer | Date |
| ------- | ------ | -------- | ---- |
| hi.json | Draft  |          |      |
| mr.json | Draft  |          |      |

## Known gaps

The fleet `note` and the provenance `source` string are English data strings from the API and are not translated in Hindi or Marathi yet.
