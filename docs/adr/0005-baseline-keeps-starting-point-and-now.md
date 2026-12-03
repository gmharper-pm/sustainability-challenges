# 5. The baseline keeps a starting point and a "now"

Date: 2026-12-02. Status: accepted.

## The question
The carbon baseline (ADR 0004) can be redone any time. Does a redo replace the old answers, or sit beside them?

## Decision
**Starting point vs now.** Your first answers stay as your starting point. Each redo updates a "now" figure. Per area: "Food: 1.9 t a year when you started → 1.4 t now".

## Why
It shows lasting habit change, not just challenge ticks. That's the strongest proof the app works.

## Cost
- Two figures to store, explain and test. The saved data format changes (a migration for existing users).
- It can look like double counting: a veggie challenge's kg saved also shows up as a lower food footprint. The wording has to keep "kg saved by challenges" and "your footprint" clearly apart, and never add them up.
- Past "−X% of your food footprint" figures are measured against the starting point, so they stay put after a redo.

## Rejected
- Replace on redo: one figure and simpler, but you can't see change since you joined, and past percentages shift.
