# House Party

Run `npm ci`, `npm run build:site`, then `node tests/party.cjs`. The existing Pages workflow publishes the generated `_site/party/` directory. The app has no server, API keys, or third-party runtime dependencies fetched from the network.

## Pairing at home

1. Open /party/ on every phone on the same private Wi-Fi. Avoid guest networks with device isolation. Keep the host page open, foregrounded and unlocked.
2. Host a room. Share the six-digit code verbally. Tap Add player once per guest.
3. The guest enters a nickname and code and scans the host QR inside the app. The host then scans the reply QR. If camera access fails, use the two copy/paste options in the same order. Treat these connection details as private.
4. Once everyone has joined, the host opens a game. Return to lobby retains everyone. Reloading loses state. If a phone disconnects permanently, recreate the room.

## Design and trust

Node and esbuild bundle TypeScript and QR support at build time. GitHub Pages serves public assets. There is no public room directory. WebRTC data channels use manually exchanged descriptions with local candidates only, without STUN, TURN or a signaling service. The code is checked on the paired channel and cannot find a host by itself. Browser compatibility and LAN policy affect pairing.

The host browser stores all game state in memory and sends individual views to guests. Trust the host, who can inspect game secrets. Never put private inputs in the static data file. Names, hands and scores are not written to GitHub. Local song files stay on the host phone. Camera frames are decoded on the device.

## House rules

- The host doubles as the Mafia narrator. Each living mafia member chooses one victim and each healer protects one person. Duplicate picks count once. A skipped night action has no effect. Discussion expiry skips the vote. Mafia win at parity.
- Charades rotates acting teams. First correct guessing team gets one point. Matching ignores case, spacing and punctuation.
- Bluff uses a declared rank per pile. Challenge the latest play before the next play. The winner of a challenge leads. A last card can still be challenged until everyone passes.
- Trivia accepts the first submission per team. Select teams before the host configures the round. A correct answer earns one point. Adaptive mode uses three rounds. Local audio is optional, for tracks you have permission to use.
- Who Am I uses the honor system. Point the screen away before revealing. Table games are read-aloud rules.

The starter packs in data.ts are public. Movie eras are manually grouped and no IMDb ratings are asserted. No audio is distributed.
