# Build plan: carbon baseline

2026-12-03. Builds `docs/specs/2026-12-02.md` (the carbon baseline spec) into the live app. Same shape as the padel-tracker build plan: data check, spec gaps, then steps, stopping after each for George to check in the browser.

## 1. Data check (done 2026-12-03)

### The 4 figures the spec left open
| Figure | Draft | Found | Use | Source |
|---|---|---|---|---|
| Hybrid car vs petrol/diesel | ×0.7 | Hybrid 0.128 kg/km vs petrol 0.163, diesel 0.173 → **×0.76** | **×0.75** | DEFRA/DESNZ 2025 via [greencalculus](https://greencalculus.com/data/business-travel-freight-logistics-emission-factors/) (secondary) |
| Butane or oil (kg per kWh of heat) | ~0.23 | LPG **0.2145** (DESNZ 2025 via [greencalculus](https://greencalculus.com/methodology/lpg-combustion/)); heating oil ~0.25 (kerosene 0.249, [Australian NGA via greencalculus](https://greencalculus.com/factors/fuel-combustion-emission-factors/), not DESNZ) | **0.23** (keep, a blend of both) | secondary |
| Base electricity per home | 2,500 kWh | Spanish homes use **2,732–3,795 kWh** a year in total, including some electric heating and aircon ([Endesa, from Eurostat/IDAE](https://www.endesa.com/es/blog/blog-de-endesa/luz/consumo-energetico-hogares-espana)) | **2,700 kWh** → 0.32 t a home | company blog citing Eurostat/IDAE |
| Heat + hot water, national flat | ~7,000 kWh | Flat heating **4,171 kWh** + hot water and cooking **2,956 kWh** = 7,127 (IDAE SPAHOUSEC II, via [Repsol](https://www.repsol.es/particulares/asesoramiento-consumo/consumo-medio-de-gas-en-una-vivienda/)). Zones vary a lot: Mediterranean 6,567, continental 9,255, Atlantic 5,962 (no study named) | **7,000 kWh** (confirmed) | secondary, cites IDAE |

Caveat: I couldn't open the DESNZ 2025 spreadsheet itself (it's a download), so the hybrid and LPG rows come from a site that quotes it. Each change is under 0.1 t a person, ClimateHero's cut-off for "matters".

### Home figures, redone with 7,000 kWh (the research used 6,000)
Per household a year, then divided by the people living there. Size multiplier (×0.7 / ×1 / ×1.4) applies to heating only.

| Heating type | Calculation | kg/yr |
|---|---|---|
| Gas boiler | 7,000 × 0.18 | 1,260 |
| Heat pump / aerotermia | 7,000 ÷ 3 × 0.12 | 280 |
| Electric heaters | 7,000 × 0.12 | 840 |
| Butane or oil | 7,000 × 0.23 | 1,610 |
| Barely heat it | Gas hot water and cooking only: 2,956 × 0.18 | 530 |
| **Plus base electricity** | 2,700 × 0.12 | 320 |

Check: a medium gas-heated flat shared by 2 → (1,260 + 320) ÷ 2 = **0.79 t**, against the Spain average of 0.75. Close, so no ×1.2 uplift needed.

### Re-checked and fine
- Spain averages (Funcas 2021): 1.42 + 2.15 + 0.75 + 1.98 = 6.30 ✓. Shopping 0.4 + everything else 1.6 = 1.98 ✓.
- Meat question: 1.42 × Scarborough ratios gives 1.8 / 1.4 / 1.2 / 1.0 / 1.0 / 0.7 ✓.
- Car km bands (midpoint × 52 × 0.18): 0.2 / 0.9 / 2.1 / 3.7 ✓. 0.18 matches EST's 2025 average petrol (0.181).
- Flight bands (0.3 t per Europe return): 0.45 / 1.2 / 2.4 / 3.6 ✓. Long-haul 1.85 t a return ✓.
- Clothes (~20 kg an item) and electronics ✓.
- The spec's second-lens example: 1.5 kg × 260 = 390 kg ÷ 1.9 t = 21% ✓.

### Problems found
1. **"I'm not sure" on Europe flights maps to "3–5 a year" (1.2 t).** That isn't the Spain-average answer: all of Spain's flights and public transport together are 0.42 t a person. **Rec: default to "1–2" (0.45 t).** Knock-on: someone who answers "not sure" to everything gets travel 1.35 t against the Spain bar of 2.2 t (the Spain figure includes making cars and fuel supply; ours is tailpipe only). Accept that, and say so in the sources note. **Needs George's OK.**
2. **The flights fact in the spec doesn't match the app's own numbers.** Spec: "London is about 0.3 t, as much as driving 1,700 km". The app's comparisons say London is 345 kg. **Rec:** "One return flight to London is about 0.35 t, as much as driving 1,900 km."
3. **Two flight sizes.** The questionnaire counts a Europe return as 0.3 t (~2,000 km); "Skip one flight" saves 150 kg (Barcelona–Madrid). Both are right for their route. **Rec: keep both**; the challenge's lens just uses its own 150 kg.

## 2. Spec gaps to settle (my recommendations)
1. **What's "one-off" (not scaled to a year)?** Rec: all per-trip challenges count their full target once (Skip one flight, Bike to your hobby, Repair...). Daily and weekly challenges are scaled to a year (daily: per tick × 365, or 260 for weekdays; weekly: × 52).
2. **Which 3 challenges on the commit step?** Rec: the 3 biggest yearly savings in your hotspot area, leaving out ones you already do or have running. Two hotspots → the 3 biggest across both.
3. **Commit step when you already have 3 running.** Rec: show the 3, with Start disabled and "3 running already, finish one first".
4. **"No flights"** = 0 on both flight questions. **"No car"** = "None" on car km.
5. **Where you're heading counts running challenges only**, not finished or stopped ones (spec says "running").
6. **Leaving the questionnaire halfway** (spec: keeps nothing): the Back button on question 1 leaves, with no "are you sure".

## 3. Build approach
No new tools. New and changed files in `app/src/`:

```
data/footprint.js        questions, options (t/yr, default, source), branching, facts, Spain averages, bands
data/presets.js          + area for each challenge; "Bike to padel" renamed (id kept)
lib/footprint.js         answers → area tonnes, total, rounding, hotspot, band, already-do,
                         yearly saving, second lens, where you're heading (pure functions + tests)
lib/storage.js           version 2: baseline { start, now }, Today-card dismissal; migrate v1 → v2
state/useStore.js        save/redo baseline, dismiss card
screens/Questionnaire.jsx   questions, guess, reveal, commit step
screens/Footprint.jsx       invite, bars vs Spain, hotspot, start → now, heading, redo
screens/Today.jsx, StartChallenge.jsx, Forest.jsx   prompts, ordering, lens
App.jsx                  third tab
```

## 4. Steps (stop after each for you to check)
1. **Data and rules.** `footprint.js` data, challenge areas, rename "Bike to padel" (started challenges keep the old name). Calculator with unit tests built from the spec's examples (home ÷ people, not sure, hotspot within 20%, bands, lens capped at 100%, heading never counts a habit twice). Nothing visible yet.
2. **Saving.** Storage version 2 with migration, so existing users keep everything; backup and restore include the baseline. Tests.
3. **Questionnaire.** One question a screen, progress, Back, "I'm not sure", facts with sources, the halfway line, branching (vegans, no car). Then guess your footprint and the reveal.
4. **Footprint tab.** Third tab: invite before, bars vs Spain with hotspot, "Everything else" grey bar, ±30% and sources, redo, start → now. Then commit step after the reveal.
5. **Where you're heading** on the Footprint tab, and the second lens in challenge details and finished cards.
6. **Prompts and ordering.** Today card ("Not now" for 7 days), finished card's extra line, Start a challenge top line, hotspot area first, "You already do this".
7. **Spain wording and polish.** The ADR 0007 comparison changes (40 km drive, 100 km drive, Barcelona–Madrid flight), first-visit intro example, phone-width check, end-to-end tests for the whole flow. Then deploy with your OK.
