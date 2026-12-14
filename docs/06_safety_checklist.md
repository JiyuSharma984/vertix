# Safety & pre-flight checklist

## Before every run (30 seconds)
- [ ] PSU reads **12.0–12.4 V** (never > 13 V)
- [ ] Fan limit set **60–70%** until the rail is proven under load
- [ ] RSSI better than **−70 dBm**, loop **~100 Hz**, temp **< 65 °C** on the dashboard
- [ ] Prop clear of fingers; robot held or already on the wall
- [ ] Quick failsafe demo: close the panel → wheels stop within 600 ms, suction holds

## Rules that keep the board alive
1. **One supply at a time** — ESC red out of VIN before USB in. Always.
2. **Buffer cap** (1000–2200 µF) across 12 V at entry — current spikes killed board #1.
3. **Antenna clearance** — DevKit antenna edge needs 10+ mm of air, never against metal.
4. **Strain relief** the tether inside the case (zip-tie grooves provided).
5. After any weird behaviour: Settings → System → reboot log. Brown-out = power, watchdog = hang, software = normal reboot.

## Emergency
- Red **STOP** button — no password needed, works from any connected device.
- Remove tether power — wheels stop on loss of power by design.
