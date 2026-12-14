# Getting started with VERTIX WB-01

## 1. Power up
1. Connect the tether PSU (12 V / 20 A SMPS) to mains. Verify **12.0–12.4 V** at the entry point — never above 13 V.
2. The robot's hotspot starts within seconds.

## 2. Connect
- **Web panel:** join the robot's Wi-Fi (SSID in the [Vault](../index.html#vault) — ask the team for the PIN) and open `http://192.168.4.1` in any browser. The panel is served by the ESP32 itself — no internet needed.
- **Android app:** install `Vertix_v1.6.5.apk` (Vault). It joins the robot's Wi-Fi and connects automatically.

## 3. Drive
- Left stick = left/right drive pair (skid steer), right stick / fader = suction throttle.
- Press **Hold to arm** with the throttle at zero — the panel buzzes when armed.
- **STOP** (red) kills suction instantly and works without any password.

## 4. First flash of a NEW board (USB, once)
1. Never have USB and the PSU connected at the same time — ESC red wire out of VIN first.
2. Flash `wallbot_firmware_v1.6.5_FULL_0x0.bin` at offset `0x0` (esptool or the esptool-js web flasher).
3. Then everything else is OTA: Settings → System → firmware update.

## 5. Keep it cool
- Keep the fan limit at **60–70%** until you've verified the 12 V rail under load.
- Healthy die temperature with the panel open: **45–60 °C** bare board.

More: [Passwords & recovery](02_passwords_and_recovery.md) · [Safety checklist](06_safety_checklist.md)
