# Finding Us

A one-player memory game. You pick which family member you are, then clear the board in as few moves and as little time as you can.

The title stays **Finding Us**. Spanish is the default, and the cover also offers English. There is no account and no server: a game is just this site, opened from a phone. It can be added to the iPhone home screen.

## Play

1. The cover says feliz Navidad. Pick **Español** or **English**, then **Empezar a jugar** / **Start playing**. That opens the family grid. The last person is remembered and highlighted, and you can pick someone else before you play. A small ES/EN switch stays in the header.
2. Pick a board:
   - **Rápido** — 8 pairs, chosen at random from the family, on a 4×4 board.
   - **Todos** — every person in the family, two cards each, on a 7-column board you can scroll.
3. Flip two cards. A match stays up. Otherwise they turn back over. Each pair you try counts as one move, and the clock runs until the board is clear.
4. The win screen shows your moves, your time, and your personal best for that person and that board size. **Jugar otra vez** deals a new board. **Cambiar jugador** goes back to the family grid.

On a phone held sideways, the game asks you to turn it back to portrait. On a computer, the same phone-sized board sits in the middle of the window.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). `npm test` checks the deal and the turn rules. `npm run build` is what Vercel runs.

## Deploy on Vercel

This is a Next.js App Router project. Import the GitHub repo in Vercel and leave the framework preset on Next.js. No environment variables are required — the deploy builds and plays with nothing else configured.

Production build, locally:

```bash
npm run build
npm start
```

## Environment variables

None. Online play means the game is hosted at a URL. Pass-and-play on one device does not call a backend.

## Add or replace a family member

The roster lives in one file, [`src/data/characters.ts`](src/data/characters.ts). Each entry is:

| Field | What it is |
| --- | --- |
| `id` | Filename slug, lowercase, no spaces. |
| `name` | Shown on the card, in both orientations. |
| `image` | Public path, for example `/characters/victoria.png`. |
| `color`, `ink`, `mark` | Fallback badge if the image file is missing. `mark` must stay unique. |

Placeholder art is already in [`public/characters/`](public/characters/). People with a real portrait have `portrait: true` and a 512px `.webp`. To drop in the next photo or funny avatar:

1. Export a **square** image, at least 512×512.
2. Save it as `public/characters/<id>.png` (overwrite the placeholder), **or** as `public/characters/<id>.webp`.
3. If you change the extension, update that person's `image` path in `src/data/characters.ts`. Replacing the `.png` with another `.png` of the same name needs no code change.
4. To rename someone, change `name`. To add someone, append an entry and add the image. Set `portrait: true` once a real picture is in place. **Rápido** deals 8 random people. **Todos** deals everyone.

Regenerate the placeholder badges (optional, needs [Pillow](https://python-pillow.org)):

```bash
python3 scripts/make-avatars.py
```

## Roster

Victoria, Tulia, Ale, Peggy, Julio, Danna, Lauren, Sam, Mickey, Cookie, Bella, Violet, Delilah, Santiago, Claudia, Pedro, Stephany, Mateo, Julio Mario, Rudy, Camila, Piedad, Germán, Thalia, David, Madeleine, Coco, Max.
