# LevelField: UX wireframes

Text wireframes. Three users: the farmer (voice), the DISCOM engineer (web), the village coordinator (mobile web).

## 1. Farmer: voice and WhatsApp voice note (no screen needed)

Design principles: local language, under 20 seconds, one action, works on a basic phone.

```
[Evening call or voice note, 7:00 pm]
"Namaste Ramesh-ji. Kal aapke pump ka number: subah 9:40 se 11:10, phir dopahar 1:30 se 2:50.
 Is samay transformer par kam load rahega, voltage achha milega.
 Slot ke liye 1 dabaiye. Badalna ho to 2 dabaiye."

[Press 2: change request]
"Kal aapko dopahar mein zyada paani chahiye? 1 dabaiye haan, 2 dabaiye nahin."
-> The optimiser re-packs the cluster and calls back only the affected neighbours.

[Missed-call to register / report a problem]
Miss call to a number -> callback in the farmer's language -> pump size, DT, village.
```

Language and call timing are set per village. Exact wording needs field testing with farmers; the text above is a draft only.

## 2. DISCOM engineer: web dashboard

```
+--------------------------------------------------------------------------------+
| LevelField | Division: ____  | Season: Rabi | Window: 08:00-16:00      [Export]   |
+--------------------------------------------------------------------------------+
| WORST TRANSFORMERS (ranked by overload hours)          |  MAP (DT dots by colour)  |
|  1  DT-0412  63 kVA  peak 138%  3.2 h over  8 pumps    |   red   >120% peak       |
|  2  DT-0377  25 kVA  peak 131%  2.9 h over  5 pumps    |   amber 100-120%         |
|  3  DT-0501 100 kVA  peak 127%  2.4 h over 11 pumps    |   green <100%            |
+--------------------------------------------------------+---------------------------+
| SELECTED: DT-0412    [ Before slotting ]  [ After slotting ]                       |
|  kVA load over the window   ^                                                      |
|   rating line ------------- |  ___                                                 |
|                             | /   \___      (shows the spike flattened)            |
|  Tail-end voltage: 0.86 pu -> 0.94 pu    LT loss: 9.1% -> 5.8%                     |
|  Compliance this week: 64%   Tier: 1 (voice)  [Recommend Tier 2 for 3 pumps]        |
+--------------------------------------------------------------------------------+
| Quarterly verification: avoided loss kWh | avoided overload hours | invoice basis |
+--------------------------------------------------------------------------------+
```

## 3. Village coordinator (FPO member or local entrepreneur): mobile web

```
Today: 14 pumps on DT-0412
[Slot hit rate: 71%]   [Neighbours not confirmed: 3]
Pump 7 (Suresh, 5hp)  slot 09:40  -> not started   [Call]  [Mark absent]
Tier 2 candidates: pumps 3, 9, 11 (always bunch at window open)  [Request device]
```

## 4. What we have not designed yet

- Voice prompts in languages other than Hindi (draft only), and an accessibility check with farmers.
- Grievance flow when a slot is missed because supply failed. Needed before any pilot.
