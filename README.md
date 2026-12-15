# Who's on the Roundabout?

A classroom picker. Students ride animals on a cartoon roundabout; it spins to fairground music, stops on one student, and celebrates them with confetti and a fanfare.

Live at **https://roundabout.jameshouse.app**

## Using it

1. Open https://roundabout.jameshouse.app, or `public/index.html` straight from disk (Chrome or Edge work best; no internet needed that way).
2. Click **✏️ Names**, type one name per line, then **All aboard!**
   Add a number after a name for extra entries: `Amara 20` (or `Amara x20`) gives Amara 20 chances. A name on several lines adds up.
   Each student has one seat: the more entries, the bigger the seat, with a ×20 badge.
3. Press **SPIN!** (or the space bar). The chance of being picked matches the entries exactly.
4. Close the celebration with **Back to the roundabout**, Esc or Enter.
   **When picked** (in the Names panel) decides what happens next:
   - **Use up one entry** (default): the seat shrinks and ×20 becomes ×19; someone on ×1 leaves.
   - **Get off**: the student leaves, whatever their entries.
   - **Do nothing**: nobody changes.
5. **Everyone back on** reloads the whole list. 🔊 turns the music on or off; ⛶ goes full screen.

The list, the riders still on, and the settings are saved in the browser, so they're still there next lesson (on the same computer and browser).

## How it works

- Everything is in `public/index.html`: no build step, files or downloads. The music is an original tune played by the browser's Web Audio, so there are no sound files.
- The winner is picked first with a fair random draw over every entry (`crypto.getRandomValues`), and the roundabout animation is worked out to stop inside that seat. Seats are drawn in proportion to entries, with a minimum size so every name stays readable.
- The pick and seat logic sits between `LOGIC START` and `LOGIC END` in `public/index.html`, and is tested by `tests/logic.test.mjs`:

```
node --test tests/*.test.mjs
```

## Hosting

A Cloudflare Worker with static assets (no Worker code) serves `public/` at roundabout.jameshouse.app; settings are in `wrangler.jsonc`. With the repo connected under the Worker's Settings > Builds, every push to `main` redeploys. To deploy by hand:

```
CLOUDFLARE_API_TOKEN=... CLOUDFLARE_ACCOUNT_ID=... npx wrangler@4 deploy
```

## Privacy

Class lists stay in the browser (`localStorage`); they are never sent anywhere. Visits are counted by Cloudflare Web Analytics, which Cloudflare adds to the page for all of jameshouse.app: no cookies and no personal data, page loads only (not spins).

## Licence

MIT, see [LICENSE](LICENSE).
