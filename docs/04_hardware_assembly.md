# Hardware assembly

## Chassis (classic rev3 — frozen)
- Print pack: `Wallbot_STL_Print_Files.zip` (plates, duct, spider, holders, shims — see PRINT_GUIDE.txt inside).
- Front + rear plates bolt together; the 212 mm duct mounts to the rear plate with the lip-key ring (std/loose/tight sets tune the 1–2 mm wall gap).
- **Motor spider** (PETG recommended) carries the A2212 + 8″ prop at duct centre.
- **N20 holders ×4**: use the **M3-variant** package (top hole enlarged to M3 clearance); base bolts are M3 as well — one screw size everywhere.
- Wheels: 44 mm N20 wheels, 3 mm D-bore, 12 V geared motors.

## Electronics (perfboard, 7×9 cm)
- ESP32 DevKit V1 (30-pin) + 2× TB6612FNG + 5 terminal blocks.
- Board drops into the printed case (any orientation, 40 mm interior); wire holes for supply/motor bundles; case mounts on the robot back with 4× M4 ears (76 × 74 mm rectangle).
- Flip the board **components-up / wires-down** so the USB notch lines up.

## Wiring rules (non-negotiable)
- 12 V/GND split **in parallel**: ESC branch (16 AWG) + TB6612 VM rails; TB6612 VCC = ESP32 3.3 V only.
- Common ground everywhere. PSU 12.0–12.4 V, never above 13 V.
- **One supply at a time**: ESC red out of VIN before USB in, and vice-versa.
- Recommended: 1000–2200 µF electrolytic buffer cap across 12 V at the entry point.
- Recommended: keep a spare DevKit flashed and ready.

## Pin map
| Function | GPIO |
|---|---|
| TB6612 left (IN1/IN2/PWM) | 25 / 26 / 27 |
| TB6612 right (IN1/IN2/PWM) | 32 / 33 / 13 |
| STBY | 4 |
| ESC signal | 18 |
| LED | 2 |
| ESC BEC 5 V → | VIN (only when USB is out) |
