# Firmware changelog

## v1.6.5 — control lock & calm ARIA
- Control lock: driving (`/api/cmd`) and arming (`/api/arm?on=1`) require the admin password; STOP/disarm stays open for everyone.
- Lock screen in the panel and app; recovery key works there after 3 failures.
- ARIA discipline: 5 s persistence before speaking, 60 s repeat suppression, optional calm mode (critical-only voice).
- Panel reconnect: first retry 1 s (was 5 s). Build: 1,158,402 B (88%), RAM 56,984, UI 1.6.5.

## v1.6.4 — stability pack
- 4-second task watchdog: a wedged loop reboots instead of hanging (panic resets land in the crash log).
- Hotspot picks the quietest of channels 1/6/11 at boot (hotspot-only mode).

## v1.6.3 — cool & stable
- Root-cause fix for loop starvation: telemetry writes bounded to 50 ms — stalled clients are dropped, the control loop never blocks.
- Server pings the panel every 5 s (half-open sockets reaped).
- CPU 240 → 160 MHz, Wi-Fi TX 19.5 → 15 dBm: much cooler die, same tether range.

## v1.6.2 — home Wi-Fi & Nova HUD
- Scan-list home-network join (AP+STA), hotspot stays alive; fallback after 10 s.
- "Nova HUD" theme (renamed JARVIS), off by default.

## v1.6.1 — ESC wizard & idle timeout
- Browser-driven ESC calibration; optional suction idle timeout (off by default).

## v1.6.0 — telemetry, tokens, rollback
- 20 Hz WebSocket telemetry; 30-min session tokens; 8-slot crash log; OTA rollback with 30 s validation.

## v1.5.x — the Android app
- Vertix app born (theme, makers manager), crash-hunt releases, modern-Android compatibility pattern (v1.5.3).

## v1.0 – 1.4 — prototype to product
- First wall climbs, ESC protocol decoding, password + OTA foundation, full dashboard redesign, offline ARIA.
