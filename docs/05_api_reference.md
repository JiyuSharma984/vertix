# Web API reference (fw v1.6.5)

All endpoints are GET and return JSON. Auth: `tok=` session token (from `/api/auth`) or `pw=` password.

| Endpoint | Auth | Purpose |
|---|---|---|
| `/api/cmd?x=&y=&t=&s=&tok=` | control lock | drive (-100..100), throttle %, speed limit → returns buildState |
| `/api/arm?on=1` | control lock | arm (refused if throttle > 0.5) |
| `/api/arm?on=0` | **none** | disarm / KILL — always open, safety first |
| `/api/cfg?invL=&invR=&swap=&cap=&ramp=&fat=&fatS=&fatF=&cl=` | `cl` needs admin | tuning; `cl` toggles the control lock |
| `/api/auth?pw=` | — | verify password → 30-min session token |
| `/api/lock?tok=` | — | invalidate session immediately |
| `/api/pw?old=&new=` | admin | change admin password |
| `/api/sec` | — | wrong-attempt count / recovery-available flag |
| `/api/wifi?ssid=&key=` | admin | change hotspot credentials (reboot) |
| `/api/sta?ssid=&key=` / `?forget=1` | admin | save/clear home Wi-Fi (reboot) |
| `/api/wifiscan?go=1` | — | async scan → top 15 networks |
| `/api/info` | — | firmware, IPs, heap, uptime, reset reason, config |
| `/api/crash` | — | last 8 unexpected reboots (reason + previous uptime) |
| `/api/makers` | admin | team list (About) |
| `/api/esc?step=high|low|stop|abort` | admin, refuses armed | ESC calibration wizard |
| `/api/reboot` | admin | restart |
| `POST /update` (field `firmware`) | admin, refuses armed | OTA upload |

Failsafe: 600 ms without commands → wheels stop, suction holds.
Telemetry: WebSocket port 81, 20 Hz `buildState` frames; panel falls back to 10 Hz polling.
