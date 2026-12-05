# Finding Us

A two-player memory game for one phone lying flat on the table. One person sits at each end. The top player's name, score, and “Tu turno” are rotated so both people read their own side right side up.

The interface is in Spanish. The title stays **Finding Us**. There is no account and no server: a game is just this site, opened from a phone.

## Play

1. Each person picks who they are from the family. The top end of the phone is rotated, and the two players have to choose different people. Pink is the bottom end and cyan is the top end. The browser remembers the last picks, so the next game is one tap on **Jugar** (and **Otra vez** during a match).
2. Pick a board:
   - **Rápido** — 8 pairs, chosen at random from the family, on a 4×4 board.
   - **Todos** — up to 18 pairs on one phone screen. Real portraits are dealt first; the rest of the family is filled in at random.
3. Lay the phone down. On your turn, flip two cards. A match scores a point and you go again. Otherwise the cards turn back over and the turn passes.
4. The person with more pairs wins. The screen says who won, with their picture. **Otra vez** deals a new random board for the same two people.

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
4. To rename someone, change `name`. To add someone, append an entry and add the image. Set `portrait: true` once a real picture is in place so **Todos** prefers them. **Rápido** still deals 8 random people. **Todos** deals at most 18 pairs.

Regenerate the placeholder badges (optional, needs [Pillow](https://python-pillow.org)):

```bash
python3 scripts/make-avatars.py
```

## Roster

Victoria, Tulia, Ale, Peggy, Julio, Danna, Lauren, Sam, Mickey, Cookie, Bella, Violet, Delilah, Santiago, Claudia, Pedro, Stephany, Mateo, Julio Mario, Rudy, Camila, Piedad, Germán, Thalia, David, Madeleine.
