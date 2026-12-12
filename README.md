# Reel Feud

Pop culture survey showdown, built like Reel Smart. The TV shows the board; players join on their phones with a 4-letter room code and use them as buzzers and answer pads. No accounts, no database. Everything runs from this GitHub repo.

**Play:** <https://apardali.github.io/reel-feud/>

## How a game goes
1. **TV:** open the site → pick theme, difficulty and rounds → **TV + phones**. The lobby shows a room code and QR code.
2. **Phones:** scan the QR code (or open the site → **Join a game on this phone**), enter a name, pick a team. The TV can **Shuffle teams**.
3. **Face-off:** the TV calls one player from each team; both get a big BUZZ button. First buzz answers on their phone. The top answer wins outright; otherwise the other player gets a shot, and the higher answer wins.
4. **Play or pass:** the face-off winner decides on their phone.
5. **Playing:** team members take turns answering on their phones. A miss is a strike. Three strikes (four on Easy) and the other team gets one steal answer for the whole bank.
6. Rounds 3 and later are worth double and triple points.
7. **Fast Money:** the winning team sends two players. Each answers five quick questions on their phone (20 and 25 seconds). Player 2 gets buzzed for repeating Player 1's answers. 200 points wins.

**Difficulty:** Easy = 4 strikes; Medium = 3 strikes; Hard = 3 strikes plus a 15-second clock on every answer.

**One screen** mode needs no phones: the host types guesses or taps tiles.

**Host overrides (TV):** type a guess for anyone, tap a tile or press 1–8 to reveal, X for a strike, Undo strike, and face-off winner buttons. Use these when a spoken answer should count but the typed one didn't match.

## How it works
- **Hosting:** GitHub Pages serves this repo (Settings → Pages → Deploy from branch → `main` / root).
- **TV ↔ phones:** peer-to-peer (WebRTC via [PeerJS](https://peerjs.com)), same as Reel Smart. PeerJS's free public service only introduces each phone to the TV; after that they talk directly.
- **Nothing is saved:** scores live only in the TV's memory.
- **Answer matching:** guesses match the answer, any alias, or a close spelling (`Greys` → Grey's Anatomy).

## Adding questions
Everything is in `js/questions.js`:
- `ROUNDS`: themes → list of `[question, answers]`.
- `FAST`: the Fast Money pool (five are drawn each game).

Answers are written `Answer|points|alias1,alias2;Next answer|points;…`. Keep 5–8 answers per question, highest first, and add aliases for the ways people will actually say it. Survey points are simulated, written for this game.

## Limits to know
- Some strict networks (hotels, offices, some carriers) block direct connections; if a phone can't join, switch it between Wi-Fi and mobile data.
- The free PeerJS service has no uptime guarantee. For a commercial launch, run your own PeerJS server (and a TURN relay) and use `?peerhost=your.server&peerport=443`.

## Local testing
Serve the folder (`npx serve .`), run a local PeerJS server (`npx peerjs --port 9000`) and add `?peerhost=127.0.0.1&peerport=9000&peersecure=0` to the URL.
