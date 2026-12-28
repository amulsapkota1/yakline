# Yakline • Egg Trail

Open **Yakline-Egg-Trail.rbxlx** in Roblox Studio. Press **Play** (F5) to start a client. The StudioPreview folder is a static view for editing. The server removes it during play and each client builds its own route. Use Play instead of Run because the camera, caravan, map and controls live in a LocalScript.

## First journey

1. Hatch the free red panda. Choose a saddle and press Begin Ride.
2. Move one lane with A/D, left/right arrows or the two touch buttons. Use P to pause or resume. Select gold bells to repair gaps. A gap with no bells ends the attempt. Trail coins and eggs survive retries.
3. Look for purple eggs at rows 8, 24 and 40 on each leg. One egg and 15 coins unlock the snow cub. One egg and 35 coins unlock the cloud yak. At camp, click the active pet to cycle unlocked companions. Any pet doubles trail coins. After all three unlock, each new egg pickup pays five coins. There are no paid rolls or Robux purchases.
4. At Dhunche, choose salt for 36 coins or silk for 52 minus nine per return repair, floored at zero. Spare bells on both legs each add one coin. The return mirrors the lanes and increases the pace. Rest with R or the shrine button during rows 8–12 for a slower crossing.
5. Complete the return to bank the sale and start another trip. Coins, pets and the leaderboard last for the current server session. Leaving resets progress.

## Development

The three-yak caravan uses a scripted camera and custom models. Players race on independent courses with a shared server leaderboard. There is no walking avatar, external asset dependency or requirement to enable API services.

Use the included Rojo project with the src folder for live edits, or run python3 build.py from this directory with a system Lua 5.4 shared library installed. The builder runs tests, exports the preview from the client geometry and writes the place. Editing preview parts alone does not change runtime scenery.

Tests cover the rules and simulate client callbacks with Lua doubles. They do not validate Studio rendering, actual replication, gamepad navigation or device performance. Before publishing, test Play on desktop, the mobile emulator and a two-client local server. Check that one player's hatch, pause and lane changes leave the other player's run untouched.
