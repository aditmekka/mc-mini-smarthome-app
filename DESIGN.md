# DESIGN.md

Direction for the flashing station. Read this before any UI work. `antislop` then filters the result.

Status: filled from the owner's description on 2026-11-30. Lines marked `[CONFIRM]` are open questions, not decisions.

## Product

| Field | Value |
|---|---|
| What it is | A flashing station for the mini smart home demo. It lists the PictoBlox demos, shows what each one does on the hardware, and writes the selected one to the Arduino over USB. |
| Who uses it | Visitors at the demonstration stand (they pick and watch), and the operator who runs it. |
| Where it runs | One laptop, Chrome or Edge, wired to the board by USB. Localhost or HTTPS, because the Web Serial API requires a secure context. |
| Stack | Plain HTML, CSS and JavaScript with the Web Serial API. No framework, no build step. The stand must keep working offline. |

## Personality

A teaching bench, not a website. It looks like the kit on the table: chunky, clearly labelled, and it always says what it is doing. A visitor points at a demo, sees what it will do, presses Flash, and watches it happen on the real hardware.

## Design Read

Reading this as: a teaching tool for a school demo stand, in a chunky clay-card style, dial ENERGY 2 / RHYTHM 2 / MOTION 2.

Dial: ENERGY 2 / RHYTHM 2 / MOTION 2

| Dial | Value | Reason |
|---|---|---|
| ENERGY | 2 | Raised from 1 when the direction moved to clay cards. The shell now greets people, but the hardware remains the loud part. |
| RHYTHM | 2 | The list of demos is uniform on purpose, so scanning is fast. The detail view and the flashing state break the pattern because the task changes. |
| MOTION | 2 | Motion marks state: card lift on hover, a progress line while flashing, the bench preview running. |

## Palette

Light, warm, and busy in a controlled way. Reason: it runs at a school stand next to a teacher and students, and the owner asked for this reference: cream paper, dark ink outlines, one green action colour, and pastel tiles. The preview is drawn in that same language, because it shows the same bench.

| Token | Value | Role |
|---|---|---|
| `--bg` | `#FBF2E4` | page, warm paper |
| `--card` | `#FFFDF8` | cards, panel |
| `--ink` | `#1E2A38` | text and every outline |
| `--ink-soft` | `#56657A` | secondary text |
| `--green` | `#22C55E` | the one action colour: flash button, selection |
| `--green-ink` | `#15703A` | selected card shadow |
| `--blue` | `#A9D6E5` | connect button, sensor demos |
| `--sun` | `#FFD98E` | output-only demos |
| `--pink` | `#F8C8C8` | clothesline demos, missing firmware |
| `--lavender` | `#DAD3F5` | LCD demos |
| `--mint` | `#C9F2D9` | selected card fill |
| `--red` | `#CF4436` | flash failure only |

Contrast: ink on cream and ink on every pastel was measured, and all pairs clear 4.5:1.

### Clay rules

- Every raised object is one recipe: 3px ink border, 18 to 22px radius, hard offset shadow in ink, no blur. Blur would turn the cards into the generic soft-shadow look this direction rejects.
- Hover lifts the card by 2px and grows the shadow. Press pushes it down. Nothing else animates on the shell.
- Colour lives in the number tile and the action button, not in the card body. A page where every card is a different colour loses the hierarchy.

### The bench preview

The preview is drawn in the same clay language as the page, not as a dark screen: cream surface, 2px ink outlines on every part, white module faces, and pastel accents. A dark stage inside a light card made the preview look like a different product bolted onto this one.

Shapes are simplified hardware, not illustrations: a module is a rounded white box with ink edge, the 1602 is a pale green panel with dark dots, and the moving parts (finger, car, obstacle) are the only things allowed a colour of their own.

