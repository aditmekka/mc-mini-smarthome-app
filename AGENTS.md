# AGENTS.md

Routing file for this folder. It tells an agent which skills to load and in what order.

## What this folder is

- `originals/sb3/` holds the PictoBlox block projects. `originals/sketches/` holds the Arduino C++ sketches PictoBlox generated from them. Nothing in `originals/` is edited, with one exception: demo 12's sketch was trimmed to rain-only by hand, and the generated original sits beside it as `12_clothesline_rain_sensor.ino.orig`.
- See `README.md` for the project map, pin reference, and known quirks.
- A browser flasher for the demos lives at the root: `index.html`, `app.js`, `flasher.js`.
  See `FLASHER.md` for how to run it, what it builds, and what is still untested.
- The stack is plain HTML, CSS and JavaScript with Web Serial. No framework, no build step.

## For any UI work

1. Read `DESIGN.md` for direction: identity, palette, typography, dials.
2. Read `design-system/MASTER.md` for the library-sourced tokens. A page file in
   `design-system/pages/<page>.md` overrides `MASTER.md` for that page.
3. Load the `antislop` skill and apply it as a filter during building.
   Load `antislop-layoutmobile` and `antislop-human` for every screen.
   Load `antislop-copywriting` for any text, and `antislop-code` for code comments.
4. Load `ui-ux-pro-max` for component-level questions, stack rules, and extra
   style, palette, font, icon, guide choices.
5. Run the antislop Delivery Gate before handing anything over.

## Current status

`DESIGN.md` and `design-system/MASTER.md` are filled and in use. Do not replace their
values without asking: the palette, the typeface and the dials were decided with the owner.

Known gaps that the UI must keep reporting honestly (see `FLASHER.md`):

- All 15 demos build, so nothing is greyed out. Keep the unavailable state in place for future demos.
- Demos 08 and 11 have sketches that do not match their titles.

## Changing the design system

If the direction genuinely needs to change, regenerate into a scratch folder first:

```bash
python C:\Users\aditr\.dsh\profiles\web\node_modules\@chonwai\dsh-uupm\skills\ui-ux-pro-max\scripts\search.py "<product> <industry> <keywords>" --design-system -p "<Project Name>" --persist --output-dir "<scratch>"
```

`--output-dir` writes `design-system/<slug>/MASTER.md`, so flatten the file after generating.
Then map its sliders to the antislop dials and write the `Dial:` line into `DESIGN.md`.
