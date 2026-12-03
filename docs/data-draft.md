# Data draft: factors, presets, comparisons (2026-11-27)

Status: **draft for George to edit.** All figures are kg CO2e, "estimated", rounded to 0.1 kg where shown in the app.
Confidence: ✅ checked against a source (2026-11-27) · ⚠️ not yet checked · ❓ judgement call, you decide · **RE** = shown in the app as "rough estimate" (no good source exists).

Note: most ✅ figures were confirmed via reputable secondary pages quoting the source (e.g. Climatiq and GreenCalculus mirrors of DESNZ), not the original spreadsheet. Good enough for "estimated" in a consumer app; open the original files only if a number gets challenged.

## ⚠️ One spec fix found
The spec's example "return flight to Madrid (12 kg CO2)" is about 10x too low. BCN–MAD return is ~1,000 km × ~0.15 kg/km ≈ **150 kg** per passenger. 12 kg is closer to "driving ~65 km". Spec example to be updated.

## 1. Factor table
| ID | Factor | Value | Source | Conf. |
|---|---|---|---|---|
| CAR | Average petrol car, per km | 0.18 | DESNZ 2025 conversion factors (via Energy Saving Trust) | ✅ |
| BUS | Local bus, per passenger km | 0.10 | DESNZ 2025: 0.104 average local bus (GreenCalculus); 0.125 outside London (Climatiq) | ✅ |
| RAIL | Train / metro, per passenger km | 0.035 | DESNZ 2025: national rail 0.035, tram 0.029 (GreenCalculus) | ✅ |
| ACTIVE | Bike / walk, per km | 0 | (food energy ignored) | ✅ |
| SHORT | Short-haul flight, per passenger km (economy, incl. non-CO2) | 0.15 | DESNZ 2025: 0.24/mile (cultureforclimate.scot) | ✅ |
| LONG | Long-haul flight, per passenger km (incl. non-CO2) | 0.15 | DESNZ 2025: 0.153 with RF (Climatiq) | ✅ |
| BCNMAD | One return flight BCN–MAD (~1,010 km) | 150 | SHORT × 1,010 | ✅ derived |
| BCNNYC | One return flight BCN–New York (~12,300 km) | 1,850 | LONG × 12,300 | ✅ derived |
| BEEF | Beef, per 100 g protein (median) | 25 | Our World in Data / Poore & Nemecek 2018 | ✅ |
| CHICK | Chicken, per 100 g protein | 4.3 | OWID / Poore & Nemecek | ✅ |
| TOFU | Tofu, per 100 g protein | 1.6 | OWID / Poore & Nemecek | ✅ |
| MEATMEAL | Saving from swapping an average meat meal for a veggie one | 1.5 | OWID; mixed beef/pork/chicken portion ~2.2 vs veggie ~0.7 | ❓ |
| BEEFMEAL | Saving from swapping a beef meal (30 g protein) for tofu | 7.0 | (BEEF − TOFU) × 0.3 | ✅ derived |
| COWMILK | Dairy milk, per litre | 3.15 | OWID / Poore & Nemecek (via Hubbub, Ethical Consumer) | ✅ |
| OATMILK | Oat milk, per litre | 0.9 | same | ✅ |
| GRID | Spanish electricity, per kWh | 0.12 | Electricity Maps 2024 (124 g); Ember 2023 was 174 g | ✅ |
| GAS | Natural gas, per kWh | 0.18 | DESNZ 2025: 0.183 gross CV (Climatiq) | ✅ |
| SHOWER | 10-min hot shower (gas boiler, ~8 kWh) | 1.4 | GAS × 8 (kWh per shower not checked) | ⚠️ |
| DRYER | One tumble-dryer cycle (~2.5 kWh) | 0.3 | GRID × 2.5 (kWh per cycle not checked) | ⚠️ |
| TSHIRT | New cotton T-shirt | 7 | Arbor 4.5–8.5; Carbonfact avg 11.5. Middle value | ✅ |
| JEANS | Pair of jeans, whole life (incl. washing) | 33 | Levi's 501 LCA 2015: 33.4 | ✅ |
| SECONDHAND | Buying a clothing item second-hand instead of new | 7.5 | WRAP: T-shirt 7.5, trainers 12, jeans 30 (low end used). Vinted avg 1.3–2.4 is lower because it counts sales that didn't replace a new buy | ✅ |
| VINTED | Average avoided per second-hand item bought (any buy) | 2.4 | Vinted 2025 (2.39; 1.25–1.8 in earlier years). Platform-published | ✅ |
| REPAIR | One completed repair instead of replacing | 24 | UK Repair Café study (avg per completed repair). WRAP: T-shirt 7.5, wool jumper 16, jacket 45; Restart: laptop ~130 | ✅ |
| REFURB | Refurbished phone instead of new | 77 | ADEME study via Back Market (new ~84 vs refurbished ~7). Retailer-published, but ADEME is the French gov agency | ✅ |
| FOODWASTE | Food wasted, per kg | 2.5 | WRAP: 25 Mt CO2e ÷ 9.5 Mt UK food waste ≈ 2.6 | ✅ derived |
| BOTTLE | Single-use 500 ml plastic bottle | 0.08 | Lifecycle estimates 0.04–0.09 | ✅ |
| COFFEECUP | Disposable coffee cup | 0.05 | Studies 0.04–0.11 | ✅ |
| DELIVERY | Delivered takeaway vs cooking at home (packaging + scooter trip) | 0.5 | judgement from packaging + 5 km scooter | ❓ RE |
| SPEND | Average household spending, per € | 0.3 | Spain consumption footprint ÷ spending | **RE** |
| TREE | CO2 a mature tree absorbs per year | 22 | USDA-based figure; range 10–40 (One Tree Planted, Ecotree) | ✅ |

