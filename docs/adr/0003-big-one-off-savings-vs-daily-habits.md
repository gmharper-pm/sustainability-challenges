# 3. Big one-off savings vs daily habits

Date: 2026-11-27, decided 2026-12-01. Status: accepted.

## The question
"Train instead of a short-haul flight" saves ~115 kg in one tick; a month of oat milk in coffee saves ~6 kg. Should the forest cap how big one challenge's addition can grow?

## Who we're building for (decided 2026-12-01; amended 2026-12-03)
**Amended 2026-12-03:** the audience is people in Spain aged 20–40, not people like George; how often they fly varies (ADR 0007). The decision below still holds.

City professionals aged 25–40, like George in Barcelona. They care about the climate, are busy, already do a few green things and feel guilty about the rest. They mostly walk, bike or take the metro, use a car sometimes, and fly about 10 times a year. The app is about **daily habits first**; big one-offs like flights are a bonus that shows scale.

## Decision
**True number, capped tree.** The real kg saved shows everywhere (tick, challenge total, overall total, details). In the forest, an addition tops out at the largest tree size, so a flight challenge grows a full tree, not a giant one, and daily habits still look meaningful beside it.

## Why
Daily habits are the core, so they must not look like nothing. Showing the true number still teaches how big a flight is.

## Cost
The forest understates big one-offs; the number has to carry that lesson.

## Rejected
- No cap: one flight dwarfs months of daily habits.
- A special addition for big savings: more artwork and rules for the first build (see ADR 0002).
