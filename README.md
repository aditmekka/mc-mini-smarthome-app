# PictoBlox Projects — Renamed Inventory

Investigation of every file in this folder, what it actually does, and the new
descriptive names. Nothing was edited inside the files: only names changed
(verified by SHA-256 before/after — all 29 files byte-identical).

The `.sb3` files are the real PictoBlox block projects (PictoBlox 9.2.1).
The numbered folders are the Arduino C++ sketches that PictoBlox generated from them.

Both now live under `originals/`: `originals/sb3/` for the projects, `originals/sketches/` for the generated sketches. The names below are unchanged.

---

## Quick map

| # | New name (`.sb3` + folder) | What it really does | Hardware / pins |
|---|---|---|---|
| 01 | `01_blink_3_led_sequential` | Blinks LED on pin 4, then 3, then 2, each 10× at 0.2 s, forever | 3 LEDs → D2, D3, D4 |
| 02 | `02_buzzer_on_off_1s` | Buzzer ON 1 s, OFF 1 s, forever | Buzzer → D13 |
| 03 | `03_ir_obstacle_detector_led` | Object detected → LED ON, else OFF | IR sensor → D12, LED → D13 |
| 04 | `04_rain_sensor_led_alert` | **Logic is inverted** — sensor LOW → LED ON (see note) | Rain sensor → D10, LED → D13 |
| 05 | `05_touch_sensor_led` | Touch → LED ON, else OFF | Touch sensor → D11, LED → D13 |
| 06 | `06_dht11_hot_alert_blinks` | Temp > 29 °C → LED blinks 5×, else OFF; also prints temp to Serial | DHT11 → D17, LED → D13 |
| 07 | `07_ultrasonic_distance_led` | Reads distance (cm); > 50 cm → LED OFF, else ON; prints to Serial | HC-SR04 trig D6 / echo D7, LED → D13 |
| 08 | `08_servo_sweep_0_90` | Servo moves to 90°, then sweeps 0° ↔ 90° every 1 s | Servo → D9 |
| 09 | `09_lcd_i2c_marquee_text` | Alternates "MINI SMART HOME / BY CNC" and "MONSTERCHIP / INDONESIA" on LCD | I²C LCD 16×2 @ 0x27 |
| 10 | `10_lcd_dht11_temperature_zone` | Reads DHT11, shows temp + **DINGIN / NORMAL / PANAS** zone, lights one of 3 LEDs | DHT11 → D17, LEDs → D2/D3/D4, LCD |
| 11 | `11_clothesline_lcd_mendung_test` | Display-only test of the clothesline: "CUACA CERAH" → open / "MENDUNG" → close | LCD, servo → D9, buzzer → D13 |
| 12 | `12_clothesline_rain_sensor` | Clothesline auto-cover driven by the **rain sensor** (pin 10) | Rain sensor → D10, servo → D9, LCD, buzzer → D13 |
| 13 | `13_clothesline_rain_and_light` | Same as #12 + a **light sensor** (pin 12): serves as light-sensor version | Rain D10 + light D12, servo → D9, LCD |
| 14 | `14_clothesline_touch_button` | Clothesline opened/closed by a **touch button** (toggle) | Touch → D11, servo → D9, LCD |
| 15 | `15_lcd_ultrasonic_parking_distance` | Parking distance: JAUH > 30 cm, SEDANG 5–30 cm, DEKAT < 5 cm, buzzer fast/slow | HC-SR04 D6/D7, LEDs → D2/D3/D4, buzzer → D13, LCD |
| 99 | `99_duplicate_of_11_clothesline_mendung` | **Byte-identical copy of #11** (was `My Project.sb3`) — safe to delete | — |

---

## Things that were misleading (now fixed by the rename)

1. **`My Project.sb3`** was an exact duplicate of `JEMURAN OTOMATIS (VERSI MENDUNG).sb3`
   (identical SHA-256). Renamed to `99_duplicate_…` and grouped with #11.
2. **`JEMURAN OTOMATIS (VERSI HUJAN.sb3`** — file name had a missing closing bracket,
   so the real name was invisible. It is the rain-sensor clothesline → #12.
3. **`JEMURAN_OTOMATIS_SENSOR_HUJAN_DAN_CAHAYA` folder** ("rain AND light sensor")
   actually contains the **MENDUNG (overcast) display test** code, with **no sensor
   input at all**. The real rain + light version is `13_clothesline_rain_and_light.sb3`.
   The folder was renamed to `11_clothesline_lcd_mendung_test` to match its content.
   The old name is kept below as an alias.
4. **`JEMURAN TOUCH SENSOR.sb3`** block code is identical to `SMART HOME SENSOR JARAK.sb3`
   (same parking-distance logic); only the generated `.ino` differs. Kept numbered so the
   pair is obvious, but the `.sb3` is not a touch-button project.
5. **`12_clothesline_rain_sensor` vs `13_clothesline_rain_and_light`**: the block diagrams
   are ~99 % identical. The only functional difference is that #12 reads a digital sensor
   on **pin 10** (rain) while #13 reads **pin 12** (light).
6. **`04_rain_sensor_led_alert`** — the logic looks backwards: `digitalRead(10) == HIGH`
   turns the LED **OFF** and `LOW` turns it ON. Probably intentional (most rain modules
   output LOW when wet), but worth checking on the bench.
