# Footprint questionnaire: research (2026-12-02)

Goal: about 10 tap-only questions, about 2 minutes, giving a rough yearly footprint per area (food, travel, home, shopping) next to the Spain average. Factors match `docs/data-draft.md` where one exists (DESNZ 2025, OWID / Poore & Nemecek, Spain grid 0.12).

## 1. ClimateHero
- **I couldn't read the question flow.** The questions only load after "Start the test" in a JS app, and I didn't click through it (no form use). The landing page says about 5 minutes, covering housing, travel and consumption, with results in t CO2e and your biggest areas ([site](https://carbon-calculator.climatehero.org/)).
- Its [method note](https://climatehero-help.freshdesk.com/support/solutions/articles/206000005437-how-is-my-carbon-footprint-calculated-) has three useful rules:
  - It **drops or simplifies any question that changes the result by less than about 0.1 t/yr**.
  - It adds a fixed 1 t for public services, so nobody scores below 1 t.
  - It shows results as 4 bands (<2, 2–5, 5–10, >10 t) and says "not precise to the decimal".

## 2. Other calculators and research
| Tool | What's useful |
|---|---|
| WWF UK | 24 multiple-choice questions in 4 topics (food, travel, home, stuff). Answers adjust the **UK average** up or down ([method PDF](https://www.wwf.org.uk/sites/default/files/2022-05/WWFFootprintCalculator-MethodologyDocument-2021.pdf)). SEI's analysis of 300k+ responses found travel was the largest share, at 30% ([SEI](https://www.sei.org/about-sei/press-room/uk-carbon-footprint-reductions/)). |
| Klima | "The first 10 questions… capture the biggest drivers", with 38 more questions optional ([Klima](https://klima.com/blog/introducing-new-carbon-calculator)). |
| Giki Zero | Location, then a few lifestyle questions (car? home type?). You can add more detail later ([Giki](https://giki-social-enterprise.helpscoutdocs.com/article/12-getting-started-with-giki-zero)). |
| Spain | MITECO's calculators are for organisations and town councils only. The Ministerio de Consumo calculator (JRC method) asks for energy bills and the car's engine size, so it needs typing. There's also a University of Alcalá calculator ([consumer.es](https://www.consumer.es/?p=604704)). **I found no tap-only Spanish calculator.** |

**What explains most of the difference between people**
- **Flights.** Flights are 41% of the footprint of the EU's top 1% of emitters, and almost all EU flights are taken by the top 10% ([Ivanova & Wood 2020, summary](https://theconversation.com/top-1-of-eu-households-have-carbon-footprints-22-times-larger-than-climate-targets-allow-142357)). One long-haul return flight is about 2 t ([Ivanova et al. 2020](https://eprints.whiterose.ac.uk/159418/)).
- **Car.** Living car-free saves more than 2 t/yr ([Ivanova et al. 2020](https://eprints.whiterose.ac.uk/159418/)). Car use is about a third of the footprint of the EU's top 10% of emitters.
- **Diet.** A vegan diet saves about 0.9 t on average ([Ivanova et al. 2020](https://eprints.whiterose.ac.uk/159418/)). High meat-eaters emit 2.5× as much from food as vegans ([Scarborough 2014](https://pubmed.ncbi.nlm.nih.gov/25834298/)).
- **Spain specifically.** Income is the strongest driver (elasticity 0.44). Bigger homes push the footprint up, and more people per home push it down ([Román et al., IIOA 2026](https://www.iioa.org/conferences/32nd/papers/files/5977.pdf)).
- **Calculators disagree.** Across 24 calculators given the same profiles, results had a standard deviation of 2.3 t ([Sustainability 2025](https://ideas.repec.org/a/gam/jsusta/v17y2025i14p6629-d1705925.html)). Be modest about precision.

**Length and answer style**
- **Length.** Surveys with 10 questions averaged 89% completion, against 79% with 40 questions. Most of the drop-off happens within the first 15 questions ([SurveyMonkey](https://www.surveymonkey.com/curiosity/survey_questions_and_completion_rates/)). On mobile, drop-off rises sharply after about 9 minutes ([Qualtrics](https://www.qualtrics.com/articles/strategy-research/4-tips-for-preventing-drop-offs-in-surveys/)). **10–11 single-tap questions is safe.**
- **Answer style.** Use frequency bands with everyday anchors ("about once a day", "e.g. Barcelona–London"), not raw numbers. Count flights as **return trips**. Use 4–6 options, not more.
- **Defaults.** Every question gets an "I'm not sure" option that maps to the Spain-average answer, the same way WWF adjusts from the national average. Show a progress bar ("3 of 10").
- **Branching.** Skip questions that don't apply: no car means no car-type question, and vegans skip the dairy question.

## 3. Spain averages
Source: Román et al. 2026, *Papeles de Economía Española* 187 ([Funcas PDF](https://www.funcas.es/wp-content/uploads/2026/03/Roman_et_al_PEE187.pdf)). It is **consumption-based**: it includes imports, covers all greenhouse gases, and uses Eurostat FIGARO data with INE household budget survey microdata. The year is **2021**.

| Area | t CO2e/person/yr | What it covers |
|---|---|---|
| Food | **1.42** | Food at home. Restaurants are counted separately. |
| Travel | **2.15** | Private vehicle 1.73 + other transport, including public transport and flights, 0.42 |
| Home energy | **0.75** | Household energy |
| Everything else | **1.98** | Remainder: housing and water, restaurants, leisure, clothes, services |
| **Total** | **6.30** | Down from 7.85 in 2010 |

- **Newer total.** The same research group puts the 2023 figure at **5.36 t**, with no category split ([IIOA abstract](https://www.iioa.org/conferences/32nd/papers/files/5977.pdf)). Use the 2021 split, label it "2021", and re-check it yearly.
- **Shopping (clothes and gadgets) has no Spanish figure.** Use the EU textile footprint of **0.27 t/person** for 2020 ([EEA](https://www.eea.europa.eu/en/about/contact-us/faqs/what-are-the-environmental-impacts-of-textiles)), plus about 0.1 t for electronics (my estimate). That gives a Spain "shopping" average of about **0.4 t**, flagged as estimated. The remaining ~1.6 t stays a fixed, shared amount that is the same for everyone (ClimateHero does the same with its public-services floor).
- ⚠️ `data-draft.md` says "Spain ~4.5 t". That is a **territorial / CO2-only** figure. Don't compare it with consumption-based bars.

## 4. Recommended questions (11; 10 if no car)
"→" gives t CO2e/yr for each option. "(default)" marks the option used for "I'm not sure".

| # | Area | Wording | Options → t/yr | Basis |
|---|---|---|---|---|
| 1 | Food | How often do you eat meat? | Most meals 1.8 · About once a day 1.4 (default) · A few times a week 1.2 · Fish, no meat 1.0 · Vegetarian 1.0 · Vegan 0.7 | Spain average 1.42 × [Scarborough](https://pubmed.ncbi.nlm.nih.gov/25834298/) diet ratios (7.19 / 5.63 / 4.67 / 3.91 / 3.81 / 2.89, with medium = 1) |
| 2 | Food | How much milk, cheese and yoghurt? (skipped for vegans) | Lots, every day +0.25 · Some 0 (default) · Little or none −0.2 | 30 g of cheese a day ≈ 0.26 t (23.9 kg/kg); 200 ml of milk a day ≈ 0.23 t (3.15 kg/L) ([OWID](https://ourworldindata.org/grapher/ghg-per-kg-poore), [milks](https://ourworldindata.org/environmental-impact-milks)) |
| 3 | Travel | How far do you go by car in a typical week, as driver or passenger? | None 0 · Under 50 km 0.2 · 50–150 km 0.9 (default) · 150–300 km 2.1 · 300+ km 3.7 | Midpoint × 52 weeks × 0.18 kg/km ([DESNZ 2025](https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2025), via [EST](https://fleetdecarbonisationtoolkit.energysavingtrust.org.uk/t/decarbonisation-strategy/emissions-calculated/car-van-ghg-kwh-calculations-2/)) |
| 4 | Travel | What kind of car? (only if Q3 isn't "None") | Petrol/diesel ×1 (default) · Hybrid ×0.7 · Electric ×0.17 | EV: 0.17 kWh/km × 0.12 kg/kWh + charging losses ≈ 0.03 kg/km. Hybrid ratio is an assumption; check it against the DESNZ hybrid row. |
| 5 | Travel | Return flights within Spain/Europe in a year (e.g. BCN–London) | 0 · 1–2 0.45 · 3–5 1.2 (default) · 6–10 2.4 · 10+ 3.6 | ~2,000 km per return trip × 0.15 kg/km (DESNZ 2025 short-haul incl. non-CO2, [via](https://cultureforclimate.scot/?p=8938)) ≈ 0.3 t per trip |
| 6 | Travel | Return flights outside Europe in a year (e.g. BCN–New York) | 0 (default) · 1 1.85 · 2 3.7 · 3+ 5.5 | BCN–NYC return 12,300 km × 0.15 ([DESNZ via Climatiq](https://www.climatiq.io/data/emission-factor/1478ba94-868c-4310-b26f-ba37396516fe)) |
| 7 | Home | How is your home heated, including hot water? | Gas boiler (default) · Heat pump / aerotermia · Electric heaters · Butane or oil · Barely heat it | See home formula below |
| 8 | Home | Size of your home? | Small (<60 m²) ×0.7 · Medium (60–100) ×1 (default) · Large (>100) ×1.4, applied to heating | Dwelling size raises the footprint ([IIOA](https://www.iioa.org/conferences/32nd/papers/files/5977.pdf)) |
| 9 | Home | How many people live there, including you? | 1 · 2 · 3 · 4+ (counted as 4). Default: 2 | The home total is divided by this |
| 10 | Shopping | New clothes and shoes? | Almost none or second-hand 0.1 · A few a season 0.15 · About one a month 0.25 (default) · Several a month 0.5 | EU average 0.27 ([EEA](https://www.eea.europa.eu/en/about/contact-us/faqs/what-are-the-environmental-impacts-of-textiles)); ~20 kg per item (T-shirt 7, jeans 33: data-draft) |
| 11 | Shopping | New electronics in the last year? | None 0 · Phone or small gadget 0.07 (default) · Laptop or tablet 0.16 · Several 0.4 | Phone 65 kg, laptop 160 kg ([Apple iPhone 16](https://apple.com/environment/pdf/products/iphone/iPhone_16_and_iPhone_16_Plus_PER_Sept2024.pdf), [MacBook Air](https://apple.com/environment/pdf/products/notebooks/M4_MacBook_Air_PER_March2025.pdf)) |

**Home formula** (kg/yr per household, then divided by Q9):
- **Base electricity:** 300 kg. That is about 2,500 kWh × 0.12 kg/kWh, an assumption to check.
- **Heating and hot water:** a medium flat uses about 6,000 kWh of heat. That is below the national flat figure of 4,171 kWh for heating plus 2,956 kWh for hot water and cooking, because Barcelona's climate is mild ([IDAE SPAHOUSEC II via Repsol](https://www.repsol.es/particulares/asesoramiento-consumo/consumo-medio-de-gas-en-una-vivienda/)).

| Heating type | Calculation | kg/yr |
|---|---|---|
| Gas boiler | 6,000 × 0.18 ([DESNZ](https://www.climatiq.io/data/emission-factor/989715b3-8736-4500-8929-bf09a1b44dfa)) | 1,080 |
| Heat pump | 6,000 ÷ COP 3 × 0.12 | 240 |
| Electric heaters | 6,000 × 0.12 | 720 |
| Butane or oil | 6,000 × ~0.23 (DESNZ LPG/oil rows; check) | ~1,380 |
| Barely heat | Gas hot water only: 2,500 × 0.18 | 450 |

- **Check:** a medium flat with a gas boiler and 2.5 people gives 0.55 t/person, against the Spain average of 0.75. Consumption-based figures also include upstream emissions from fuel supply, so they come out higher. An optional ×1.2 uplift would close the gap.

**Changes from the draft**
- **Kept:** meat, dairy, car km, short and long flights, heating, home size, people.
- **Added:** car type (it changes car emissions about 6×) and flight examples.
- **Split:** "clothes and gadgets" into two questions (different units and habits).
- **Dropped: green electricity yes/no.** Spain's grid is already low (0.12 kg/kWh in the project, [Electricity Maps](https://www.electricitymaps.com/grid-in-review-2025/spain); 2024 sector emissions of 27 Mt over ~262 TWh ≈ 0.10, derived from [REE](https://www.ree.es/en/press-office/news/press-release/2025/03/electricity-generation-from-renewable-energies-in-spain-grows-by-10-3-in-2024-reaching-record-levels)). Base electricity is about 0.1–0.15 t/person, below ClimateHero's 0.1 t cut-off once you account for the shared-home split. Green tariffs are certificate-based (market-based accounting), which doesn't match the location-based Spain average.

## 5. Spain differences
- **Mild climate.** Heating is low, so home is rarely the hotspot unless the home is large, heated with gas or butane, and has 1 person. The national flat heating figure overstates Barcelona.
- **Heat pumps and split AC units are common** on the Mediterranean coast. A heat pump cuts heating to about a quarter of a gas boiler's.
- **Clean grid** (~0.10–0.12). Electric heating and EVs score low. Don't reuse UK grid-based DESNZ EV or electricity factors (UK ≈ 0.2).
- **Butane bottles** are still common in older flats, so keep them as an option.
- **Flights.** The target user flies ~10×/year (data-draft note). For many users **travel will be the hotspot by far**: 10 short-haul return trips ≈ 3 t, twice the Spain travel average.

## 6. Pitfalls
- **Double counting:**
  - Diet covers all eating, while the Spain "Food" average excludes restaurants. Accept that as a small mismatch and state it.
  - Keep "kg saved by challenges" separate from the footprint and never add them up (ADR 0005).
  - Count flights per **return** trip.
- **Business travel.** Ask about personal trips only (not paid by work). Consumption-based national averages count work travel in the employer's footprint.
- **Per person vs per household.** Divide only the home area by household size. Car km is per person, so shared rides count per person.
- **Leave out:** green electricity, offsets, pets, streaming and digital, waste and recycling. Each is under 0.1 t, or the evidence for it is weak.
- **Precision:**
  - Round to **0.1 t** and say "rough estimate (±30%)".
  - Mark a hotspot only for the biggest area. If two areas are within ~20% of each other, say "food and travel are both big".
  - Show the user's bar against the Spain bar, not percentages of the total.
  - Show the fixed ~1.6 t "shared, same for everyone" separately, so it is never a hotspot.
- **Label sources and years** on the results screen: Spain 2021 (Funcas), DESNZ 2025, OWID.
- **Still to check:** the DESNZ 2025 hybrid and LPG/oil rows, the 2,500 kWh base electricity figure, and the 6,000 kWh medium-flat heat figure (the SPAHOUSEC II Mediterranean tables would settle it).