**Tree threshold:** a forest addition becomes a tree at **22 kg** (= one tree-year). Plants below that.

## 2. Presets (30)
Columns: kind · length · per tick formula = **kg per tick** · ticks · full estimate.
Per-trip km ones show the 10 km default; real figure = chosen km × factor.

### Food
| Name | Kind | Length | Per tick | Ticks | Full |
|---|---|---|---|---|---|
| No cow's milk in my coffee (black, or any plant milk) | daily | 4 wks | 0.1 L × (COWMILK − OATMILK) = **0.2** (plant milk swap; black saves ~0.3, counted at the lower figure) | 28 | 6 |
| No meat on weekdays for a month | daily (Mon–Fri) | 4 wks | MEATMEAL = **1.5** | 20 | 30 |
| No beef for 2 months | daily | 8 wks | BEEFMEAL × 2/7 (avg beef meals/week) = **2.0** | 56 | 112 |
| Meat- and dairy-free weekly shop | weekly | 6 wks | 7 meals × 1.0 = **7.0** | 6 | 42 |
|  | | | *Card text: "Once a week, swap the meat, cheese and milk in your shop for beans, lentils, tofu, veg and oat milk."* | | |
| Veggie for a week | daily | 1 wk | 2 meals × MEATMEAL = **3.0** | 7 | 21 |

### Travel
| Name | Kind | Length | Per tick | Ticks | Full |
|---|---|---|---|---|---|
| Bike to padel| per-trip, target 8 | 8 wks | km × CAR = **1.8** @10 km | 8 | 14 |
| Skip one flight this quarter | per-trip, target 1 | 12 wks | BCNMAD = **150** (one short-haul return not taken: a closer trip or a video call) | 1 | 150 |
| Public transport to the airport | per-trip, target 4 | 12 wks | 30 km return × (CAR − RAIL) = **4.4** (BCN airport, taxi vs train/metro; no distance question) ⚠️ | 4 | 18 |
| Train instead of a short-haul flight | per-trip, target 1 | 12 wks | BCNMAD − 1,010 × RAIL = **115** | 1 | 115 |
| Weekend away by train, not car | per-trip, target 2 | 8 wks | 200 km × (CAR − RAIL) = **29** (no distance question) | 2 | 58 |

### Home
| Name | Kind | Length | Per tick | Ticks | Full |
|---|---|---|---|---|---|
| 4-minute showers | daily | 4 wks | 6 min less than a 10-min shower = SHOWER × 0.6 = **0.8** | 28 | 22 |
| Cold showers | daily | 4 wks | no hot water for a 4-min shower = SHOWER × 0.4 = **0.6** | 28 | 17 |
| 1° kinder: heating down or aircon up | daily | 8 wks | ~7% of a day's heating or cooling ≈ **0.3** ❓ | 56 | 17 |
| Everything off at night | daily | 4 wks | 0.5 kWh standby × GRID = **0.1** | 28 | 2 |
| Eco wash: 30° and dishwasher on eco | weekly | 8 wks | ~2 kWh × GRID = **0.2** | 8 | 2 |

