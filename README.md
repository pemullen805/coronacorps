# Toned in 12

A lightweight 12-week body-composition tracker built for phone + desktop. Focus:
getting back into a **routine** and holding **discipline** — lose fat, keep muscle,
be toned for the wedding at the 6-week mark.

Built from an InBody scan baseline (02 Aug 2026): 67.9 kg, 29.8% body fat,
26.5 kg muscle to protect, target 61.9 kg.

## What's in it

- **Home** — countdowns (wedding + 12-week finish), on-track streak / "don't break
  the chain", today's rings (protein, calories, morning movement, workout), daily
  checklist, quick food logging, and a weight trend.
- **Meals** — daily macro targets (1500 kcal · 140g protein · 125g C · 50g F), a
  repeatable high-protein day with swap options, and a Sun/Wed meal-prep plan.
- **Train** — a 4-day/week schedule mapped to Shreddy, with quick launch and log-done.
- **Move** — the 5-minute "coffee-brew" morning routine (arm swings, squats,
  push-ups, tai-chi flow, posture reset).
- **Progress** — weekly weigh-in check-ins, weight chart, history, editable settings
  (targets + dates), and data export/import.

## Tech

Static site — plain HTML/CSS/vanilla JS, no build step. All data is stored **on-device**
in `localStorage` (private, offline). Use **Progress → Export/Import** to move data
between phone and desktop. Installable to a phone home screen (PWA).

Everything ships from `/public`. Netlify publishes that folder directly.

## Run locally

```bash
cd public && python3 -m http.server 8080
# open http://localhost:8080
```
