# Demo flasher

A local page that lists the 15 PictoBlox demos, shows each one running on a mock of the bench hardware, lists the pins it uses, and writes the selected demo to the Arduino Uno over USB.

Each demo preview is built from its own parts: LEDs in red, green and amber, a brass buzzer that vibrates and shows sound waves, a servo horn that sweeps on its spline, rain that falls on the sensor, a finger that presses the touch pad, an obstacle that slides into the IR beam, a car that drives toward the ultrasonic sensor, and a 1602 LCD drawn as a real 16 by 2 dot matrix from HD44780 glyphs. The timings come from the delays in the generated sketches. **Play again** restarts a preview, and with reduced motion turned on the preview holds one representative frame instead of looping.

## Run it

```
npm run serve
```

Open http://localhost:5173 in Chrome or Edge. Firefox and Safari have no Web Serial, and the page says so instead of failing quietly.

The demo list scrolls on its own, so picking a demo never moves the page or the demo panel. The page itself does not scroll at all on a laptop screen.

The page has to come from `localhost` rather than the file system, because Web Serial only works in a secure context.

## Flash a demo

1. Plug the Uno in with a USB cable that carries data.
2. Press **Connect board** and pick the port.
3. Pick a demo on the left.
4. Press **Flash to board**.

Close PictoBlox and any serial monitor first. Only one program can hold the port.

## Languages

The interface has two languages: English, which is native and the default, and Indonesian, chosen with the EN / ID switch in the top bar. The choice is remembered in `localStorage`, and the page `lang` attribute follows it. All strings live in `i18n.js`: interface chrome, the 15 demo titles and descriptions, the notes, the connection-table part names, and the flasher's own error messages.

Hardware text is the exception: pin names and the Indonesian strings printed on the LCD stay exactly as the hardware has them in both languages.

## How the firmware is built

The browser cannot send a `.sb3` to the board. The `.ino` file that PictoBlox generated is the real Arduino code, so it is compiled to a `.hex` once, and that hex is written over Web Serial with the STK500 protocol. The originals sit in `originals/sketches/`, the PictoBlox projects in `originals/sb3/`.

```
npm run firmware
```

That runs [`scripts/build-firmware.ps1`](scripts/build-firmware.ps1), which compiles each sketch with `arduino-cli` for `arduino:avr:uno` and writes `firmware/<slug>.hex`. The toolchain lives in `tools/` and is not committed.

The build copies each sketch into `build/firmware-src/` and makes two changes there. **The build never modifies the original `.ino` files.** The only hand edit in `originals/` is demo 12, described below.

| Change | Why |
|---|---|
| Demos 06 and 10 get the DHT11 on `A3` instead of pin 17 | Pin 17 does not exist on an Uno. The bench wiring puts the sensor on A3. |
| `lcd16x2.begin()` becomes `lcd16x2.begin(16, 2)` | The LiquidCrystal_I2C version here requires the size. |

## What is wrong in the source material

All 15 demos now compile. These come from the files as they arrived, not from the build:

1. **Demo 08's sketch is not a servo sweep.** `08_servo_sweep_0_90.ino` is byte for byte the distance code from demo 07. The page warns about this before you flash.
2. **Demo 11's sketch is not the clothesline display test.** `11_clothesline_lcd_mendung_test.ino` reads the DHT11 and drives three LEDs, the same as demo 10. The two hex files are identical in size for that reason.
3. **Demo 04 inverts its logic.** The LED lights when the rain sensor reads LOW.
4. **Demo 10 leaves a gap.** Below 29 °C is DINGIN, exactly 29 is NORMAL, above 30 is PANAS. A reading of 30, or 29.4, lights nothing and keeps the last zone on screen.
5. **Demo 12 was edited by hand.** The generated sketch read the light sensor on D12 as well, which made it a duplicate of demo 13. It now reads the rain sensor only, so the name matches. The generated original is kept as `12_clothesline_rain_sensor.ino.orig`; the `.sb3` is untouched.

## Hosting it on GitHub Pages

Live at https://aditmekka.github.io/mc-mini-smarthome-app/, deployed from `main` by the workflow in `.github/workflows/pages.yml`.

The site is static: HTML, CSS and JavaScript with no build step, no server code, and only relative paths. It runs from any HTTPS host, including a GitHub Pages project site at `/repo-name/`, which was tested.

Web Serial needs a secure context, and Pages serves HTTPS, so the browser accepts it there. Two things stay true wherever it is hosted:

- Only Chrome and Edge have Web Serial. Firefox and Safari show a clear message instead of failing.
- Flash only reaches a board plugged into the machine running the browser. Publishing the page does not make flashing remote.

