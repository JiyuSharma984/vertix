# VERTIX WB-01 — project website

Static site for the NTTF wall-climbing robot: hero, **interactive 3D chassis viewer** (three.js + STL),
features, architecture, specs, team, downloads, an encrypted **Vault** for team credentials, and the
full documentation.

## Layout
```
index.html            the whole site (inline CSS/JS + 3D viewer)
vendor/               three.js module + OrbitControls + STLLoader (no CDN needed)
models/               chassis STLs shown in the viewer
assets/img/           renders, logos, sticker sheet
files/                public downloads (CAD, print pack, case, N20 holder, stickers, docs)
vault/secrets.enc.json  AES-256 encrypted: passwords + firmware/app packages (PIN-gated)
docs/                 Markdown documentation (also in the docs pack download)
tools/build_secrets.py  rebuild the vault / change the PIN
DEPLOY.md             how to host on GitHub Pages
```

## Quick start
```bash
python3 -m http.server 8000     # then open http://localhost:8000
```
Deploy: see **DEPLOY.md**. The Vault opens with **personal access codes** (one per member,
issued privately by the leader — not roll numbers, never published; any one unlocks and the vault
identifies the member). Codes are re-issued with `tools/build_secrets.py --pwfile` (see DEPLOY.md).

## Credits
Built by JIYA SHARMA (leader) · UJJAINI PATRO (co-leader) · ANIKET SINGH · VATSALYA SHREYAS — NTTF.