| Part | Colour | Why |
|---|---|---|
| Module face | `#FFFDF8` with `#1E2A38` outline | Same recipe as the cards: pale face, ink edge. |
| Recesses and slots | `#EADFCB` | Reads as a cut or a lens without adding a new hue. |
| LEDs | red `#d9483f`, green `#57a86b`, amber `#d8a63a` | These are the LED bodies on the bench. One hue per LED is how a visitor tells them apart. |
| LED off state | the same hue at 0.35 opacity | A dark die would read as a hole on a pale surface. |
| LED halo | the same hue at 0.40 opacity | A lit LED emits light. This is the one glow in the project, and it is the object, not the interface. |
| LCD | dots `#14603A` on `#DCF3E5` | A green STN 1602, which is what the bench has, and it sits inside the palette instead of fighting it. |
| Buzzer | sun `#FFD98E` body, `#B4791F` rim and waves | Warm and unmistakable next to the pale modules. |
| Servo horn | amber `#E8A33D` | The one moving part of that demo, so it carries the accent. |
| Rain | `#3F9AD6` | Water reads blue, and it is the only blue mark in the preview. |
| Car | `#A9D6E5` body | Cool and neutral on the rail. Where it sits is the distance reading. |
| Obstacle | `#E8C9A0` cardboard | A box reads as something in the way, and warm card keeps it apart from the white modules. |
| Finger | `#E8C8A4` skin | The touch pad needs a person touching it, not an abstract dot. |

Motion carries meaning in the preview only: LEDs switch, the buzzer body vibrates while it sounds, the finger travels down onto the pad, the obstacle slides into and out of the IR beam, and the car crawls along its rail. Each one stands for a physical event, never decoration.

These colours never appear on a control, a border, or a heading.

## Typography

Nunito for headings and body, IBM Plex Mono for pin names, values, baud rates and ports. Reason: Nunito is a rounded, heavy-faced sans that matches the clay cards and reads well across a desk; the mono keeps `D2`, `D3`, `D13` aligned in columns, which is how the board itself is labelled, and marks anything that came off the hardware.

## Identity motif

The number tile and the pin chip. Each demo carries a 34px rounded tile with its number, tinted by what the demo is made of (blue for sensors, lavender for LCD, pink for the clothesline, sun for outputs), and every pin is a mono chip with the same outline as everything else. Same gesture in the list, the table and the bench.

## Languages

English is native and the default. Indonesian is a switch in the top bar, not a second product: the same layout, the same tone, translated sentence for sentence. Copy is written in English first and translated after, never generated separately, or the two versions drift apart.

Hardware text does not translate. Pin names stay `D10` and `A3`, and the LCD strings stay `MENDUNG`, `DINGIN`, `PANAS`, `SUHU INI`, because those are what the panel actually prints.

## Voice and copy

Plain, factual, present tense. Name the sensor and the pin. No claims about how impressive the demo is. Buttons say what they do: `Flash to board`, not `Get started`.

A note in the panel explains behaviour the visitor can see, never how the firmware was produced. Pin remaps, hand edits and `.ino.orig` files live in `FLASHER.md`, not on screen. The one exception is a warning that changes what flashing does, such as the two demos whose sketch is a different demo's code.

Indonesian hardware strings stay verbatim, because they are on the LCD: `MENDUNG`, `DINGIN`, `PANAS`, `SUHU INI`.
Forbidden: em dashes (R-02), marketing words (R-16), any number not measured (R-17).

## Theme

Light only. Reason: it sits on a table at a school stand, and the owner asked for this reference: warm paper, ink outlines, pastel tiles. A theme toggle would add a second mode to test with no benefit at the stand. This is the R-21 "fixed theme with a stated reason" case.

## Constraints

- The browser cannot flash a `.sb3`. Firmware is built from the `.ino` files into `.hex` and written with the STK500 protocol over Web Serial.
- All 15 demos have a `.ino` and build. Nothing is greyed out.
- Demo 12's sketch was edited by hand to drop the light sensor. Demo 13 keeps both sensors.
- Demos 08 and 11 have sketches that do not match their titles, so their cards carry a warning.
- One board, one port. The station flashes, then hands back to the demo.
