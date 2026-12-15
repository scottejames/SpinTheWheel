# Who's on the Roundabout?

A classroom picker. Students ride animals on a cartoon roundabout; it spins to fairground music, stops on one student, and celebrates them with confetti and a fanfare.

## Using it

1. Open `index.html` in a browser (Chrome or Edge work best). No internet needed.
2. Click **✏️ Names**, type one name per line, then **All aboard!**
   Put a name in more than once to give that student extra seats, and extra chances.
3. Press **SPIN!** (or the space bar).
4. Close the celebration with **Back to the roundabout**, Esc or Enter.
   With **Winner gets off after their turn** ticked (the default), only the seat that won comes off; any other seats with the same name stay on.
5. **Everyone back on** reloads the whole list. 🔊 turns the music on or off; ⛶ goes full screen.

The list, the riders still on, and the settings are saved in the browser, so they're still there next lesson (on the same computer and browser).

## How it works

- Everything is in `index.html`: no build step, files or downloads. The music is an original tune played by the browser's Web Audio, so there are no sound files.
- The winner is picked first with a fair random draw (`crypto.getRandomValues`), and the roundabout animation is worked out to stop on that seat.
- The pick and seat logic sits between `LOGIC START` and `LOGIC END` in `index.html`, and is tested by `tests/logic.test.mjs`:

```
node --test tests/*.test.mjs
```

## Licence

MIT, see [LICENSE](LICENSE).
