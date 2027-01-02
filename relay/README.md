# The streamed table's relay

KNAVES AND BLADES played live: Griz and three viewers, each with a hand in their own window, one table page on the stream. This is the part that runs the game and sends each window only its own hand. The two pages are `deep16/cards-table.html` (what he shares to StreamYard) and `deep16/cards-join.html` (his own window and each viewer's; `join/` is its short address), both drawn by `deep16/cards.js` from what `deep16/cards-stream.js` is told.

| File | What |
|---|---|
| `src/room.mjs` | the room: chairs, the game by the card game's own rules, what each window is told |
| `src/worker.mjs` | Cloudflare's side: sockets, the store, the clock |
| `src/names.mjs` | the filter on names |
| `src/rules.mjs` | `deep16/cards-rules.js` carried over whole by `python dev/relay.py rules`; never edited by hand |
| `wrangler.jsonc` | what Cloudflare reads to build it |

**On this PC:** `python dev/relay.py serve` runs the same files in a hidden browser page behind a real socket, on `http://localhost:8930`. `python dev/relay.py check` plays whole games through it and checks that no window is sent another's cards. `python dev/stream-probe.py` does the same through the two pages, by their own buttons; `python dev/stream-probe.py shots <folder>` keeps pictures. To play it here by hand: `serve`, the preview server, then `deep16/cards-table.html`.

**On Cloudflare** since 2027-01-02, set up with Griz in his browser: `https://knaves-relay.grimgriz.workers.dev`, built from the `live` branch whenever `relay/` changes, so a ship carries it. How it was made: Workers & Pages, Create application, GitHub, this repository alone. The Worker's name must be `knaves-relay`, as in `wrangler.jsonc`, or the build fails. Root directory `relay`; production branch `live`; the deploy command as it comes (`npx wrangler deploy`). Afterwards, in Settings, Build: watch path `relay/*`, and Enable Preview Builds off, or every push to the repository builds it. Its address is in `deep16/cards-relay.js`.

**What their free plan allows a day:** 100,000 requests (twenty messages in count as one), 13,000 GB-seconds (about 28 hours of games on a 128 MB room), 100,000 rows written. Past any of them the table stops until 00:00 UTC.

After any change to `deep16/cards-rules.js`: `python dev/relay.py rules`. The check is RED while the two differ.
