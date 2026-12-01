# Design System: MASTER

> Source of truth for tokens. A page file in `pages/` overrides this file.
> Filled from the direction in `DESIGN.md`. Values here are decisions, not placeholders.

## Style

| Field | Value |
|---|---|
| Style | Clay cards: cream paper, 3px ink outlines, hard offset shadows, pastel tiles |
| Why | It sits on a school table beside hardware, and the owner asked for this reference: friendly, chunky, legible at arm's length |
| Negative constraint | No gradient, no blurred shadow, no glass, no illustration. Colour lives in the tile and the action, not the card body. |

## Color

| Token | Value | Role |
|---|---|---|
| `--bg` | `#FBF2E4` | page, warm paper |
| `--bg-deep` | `#F2E4CC` | inset areas, log background |
| `--card` | `#FFFDF8` | cards, panels, buttons |
| `--ink` | `#1E2A38` | text and every outline |
| `--ink-soft` | `#56657A` | secondary text |
| `--green` | `#22C55E` | the action colour: flash, selection |
| `--green-dark` | `#17A34A` | pressed green |
| `--green-ink` | `#15703A` | success text, selected shadow |
| `--blue` | `#A9D6E5` | connect button, sensor demos |
| `--blue-soft` | `#CFE9F4` | connect hover |
| `--pink` | `#F8C8C8` | clothesline demos |
| `--lavender` | `#DAD3F5` | LCD demos |
| `--mint` | `#C9F2D9` | selected card fill |
| `--sun` | `#FFD98E` | output-only demos |
| `--red` | `#CF4436` | failure only |
| Stage | `#FBF2E4` | bench preview surface, same cream as the page |

Palette rule: one green action per screen. Pastels are category markers on the
number tile only. Ink outlines everything.

## Typography

| Field | Value |
|---|---|
| Heading font | Nunito, 800 |
| Body font | Nunito, 400 and 700 |
| Data font | IBM Plex Mono, 400 and 500 |
| Why | Nunito is rounded and heavy, which matches the clay cards; the mono marks anything that came off the hardware |
| Scale | 11 / 12 / 13 / 15 / 21 / 23 |

| Role | Size | Font |
|---|---|---|
| Panel title | 23 | Nunito 800 |
| Page title | 21 | Nunito 800 |
| Card title | 15 | Nunito 800 |
| Body | 15 | Nunito 400 |
| Label, pin chip | 11 to 12 | Plex Mono 500 |

## Spacing scale

4px base.

| Token | Value |
|---|---|
| `--space-xs` | 4px |
| `--space-sm` | 8px |
| `--space-md` | 16px |
| `--space-lg` | 24px |
| `--space-xl` | 40px |

## Radius and elevation

| Token | Value | Where it is used |
|---|---|---|
| `--radius-sm` | 10px | chips, small buttons |
| `--radius-md` | 18px | cards, stage |
| `--radius-lg` | 22px | panel, top bar |
| `--shadow` | `5px 5px 0 var(--ink)` | cards and panel at rest |
| `--shadow-sm` | `3px 3px 0 var(--ink)` | buttons at rest |

Elevation is a hard offset, never a blur. Hover moves the object up 2px and grows
the shadow to 7px. Press moves it down and shrinks the shadow.

## Motion

| Token | Value |
|---|---|
| `--dur` | 130ms |
| `--ease` | cubic-bezier(0.2, 0, 0, 1) |
| Reduced motion | all transitions to 0.01ms, the bench preview holds one frame |

Motion is limited to: card lift on hover, press, the flash progress line, and the
bench preview itself.

## Icons

| Field | Value |
|---|---|
| Icon set | None |
| Reason | A library glyph cannot say "HC-SR04 on D6/D7". The bench preview draws each part from a shared set of primitives: LED, buzzer, servo, sensor module, 1602 panel. |

## Components

| Component | Rule |
|---|---|
| Demo card | Ink outline, 18px radius, 5px offset shadow. Number tile tinted by category, title, one line of what it does, pin chips. Whole card is a button. |
| Number tile | 34px, 2px ink border, 10px radius, pastel by category: sun for outputs, blue for sensors, lavender for LCD, pink for the clothesline. |
| Connection table | Two columns, part name and the pins it uses. This replaces any wiring drawing. |
| Pin chip | Mono, cream fill, 2px ink border, never colour-coded. |
| Status badge | Only two values in use: `No firmware`, `Flashing`. Pink fill, ink text. |
| Flash button | Green, ink border, 3px offset shadow, ink label. Disabled is beige with grey text, not faded green. |
| Port picker | Native `<select>` filled from `navigator.serial`, plus a Connect button in blue. |
| Bench preview | Cream surface with an ink border, inside the light card. Parts are 88px, 118px for two or three, 148px alone, each drawn with a 2px ink outline and a pastel or white face. |
| 1602 LCD | A real 5x8 dot matrix, 16 by 2 cells, from the HD44780 glyph set in `lcd.js`. Pale green panel `#DCF3E5` with `#14603A` dots. 430px when the demo is only a screen. |

## States

Every demo card and the flash panel need: idle, port not connected, connecting,
flashing (progress), success, failure (with the browser's error text), and reduced
motion. A demo without firmware shows `No firmware` and its Flash button is disabled
with a reason.

## Anti-patterns for this project

- No gradient, blurred shadow, glass or background grid.
- No icon library.
- No stat, testimonial or logo band.
- No theme toggle.
- No colour on a card body: the tile and the action carry it.
- No fabricated firmware state: if the board did not report success, it did not succeed.
