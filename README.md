# Sustainability Challenges

**Live:** https://sustainability-challenges.ecosteps.workers.dev

Pick a sustainability challenge, such as "no meat on weekdays for a month" or "bike to your hobby". Tick it off each time you do it, and watch the CO2 you've saved grow into a forest.

<p>
  <img src="docs/screenshots/today.jpg" alt="Today screen: CO2 saved, forest preview and running challenges" width="280">
  <img src="docs/screenshots/forest.jpg" alt="Forest screen: plants and trees grown from finished challenges" width="280">
</p>

*Screenshots use demo data.*

## The problem

At everyday choices like milk in my coffee, eating meat or taking the car, I can't see what difference a choice makes. So I don't change it, and I feel guilty instead. When I *do* see the impact, I act. I stopped taking milk in my coffee after a sign at work showed how much CO2 it saved.

**Who it's for:** people in Spain aged 20 to 40 who want to be more sustainable but don't always act on it.

**The bet:** making the saving visible, both as a number and as an everyday comparison ("that's a return flight Barcelona–Madrid"), turns intention into a habit.

## How I built it

I'm a Product Manager. I built this the way I'd run a product, writing each decision down before writing code.

1. **Idea**: the problem, the user and the smallest useful version ([idea.md](idea.md))
2. **Grilling**: a structured challenge of every assumption, with a shared vocabulary as the output ([CONTEXT.md](CONTEXT.md))
3. **Research**: a CO2 figure for each of the 30 preset challenges, and the footprint questions ([docs/research](docs/research), [data draft](docs/data-draft.md))
4. **Spec**: screens, rules and wireframes ([docs/specs](docs/specs))
5. **Build**: in small steps with Claude Code, with tests written alongside each step
6. **Deploy**: to Cloudflare

## Key decisions

Each one has a decision record covering the options, the choice and its cost.

| # | Decision | Why it matters |
|---|---|---|
| [1](docs/adr/0001-partial-challenges-still-grow-something.md) | Partial challenges still grow something | Stopping early shouldn't feel like failing |
| [2](docs/adr/0002-plants-and-trees-only-for-first-build.md) | Plants and trees only, for the first build | Scope cut, to ship sooner |
| [3](docs/adr/0003-big-one-off-savings-vs-daily-habits.md) | Big one-off savings vs daily habits | A skipped flight dwarfs a month of oat milk, so daily habits are weighted up |
| [4](docs/adr/0004-carbon-baseline-is-optional.md) | Footprint questionnaire is optional, offered after the first tick | Value first, questions later |
| [5](docs/adr/0005-baseline-keeps-starting-point-and-now.md) | Footprint keeps a starting point and a "now" | Shows progress without double counting |
| [6](docs/adr/0006-where-youre-heading-summary.md) | "Where you're heading" projection | Links today's ticks to the yearly footprint |
| [7](docs/adr/0007-spain-first.md) | Spain first | Spanish averages and grid, rather than rough global figures |

## How it works

- **Runs entirely in the browser.** There are no accounts and no server. Your data stays on your device, and you can back it up to a file and restore it elsewhere.
- **Stack:** React, Vite, Tailwind, shadcn, deployed on Cloudflare Workers ([docs/stack.md](docs/stack.md))
- **Tests:** 83 unit tests (Vitest) on the CO2 and challenge rules, and 30 browser tests (Playwright) on the main flows

```bash
cd app && npm install && npm run dev   # run locally
npm test && npm run e2e                # unit and browser tests
```

## Status and next steps

Live, and not yet tested with users. The next step is to put it in front of 10 to 20 people, with one success metric chosen first.

Future scope: friends and shared challenges, reminders, countries beyond Spain, and an AI-personalised plan.

---

Built by George Harper, Product Manager in Barcelona, during the *Build Anything with AI* course.
