# Power Law

A weekly venture capital trivia game. Seven prompts, 30 seconds each, typed answers.
You're a founder: every prompt is a funding round, and the rarer your *correct* answer, the bigger the step-up in valuation.
Start at $10M and climb the ladder: Pony ($25M) → Centaur ($100M) → Pegasus ($300M) → **Unicorn ($1B)** → **Decacorn ($10B)**.

## Run it locally

Double-click `index.html`, or serve the folder:

```
python -m http.server 8140
```

then open http://localhost:8140. Add `?reset` to the URL to wipe your progress (demo mode only).

## Files

| File | What it is | Who edits it |
|---|---|---|
| `edition.js` | This week's prompts, accepted answers, near-misses, rulings | Editors, weekly |
| `game.js` | Matching, timer, scoring, screens, the creature ladder (`MILESTONES`) | Rarely |
| `sprites.js` | Pixel-art creatures, drawn as SVG | Rarely |
| `assets/` | Newcomer wordmark and {n} icon (also the favicon) | Swap for higher-res versions when available |
| `styles.css` | The look | Rarely |
| `index.html` | Page shell | Rarely |

## Writing a new edition

Copy a question block in `edition.js` and change it. Each accepted answer gets a popularity tier `w` from 5 (everyone says it) to 1 (deep cut).
Matching forgives case, punctuation, typos, "Capital"/"Ventures"/"Labs"-type suffixes and, for people, surnames on their own.
`nearMisses` catch plausible wrong answers with a one-line put-down ("Kleiner Perkins, not Sequoia.").

## How scoring works

- Pick rate for an answer = its tier weight ÷ the sum of all weights for that question.
- Rarity = (0.25 ÷ pick rate)^0.55, clamped to 1–20.
- Step-up = 1.35 + 0.7 × ln(rarity), rounded to one decimal: about 1.4x for the obvious answer and up to 3.4x for a deep cut. A wrong answer, pass or timeout is a flat round (1x).
- Valuation = $10M × every step-up multiplied together. The bar is on a log scale, so each step-up moves you a steady distance.
- Rough outcomes: obvious answers every round ≈ $130M (Centaur); solid mid-tier answers ≈ $1–2B (Unicorn); deep cuts nearly every round ≈ $10–20B (Decacorn).

## Before launch

1. **Fact-check every answer list.** The demo lists are a first pass. Some were checked against sources and some came from memory.
2. **Real pick rates.** Right now rarity comes from editors' guesses. For launch, log each answer to a small backend (Supabase, Firebase, or a Cloudflare Worker with KV) and compute pick rates from real players. Keep the guesses as a fallback until about 100 people have played.
3. **Flags.** The "Flag it" button only saves to the player's browser. Point it at a Google Form, a Sheet or the same backend so editors can rule on disputed answers.
4. **Hosting.** It's a static site, so GitHub Pages works out of the box. Push the folder to a repo, then turn on Settings → Pages → Deploy from branch. Set `shareUrl` in `edition.js` to the final link (or a newcomer.co redirect).
5. Set `demoMode: false` in `edition.js` to hide the demo notice and the reset button.
