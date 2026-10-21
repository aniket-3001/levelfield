"""Stage-2 replacement economics from SOURCED ranges only. No life or discount rate is assumed; payback in simple years."""
PUMPS = (1.8e7, 2.2e7, 1.9e7)       # E6/E11 range and E18 (1.9 crore)
KWH_REF = 5905                      # E7: 5 hp, 1,583 h/yr
SAVE_LOW = 0.30 * KWH_REF           # 30% of reference pump (E18/E19)
SAVE_HIGH = 2760                    # Solapur measured: 6.1 MU / 2,209 pumps (E19)
COST = (50000, 70000)               # EESL cost per pump, Karnataka-Andhra (Shakti 2018, p.27)
TARIFF = (3.11, 4.0)                # solar-feeder tariff vs average power-purchase cost (E8)
EF = 0.710
print(f"per-pump saving: low {SAVE_LOW:.0f} kWh, high {SAVE_HIGH} kWh")
for cost in COST:
    for tar in TARIFF:
        for sv, n in ((SAVE_LOW, 'low'), (SAVE_HIGH, 'high')):
            print(f"cost {cost:>6} tariff {tar:4.2f} saving {n:4}: value Rs {sv*tar:7.0f}/yr  payback {cost/(sv*tar):5.1f} yr")
n = 1.9e7
for lab, k in (('low', SAVE_LOW), ('high', SAVE_HIGH)):
    e = n * k / 1e9
    print(f"ALL 1.9 crore pumps ({lab}): {e:.1f} TWh, {e*EF:.1f} Mt CO2, Rs {e*1e9*4/1e7:,.0f} crore/yr at Rs4")
print(f"capex all pumps: Rs {n*COST[0]/1e7:,.0f} - {n*COST[1]/1e7:,.0f} crore")
t = 1.0e6
print(f"first tranche 10 lakh pumps: {t*SAVE_LOW/1e9:.2f}-{t*SAVE_HIGH/1e9:.2f} TWh, {t*SAVE_LOW/1e9*EF:.2f}-{t*SAVE_HIGH/1e9*EF:.2f} Mt CO2, "
      f"capex Rs {t*COST[0]/1e7:,.0f}-{t*COST[1]/1e7:,.0f} crore, value Rs {t*SAVE_LOW*3.11/1e7:,.0f}-{t*SAVE_HIGH*4/1e7:,.0f} crore/yr")
# verification cost context: Stage 1 reduces cost per pump by DISCOM-captured value
print("Stage-1 value per pump Rs 445-2,485/yr (docs/05) is additive but small beside Stage 2")
