# 6. Show "where you're heading" from running challenges

Date: 2026-12-02. Status: accepted. Amends ADR 0005.

## The question
ClimateHero shows current / promised reduction / remaining. Should the Footprint tab show something similar, built from your running challenges?

## Decision
**Yes.** "Starting point 7.2 t · your challenges, kept up for a year: −0.9 t · would leave 6.3 t", labelled "if you keep it up".

George: "I think A is more motivating and fits with the idea of wanting people to come back and do more challenges to drive more impact. So we'll try and make the logic work."

## Why
One number for where you're heading is motivating at a glance, and it rewards starting more challenges. Unlike ClimateHero's promises, it's built from challenges you're actually doing.

## Cost
- It bends ADR 0005's "never add kg saved and footprint together". It's allowed only as a clearly labelled projection. "Saved so far" and the forest stay real ticks only.
- After a redo, a habit could count twice (in "now" and from a challenge still running). Needs a rule (see the spec).
- One more number to explain and test.

## Rejected
- No summary: cleaner, but no single "where I'm heading" number.