### Shopping
| Name | Kind | Length | Per tick | Ticks | Full |
|---|---|---|---|---|---|
| No new clothes for 3 months | weekly | 12 wks | ~1 item/month avoided ≈ TSHIRT ÷ 4 = **1.8** (merged with "No fast-fashion month") | 12 | 21 |
| Buy second-hand | per-trip, target 6 | 12 wks | VINTED = **2.4** (every second-hand buy counts, average already allows for buys that didn't replace new) | 6 | 14 |
| Repair, don't replace | per-trip, target 3 | 12 wks | REPAIR = **24** | 3 | 72 |
| Refurbished, not new (phone) | per-trip, target 1 | 12 wks | REFURB = **77** | 1 | 77 |
| Deliver to a pick-up point | per-trip, target 6 | 8 wks | saved last-mile van stop ≈ **0.2** ❓ | 6 | 1 |

### Waste
| Name | Kind | Length | Per tick | Ticks | Full |
|---|---|---|---|---|---|
| Reusable bottle, no plastic | daily | 4 wks | BOTTLE = **0.1** | 28 | 2 |
| Keep cup, no disposable cups | daily (Mon–Fri) | 4 wks | COFFEECUP = **0.05** (shows as "under 0.1") | 20 | 1 |
| Zero food waste week | weekly | 4 wks | 1 kg × FOODWASTE = **2.5** | 4 | 10 |
| Cook, don't order takeaway | per-trip, target 8 | 4 wks | DELIVERY = **0.5** ❓ | 8 | 4 |
| Reusable bags at the supermarket | per-trip, target 8 | 4 wks | plastic carrier bag ≈ **0.03** ⚠️ (shows as <0.1) | 8 | 0.2 |

### Money
| Name | Kind | Length | Per tick | Ticks | Full |
|---|---|---|---|---|---|
| Gift an experience, not a thing | per-trip, target 2 | 12 wks | a new item not made ≈ SECONDHAND = **7.5** RE | 2 | 15 |
| Unsubscribe from shopping emails | per-trip, target 5 | 2 wks | **1** RE (avoided impulse buys) | 5 | 5 |
| Rent or share instead of buying | per-trip, target 3 | 8 wks | a new item not made ≈ **5** RE (tools, kit, party gear) | 3 | 15 |
| 24-hour rule before buying | per-trip, target 6 | 4 wks | SPEND × €15 = **4.5** RE | 6 | 27 |
| Sell or give away unused things | per-trip, target 5 | 8 wks | SECONDHAND for someone else ≈ **5** RE | 5 | 25 |

**All 5 Money presets are labelled "rough estimate" in the app** (on the preset box, the detail and each tick), not just "estimated". No good per-€ sources exist.

## 3. Comparisons (40)
Each: text · kg it equals · formula. The app shows "like N ×" when N is friendly.

**Small (one tick)**
1. Boiling a kettle: 0.015 (0.12 kWh × GRID)
2. Charging your phone for a year: 0.6 (5 kWh × GRID) ⚠️
3. One phone charge: 0.002 — too small, used only as "N phone charges"
4. An hour of streaming video: 0.055 (Carbon Trust 2021, Europe) ✅
5. Putting the lid on when boiling, for a year of cooking: ~7 (~0.02 per cook × 365) ⚠️
6. A banana: 0.1 (Berners-Lee) ⚠️
7. A plastic bottle: 0.08 (BOTTLE)
8. A latte with dairy milk: 0.55 (Berners-Lee) ⚠️
9. Driving 1 km: 0.18 (CAR)
10. A load of laundry in the tumble dryer: 0.3 (DRYER)

**Medium**
11. A beef burger (~115 g patty, 30 g protein): 7 (BEEF × 0.3, median) ✅. Up to 10+ from beef-herd beef
12. A chicken dinner: 1.3 (CHICK × 0.3)
13. A litre of dairy milk: 3.15 (COWMILK)
14. Driving Barcelona to Sitges (40 km): 7.2 (CAR × 40)
15. Driving Barcelona to Girona (100 km): 18 (CAR × 100)
16. A 10-min hot shower: 1.4 (SHOWER)
17. A new T-shirt: 7 (TSHIRT)
18. A new pair of jeans: 33 (JEANS)
19. Heating a flat for a winter day: 3.6 (20 kWh × GAS)
20. Using renewables in your flat for a day: 1.0 (8 kWh × GRID) ⚠️
21. A week of household electricity: 6.7 (56 kWh × GRID)
22. A kilo of cheese: 24 (Poore & Nemecek: 23.9) ✅
23. A bar of dark chocolate (100 g): 4.7 (Poore & Nemecek: 46.7/kg) ✅
24. A year of phone charging: 0.6 (see 2)
25. Throwing away a week's food: 7.5 (3 kg × FOODWASTE)

**Large**
26. A tree soaking up CO2 for a year: 22 (TREE)
27. A tree for a month: 1.8 (TREE ÷ 12) — also small/medium
28. A return flight Barcelona–Madrid: 150 (BCNMAD)
29. A return flight Barcelona–London (~2,300 km): 345 (SHORT × 2,300)
30. A return flight to New York: 1,850 (BCNNYC)
31. Driving Barcelona to Madrid (620 km): 112 (CAR × 620)
32. A year of beef burgers once a week: 364 (7 × 52)
33. Making a new smartphone: 65 (Apple iPhone 16 report: 61–74) ✅
34. Making a new laptop: 160 (Apple MacBook Air reports: 139–161) ✅
35. A year of Netflix, 2 h a day: 36.5 (2 × 0.05 × 365)
36. A year of dairy milk in one coffee a day: 115 (0.1 L × 365 × COWMILK)
37. A month of driving to work (20 km/day): 79 (CAR × 20 × 22)
38. Average Spaniard's emissions for a day: 12 (~4.5 t ÷ 365; World Bank/Eurostat 2023) ✅
39. A football pitch of trees for a day: 25 (~400 trees × TREE ÷ 365) ❓ quirky
40. A hot-air balloon ride: 110 (~40 kg propane × 2.9) ❓ quirky
41. Taking the stairs instead of the lift 100 times: ~1 (~0.01 per trip) ⚠️

## 4. To check before build
- Still ⚠️ (not found this session): shower and dryer kWh, compost factor, banana, latte, emails. Low impact; fine as "estimated".
- Decide every ❓ (mostly Money and Shopping).
- Comparisons 3, 24, 27 overlap: trim or keep for rotation.
- Fix the spec's Madrid example.
- 2026-12-01 review answers: plant-based shop renamed with plain card text; car-free weekend → "Weekend away by train, not car" at 200 km; fast fashion merged into "No new clothes", replaced by "Refurbished, not new"; second-hand and repair now sourced (7.5 and 24); keep cup and bags show "under 0.1" (rule: never round a saving up); emails comparison swapped for lid-on-pot; stairs added as 41. Money: "No-spend days" and "Move savings to a green bank" dropped (biggest guesses), replaced by "Gift an experience, not a thing" and "Rent or share instead of buying"; all Money still "rough estimate". Second-hand: every buy counts at Vinted's average 2.4 kg (George sees any second-hand buy as positive).
- Option A chosen (2026-11-27): "Offset my short-haul flights" replaced by "Car-free weekend"; offsetting stays in future scope. The spec's flight rule example ("offset my short-haul flights") should change to "train instead of a short-haul flight".
- 2026-12-01: George's ideas added. Merged: 4-min showers, everything off at night, eco wash, heating/aircon 1°. New: airport by public transport, cold showers, pick-up point, reusable bags (replacing public transport not the car, line-dry, borrow, compost). Tiny savings (lid on when boiling ~0.02 kg, stairs ~0.01 kg) kept as comparison ideas only. Ecosia / low-energy search: future scope (it funds trees, like an offset; a search is ~0.2 g).
- 2026-12-01: digital (emails, search, data centres) considered: no category or preset (grams per action; email figures vary 100x). Devices are the real digital cost and are covered by "Refurbished, not new" and "Repair, don't replace". "Keep your phone a year longer" rejected: a year-long commitment doesn't suit a first challenge. Streaming stays as a comparison.
- 2026-12-01: target user flies ~10x/year, so "Skip one flight this quarter" (150 kg) added; "Walk short journeys" dropped (overlapped with "Bike to padel").
- "Train instead of a flight" (115 kg per tick) is still much larger than the daily presets; growth sizing should cap one addition's size so it doesn't dwarf the forest.
- Spain's average is ~4.5 t/year (not 5–6 as the plan said): sanity check uses that.

## Sources
- [DESNZ: GHG conversion factors 2025](https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2025)
- [Energy Saving Trust: car GHG calculations (2025 factors)](https://fleetdecarbonisationtoolkit.energysavingtrust.org.uk/t/decarbonisation-strategy/emissions-calculated/car-van-ghg-kwh-calculations-2/)
- [Culture for Climate Scotland: emission factors (flights, 2025)](https://cultureforclimate.scot/?p=8938)
- [Our World in Data: GHG per 100 g protein (Poore & Nemecek)](https://ourworldindata.org/grapher/ghg-per-protein-poore)
- [OWID: less meat or sustainable meat](https://ourworldindata.org/less-meat-or-sustainable-meat)
- [VRG table of OWID protein values](https://www.vrg.org/blog/2023/09/04/carbon-footprints-vegan-proteins-vs-animal-proteins/amp/)
- [OWID: environmental impact of milks](https://ourworldindata.org/environmental-impact-milks)
- [Hubbub: plant milk stats](https://hubbub.org.uk/milk-stats)
- [Ethical Consumer: plant vs dairy](https://www.ethicalconsumer.org/food-drink/plant-vs-dairy-comparing-their-climate-impacts)
- [Electricity Maps: Spain grid review 2025](https://www.electricitymaps.com/grid-in-review-2025/spain)
- [Statista: Spain power sector carbon intensity (Ember)](https://statista.com/statistics/1290486/carbon-intensity-power-sector-spain)
- [One Tree Planted: CO2 per tree](https://onetreeplanted.org/blogs/stories/how-much-co2-does-tree-absorb)
- [Ecotree: CO2 per tree](https://ecotree.green/en/how-much-co2-does-a-tree-absorb)
- [GreenCalculus: DEFRA 2025 travel factors](https://greencalculus.com/data/business-travel-freight-logistics-emission-factors/)
- [Climatiq: DESNZ 2025 local bus](https://www.climatiq.io/data/emission-factor/290786bc-04c3-4def-ae64-42db600764eb)
- [Climatiq: DESNZ 2025 long-haul with RF](https://www.climatiq.io/data/emission-factor/1478ba94-868c-4310-b26f-ba37396516fe)
- [Climatiq: DESNZ 2025 natural gas](https://www.climatiq.io/data/emission-factor/989715b3-8736-4500-8929-bf09a1b44dfa)
- [WRAP: food waste policy response (25 Mt CO2e / 9.5 Mt)](https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/643557/food-waste-policy-challenge-response_-_FINAL.pdf)
- [Arbor: T-shirt footprint](https://www.arbor.eco/carbon-footprint/t-shirt) · [Carbonfact: T-shirt](https://www.carbonfact.com/category/tshirt)
- [Levi's: 501 lifecycle insights](https://levistrauss.com/2015/03/26/3-surprising-insights-about-those-501-jeans)
- [Poore & Nemecek per-kg data (Zenodo CSV)](https://zenodo.org/records/14916809/files/greenhouse-gas-emissions-per-kilogram-of-food-product_Legumes_Nuts_Peas.csv?download=1)
- [Carbon Trust: carbon impact of video streaming](https://www.carbontrust.com/sites/default/files/documents/resource/public/Carbon-impact-of-video-streaming.pdf)
- [Sciencing: plastic bottle footprint](https://www.sciencing.com/carbon-footprint-plastic-bottle-12307187)
- [Apple: iPhone 16 environmental report](https://apple.com/environment/pdf/products/iphone/iPhone_16_and_iPhone_16_Plus_PER_Sept2024.pdf) · [M4 MacBook Air report](https://apple.com/environment/pdf/products/notebooks/M4_MacBook_Air_PER_March2025.pdf)
- [TheGlobalEconomy: Spain CO2e per capita](https://www.theglobaleconomy.com/Spain/Carbon_dioxide_emissions_per_capita/)
- [WRAP: preloved and repair displace new sales (per-item savings)](https://www.wrap.ngo/media-centre/press-releases/fast-fashion-could-be-left-peg-preloved-and-repair-displace-new-sales)
- [Vinted: sustainability / avoided emissions per item](https://company.vinted.com/sustainability)
- [UK Repair Cafés impact on GHG emissions (study summary)](https://frc.cfsd.org.uk/wp-content/uploads/2019/11/Summary-findings-of-study-into-UK-Repair-Cafeės-impact-on-GHG-emissions_v1.5.pdf)
- [Restart Project: CO2 saved through repair](https://talk.restarters.net/t/co2-emissions-saved-through-repair-and-reuse/27319)
- [Back Market: environmental impact of refurbished tech (ADEME study)](https://www.backmarket.com/en-us/c/news/impact-of-refurbished-on-environment)
