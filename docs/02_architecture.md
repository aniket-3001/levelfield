# LevelField: system architecture

## Diagram: data, control and money flows

```mermaid
flowchart LR
  subgraph Field
    P[Pumps + auto-starters]
    G[GSM mobile starter<br/>Tier 2 only]
    M[DT meter / feeder meter<br/>where installed]
  end
  subgraph Farmer channel
    V[IVR / WhatsApp voice note<br/>vernacular, missed-call register]
  end
  subgraph LevelField cloud
    R[(Pump & DT register<br/>hp, position, DT id)]
    F[Overload model<br/>load, voltage, ageing]
    S[Slot optimiser<br/>transformer + well-recovery constraints]
    L[Slot-hit ledger<br/>who ran when]
  end
  subgraph DISCOM
    D[Dashboard: ranked overloaded DTs]
    B[Quarterly savings verification]
  end
  PS[PM-KUSUM feeder solar<br/>generation profile] --> S
  M -- 15-min kW --> F
  R --> F --> S
  S -- slots --> V --> P
  S -- schedule --> G --> P
  P -- start/stop via G, or farmer missed-call confirm --> L
  L --> F
  F --> D
  L --> B
  B -- avoided losses + avoided DT failures --> RV[Outcome payment<br/>from DISCOM / state RDSS budget]
  RV --> O[Operating partner / FPO / ESCO]
```

## Components
![Architecture](figures/fig08_architecture.png)


| Component | Does | Depends on |
|---|---|---|
| Pump & DT register | Maps each pump to a DT, hp, distance from DT | DISCOM connection records; farmer self-registration by missed call |
| Overload model | Estimates DT kVA, tail-end voltage, hot-spot ageing from register + any meter readings | IEEE C57.91 thermal model; radial power flow (as in the simulation) |
| Slot optimiser | Assigns start and session length per pump; minimises squared kVA and tail-end moment; splits sessions for well rest; rotates fairness | Supply window, pump hours (farmer-declared), solar profile |
| Voice channel (Tier 1) | Calls or WhatsApp voice notes in local language; confirm with a keypress or missed call | Mobile network; no smartphone needed |
| GSM starter (Tier 2) | Executes slots automatically; replaces blind auto-start with randomised delay | Existing mobile starters (E15) |
| Slot-hit ledger | Records slots delivered vs. run (from starter logs or confirmations) | Tier 2 logs / farmer confirmation |
| DISCOM dashboard | Ranked overloaded DTs, voltage map, before/after | Register + optional DT meters (42% of DTs metered, E10) |

## Data model (core tables)

```
pump(pump_id, farmer_id, dt_id, hp, distance_m, starter_type[auto|gsm|manual], declared_hours)
dt(dt_id, feeder_id, rating_kva, lat, lon, metered[bool], hv_voltage_nominal)
slot(slot_id, date, pump_id, start_ts, end_ts, session_no, rest_after_min, tier[1|2])
event(event_id, pump_id, ts, type[start|stop|confirm|miss], source[gsm|farmer|meter])
reading(dt_id, ts, kw, kvar, v_ll)           -- 15-minute, where metered
verification(dt_id, quarter, loss_kwh_before, loss_kwh_after, overload_hours_before, overload_hours_after)
```

## Control loop

1. Evening before: optimiser reads the next day's supply window (DISCOM feed or fixed schedule), pump register, declared hours, solar profile for the feeder.
2. Optimiser outputs slots. Hard rules: DT kVA at or below rating; no session longer than the cluster's recovery limit; each farmer's declared hours met.
3. Tier 2 pumps get a schedule over SMS. Tier 1 farmers get a voice call or note.
4. During the day: events feed the ledger; if the window shortens, remaining slots are re-packed and re-sent.
5. Weekly: fairness check (tail-end farmers rotated); monthly: compliance and overload hours per DT go to the dashboard.

## Money flow

Pump energy in this context is mostly unmetered and subsidised (E1, E12), so the beneficiary of avoided losses and avoided transformer failures is the DISCOM. The proposal is an **outcome-based fee** paid from verified avoided losses and avoided failures. This is a proposal; no source confirms a DISCOM would pay this way, so the pilot must test it.

## Why this architecture is feasible

- No new field hardware for Tier 1; Tier 2 reuses commodity GSM starters.
- Optimiser is small: the simulation schedules a 14-pump cluster in well under a second on a laptop.
- DISCOM integration is read-only at first (a CSV of connection data), so no SCADA access is needed.