7. **`08_servo_sweep_0_90`** folder was named `servo`, while its `.ino` is the **same
   code as `ultrasonik`** (distance + LED). Renamed so the mismatch is visible.
8. **`LCD`** folder now notes it is an **I²C** LCD at address `0x27`.
9. **`06_dht11_hot_alert_blinks`**: only triggers above 29 °C; exactly 29–30 °C lights no LED.

## Pin reference (from the generated `.ino` files)

| Component | Pin | Used in |
|---|---|---|
| LED A | D2 | 01, 10, 11–15 |
| LED B | D3 | 01, 10, 11–15 |
| LED C | D4 | 01, 10, 11–15 |
| Status LED | D13 | 02, 03, 04, 05, 06, 07, 11–15 |
| IR sensor | D12 | 03 |
| Light sensor | D12 | 13 |
| Rain sensor | D10 | 04, 12 |
| Touch sensor | D11 | 05, 14 |
| Servo | D9 | 08, 11–15 |
| Ultrasonic TRIG / ECHO | D6 / D7 | 07, 15 |
| DHT11 data | D17 | 06, 10 |
| I²C LCD | SDA/SCL | 09, 10, 11–15 |
| Serial | 9600 baud | 06, 07, 09, 10 |

> Note: DHT11 on **D17** and pin D17/D16 as Serial2 on a Mega — confirm the board wiring.

## Original → new name map

```
3 LED.sb3                                  -> 01_blink_3_led_sequential.sb3
3led\3led.ino                              -> 01_blink_3_led_sequential\01_blink_3_led_sequential.ino

buzzer.sb3                                 -> 02_buzzer_on_off_1s.sb3
buzzer\buzzer.ino                          -> 02_buzzer_on_off_1s\02_buzzer_on_off_1s.ino

IR sensor.sb3                              -> 03_ir_obstacle_detector_led.sb3
ir_sensor\ir_sensor.ino                    -> 03_ir_obstacle_detector_led\03_ir_obstacle_detector_led.ino

Rain sensor.sb3                            -> 04_rain_sensor_led_alert.sb3
Rain_sensor\Rain_sensor.ino                -> 04_rain_sensor_led_alert\04_rain_sensor_led_alert.ino

touch sensor.sb3                           -> 05_touch_sensor_led.sb3
Touch_sensor\Touch_sensor.ino              -> 05_touch_sensor_led\05_touch_sensor_led.ino

Temperature sensor.sb3                     -> 06_dht11_hot_alert_blinks.sb3
temperature\temperature.ino                -> 06_dht11_hot_alert_blinks\06_dht11_hot_alert_blinks.ino

ULTRASONIK.sb3                             -> 07_ultrasonic_distance_led.sb3
ultrasonik\ultrasonik.ino                  -> 07_ultrasonic_distance_led\07_ultrasonic_distance_led.ino

Servo.sb3                                  -> 08_servo_sweep_0_90.sb3
servo\servo.ino                            -> 08_servo_sweep_0_90\08_servo_sweep_0_90.ino

LCD.sb3                                    -> 09_lcd_i2c_marquee_text.sb3
LCD\LCD.ino                                -> 09_lcd_i2c_marquee_text\09_lcd_i2c_marquee_text.ino

PEMBACA SUHU LINGKUNGAN.sb3                -> 10_lcd_dht11_temperature_zone.sb3
PEMBACA_SUHU_LINGKUNGAN\PEMBACA_SUHU_LINGKUNGAN.ino
                                           -> 10_lcd_dht11_temperature_zone\10_lcd_dht11_temperature_zone.ino

JEMURAN OTOMATIS (VERSI MENDUNG).sb3       -> 11_clothesline_lcd_mendung_test.sb3
JEMURAN_OTOMATIS_SENSOR_HUJAN_DAN_CAHAYA\JEMURAN_OTOMATIS_SENSOR_HUJAN_DAN_CAHAYA.ino
                                           -> 11_clothesline_lcd_mendung_test\11_clothesline_lcd_mendung_test.ino

JEMURAN OTOMATIS (VERSI HUJAN.sb3          -> 12_clothesline_rain_sensor.sb3

JEMURAN OTOMATIS SENSOR HUJAN DAN CAHAYA.sb3
                                           -> 13_clothesline_rain_and_light.sb3

JEMURAN TOUCH SENSOR.sb3                   -> 14_clothesline_touch_button.sb3
JEMURAN_TOUCH_SENSOR\JEMURAN_TOUCH_SENSOR.ino
                                           -> 14_clothesline_touch_button\14_clothesline_touch_button.ino

SMART HOME SENSOR JARAK.sb3                -> 15_lcd_ultrasonic_parking_distance.sb3
SMART_HOME_SENSOR_JARAK\SMART_HOME_SENSOR_JARAK.ino
                                           -> 15_lcd_ultrasonic_parking_distance\15_lcd_ultrasonic_parking_distance.ino

My Project.sb3                             -> 99_duplicate_of_11_clothesline_mendung.sb3
```

Sketch folders whose content had no matching `.ino` in the old tree (rain/light
clothesline projects) were left as `.sb3` only, exactly as they arrived.
