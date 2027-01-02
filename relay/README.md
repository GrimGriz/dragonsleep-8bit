# The streamed table's relay

KNAVES AND BLADES played live: Griz and three viewers, each with a hand in their own window, one table page on the stream. This is the part that runs the game and sends each window only its own hand. The two pages (the table, the joining) are not built yet.

| File | What |
|---|---|
| `src/room.mjs` | the room: chairs, the game by the card game's own rules, what each window is told |
| `src/worker.mjs` | Cloudflare's side: sockets, the store, the clock |
| `src/names.mjs` | the filter on names |
| `src/rules.mjs` | `deep16/cards-rules.js` carried over whole by `python dev/relay.py rules`; never edited by hand |
| `wrangler.jsonc` | what Cloudflare reads to build it |

**On this PC:** `python dev/relay.py serve` runs the same files in a hidden browser page behind a real socket, on `http://localhost:8930`. `python dev/relay.py check` plays whole games through it and checks that no window is sent another's cards.

**On Cloudflare, by Griz, once the pages are built:** in the dashboard, Workers & Pages, create a Worker from the GitHub repository, with `relay` as its root directory. Not done yet, and nothing here has run on Cloudflare.

After any change to `deep16/cards-rules.js`: `python dev/relay.py rules`. The check is RED while the two differ.
