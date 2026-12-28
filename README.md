# Yakline • Himalaya Caravan

Ride with Nima from Kathmandu to Dhunche, trade rice and copperware, then bring salt or silk home. The route, settlements and prices are fictional. The return trip reuses the valley with changed light, mirrored hazards and a faster pace.

## Run

Use Node 22 or newer. From the repository root run `npm ci`, `npm test` and `npm run build`. Open `dist/index.html` with WebGL 2 enabled. The single HTML file includes all assets and notices. For a stable browser storage origin, run `python3 -m http.server 8000 --directory dist` and visit http://localhost:8000.

## Play

Move one lane with A/D, arrow keys or a tap on either half of the scene. P or Escape pauses. Ride over bells to collect them. Gaps automatically spend one bell. Hitting a gap empty ends the attempt. Finish all 48 rows on each leg.

At Dhunche, salt pays 36 coins. Silk pays 52 minus 9 per return repair, down to zero. Each unspent bell from either leg adds a coin. Two repairs make salt the better deal. A perfect silk trip earns 76.

The browser saves the market, chosen load and settled purse under `yakline.ledger.v1`. Reloading during a ride restarts that leg. Failed returns keep their cargo. With storage disabled, progress lasts until reload.

## Development

- `src/rules.js` advances the simulation independently of rendering. Both the road and the simulation consume the same course.
- `src/trail.js` builds terrain by road row. `src/bridge.js` batches terrain, the bridge and pickups.
- `src/trade.js` validates saves and handles barter and settlement. `src/main.js` connects UI, storage and the scene.
- `npm test` runs deterministic simulations and ledger checks. For rendered tests install Python Playwright and its Chromium browser, then run `python tests/browser.py smoke` and `python tests/trip.py` after building. Set CHROMIUM to an existing executable if needed. Set SOFTWARE=1 for SwiftShader. The round-trip test uses synthetic frame times and does not measure performance.

See [credits](CREDITS.md) for asset provenance and license notices.

## v0.4 · The shrine crossing

Two pack yaks follow the leader at 3.2 and 6.4 world units behind. Each has its own animation mixer. Their position follows a short history of the leader's path, so the rear animals enter a turn later. Only the lead yak collects bells or spends them on repairs. Repairs stay in place until the leg ends.

On the return leg, tap **Rest at shrine** or press **R** during rows 8–12. Resume when ready. The fog lifts and the caravan moves 20% slower from the start of row 13 until reaching row 29. Ride past the shrine to keep the faster pace. This choice resets on retry and never changes your cargo or bell balance.

The game's version is 0.4.0. The earlier package metadata used the default 1.0.0. Existing ledger saves are compatible.