Deploy with the workflow in `.github/workflows/pages.yml`, which runs `npm run site` and publishes `_site`:

```
node scripts/build-site.mjs
```

That copies just the 12 runtime files plus `assets/` and `firmware/`, about 0.34 MB. Do not publish the repository root from a branch: `tools/` is 439 MB of Arduino toolchain and GitHub rejects files over 100 MB. In the repository settings set Pages to **GitHub Actions**. Pages on a private repository needs a paid plan; a public repository is free.

## What has been tested, and what has not

Verified on this machine:

- All 14 sketches compile for `arduino:avr:uno`, and the hex files parse.
- The page loads with no console errors, in a real browser.
- The list, the selection, the deep links (`/#15`), the disabled states and the missing-firmware warnings work.
- Every preview draws its parts and runs its frame loop, the LCD path carries real glyph dots, and reduced motion holds a single static frame.
- No horizontal overflow at a 390 px phone viewport.
- The fonts load from `assets/fonts`, so the page does not need the network.
- **A real flash**, on a genuine Uno (VID 2341, PID 0043) on COM44, over Web Serial. Demos 07, 06 and 01 were written end to end in about 1.5 s each, and demo 07's sketch was then read back from the serial port at 9600, so the board was demonstrably running the new program. Two demos were flashed in one session without unplugging.

That first flash found two faults in the flasher, both now fixed:

| Fault | Fix |
|---|---|
| The signature was read as INSYNC, OK, three bytes. Optiboot answers INSYNC, three bytes, OK, so every flash failed the signature check and fell through to the 57600 retry. | Read the four bytes after INSYNC and take the signature from whichever side the OK is on. |
| A reply that arrived after its 150 ms timeout stayed in the stream, so the next command read it and every later answer was shifted by a byte. | Resynchronise on the INSYNC marker before reading a reply, and try 57600 only when nothing answered at all, so a bad answer is reported instead of hidden. |

Still not verified:

- One board only: a genuine Uno R3 running Optiboot. The 57600 path for an older bootloader is in the code but has never had a board on it.
- Demos 06 and 10 stay silent on the serial port without a DHT11 wired, so their flash is confirmed by the progress bar, not by the board's own output.

Keep this tab in front while flashing. Chrome slows a background tab's timers to about one second, which is longer than the bootloader waits before it gives up, and the flash then fails with "The board did not answer".

## Checking a flash without clicking

`scripts/flash-check.mjs` drives the page over the DevTools protocol, so the board can be re-tested in one command. Start Chrome or Edge with `--remote-debugging-port=9333`, press **Connect board** once to grant the port, then:

```
node scripts/flash-check.mjs 07
```

It flashes that demo, prints the page's own log, and exits non-zero when the page reports a failure. The serial picker is browser chrome and cannot be driven from a script, so the script hands the app a port that was granted earlier; everything after that is the app's own code.

## Files

| File | Role |
|---|---|
| `index.html`, `styles.css` | The page |
| `app.js` | List, selection, connection table, flash flow |
| `demos.js` | The catalogue: titles, pin numbers, LCD text, known mismatches |
| `previews.js` | What each demo looks like on the bench: parts and frame timings |
| `mock.js` | Draws the parts and runs the frame loop |
| `lcd.js` | HD44780 glyphs and the 5x8 dot matrix renderer |
| `flasher.js` | Intel HEX parsing and the STK500 serial protocol |
| `firmware/` | The built hex files |
| `originals/` | The PictoBlox projects (`sb3/`) and the generated Arduino sketches (`sketches/`). Nothing here is edited. |
| `scripts/serve.mjs` | Local server, because Web Serial needs a secure context |
| `scripts/build-site.mjs` | Assembles `_site` for hosting, runtime files only |
| `scripts/build-firmware.ps1` | Compiles the sketches |
| `scripts/fetch-fonts.mjs` | Downloads Nunito and IBM Plex Mono once, for offline use |
| `scripts/smoke.mjs` | Drives the page over the DevTools protocol and checks it |
| `scripts/overflow.mjs` | Measures the page at a phone viewport and reports horizontal overflow |
| `scripts/scroll-check.mjs` | Checks the list keeps its scroll and the page never moves |
| `scripts/measure-panel.mjs` | Fails if the panel width or list position changes between demos |
| `scripts/hover-check.mjs` | Checks a hovered card is not clipped and the last card is reachable |
| `scripts/probe.mjs` | Samples a live preview over time, for checking animations |
| `scripts/flash-check.mjs` | Flashes a demo through the page over the DevTools protocol, for re-testing real hardware |
| `scripts/shot.mjs` | Screenshots a page after a real delay, so an animated state can be captured |
