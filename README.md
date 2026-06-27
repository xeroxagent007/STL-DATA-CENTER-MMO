# S.T.L MMO — Sol · Terra · Luna

A black-and-white luxury operations sim themed on **Sol · Terra · Luna**, the frontier AI
model family. Run the datacenters that serve it: sell compute for money, keep the public's
**Trust** by going green, climb the live **S.T.L Network** leaderboard against rival
operators — or get shut down by regulators.

Plays entirely in the browser (single `app.html`, no backend), so a Vercel deploy serves
unlimited concurrent players — each runs their own session against a simulated operator network.

## Run it
Open **`app.html`** (or `index.html`) in any modern browser. No server, no build step.

```
double-click app.html
```

## Deploy to Vercel
The folder is a static site, ready as-is:
1. `npm i -g vercel` (once), then from this folder run `vercel` (or drag the folder into the
   Vercel dashboard / connect the Git repo).
2. `index.html` redirects to `app.html`; `vercel.json` sets clean URLs + asset caching.
3. No env vars or backend needed — all art is pre-generated into `assets/ui/`.

## In-game help
- **📘 How to Play** button (menu) and **?** button (top bar) open the full Guide.
- **🌐 S.T.L Network** button opens the hub: Leaderboard (rivals + you), Atlas (all scenes &
  endings), Council (your advisors), Guide.

## The three loops
1. **Operations** (left panel) — lease racks, upgrade chips, add cooling/power, hire staff &
   security, patch maintenance. Watch heat, reliability, battery, morale.
2. **Market** (right tab) — set price, sign contracts, manage demand/competition/energy price.
3. **Legitimacy** (Sustain tab) — fund environmental NGOs, raise env score + trust + notability.
   Neglect it and scrutiny rises, regulators audit, shutdown risk climbs.

## Controls
- **Space** = pause/resume · **1** = normal speed · **2/3** = fast
- Top-right: pause, speed, save (⤓), quit (⏏)
- Events pause the game and demand a decision (2–4 choices each).

## Win paths (Risk tab shows progress)
- Reach **Global Frontier** notability (80)
- **Sustained profitability** (60 days positive)
- **Trusted + green at scale** (trust 75 + env 70 + compute 260) → *Stewardship Legend* ending
- Secure a **Landmark global contract** without triggering shutdown

## Lose conditions
- Shutdown risk → 100% (regulator seizure)
- Cash collapses below payroll/energy

## Visuals & audio
**23 cinematic grayscale images** in `assets/ui/`, all generated via **fal.ai FLUX**
(HF FLUX fallback). Generator scripts live in `tools/`:
- `tools/gen-art.js` — menu hero, base datacenter hall, sustainability scene
- `tools/gen-characters.js` — 6 advisor portraits (shown in event modals)
- `tools/gen-visuals.js` — founder portrait, 3 state-driven hall variants, 4 ending illustrations
- `tools/gen-rivals.js` — 6 rival datacenter "centers" for the leaderboard

Set keys as env vars, then re-run any to regenerate:
```
FAL_KEY=your_fal_key HF_TOKENS=hf_a,hf_b node tools/gen-art.js
```
The game degrades gracefully (procedural canvas scene + monogram avatars) if images are missing.

Highlights:
- **Day-zero briefing** with your founder portrait and Operations Chief.
- **State-driven scene** — the datacenter background crossfades between *base → mega-hall
  (16+ racks) → green-hall (high env+trust) → overheating-hall (heat > 80)*.
- **Advisor characters** brief you on every incident; **4 unique ending illustrations**.
- **Procedural ambient audio** — low datacenter drone + filtered hum, restrained UI blips,
  alarm tones on failure. Toggle with the ♪ button.

## Code structure
Single-file for now, but sectioned for later extraction into the structure in the brief:
`state.js · simulation.js · balance.js · events.js · saves.js · hud/panels/modal · datacenterView.js · main.js`.
Each section is marked with a `src/...` comment banner inside `app.html`.
