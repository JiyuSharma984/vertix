# Hosting this website on GitHub Pages

The whole `wallbot_site/` folder is a static site — no build step, no server.

## One-time setup (~5 minutes)
1. Create a GitHub account (or use the team's) and a new **public** repository, e.g. `wallbot-vertix`.
2. Upload **everything inside `wallbot_site/`** to the repo root:
   - Easiest: GitHub web → *Add file* → *Upload files* → drag the whole folder's contents (keep the folder structure: `assets/`, `models/`, `vendor/`, `files/`, `vault/`, `docs/`, `tools/`, `index.html`, `README.md`, `DEPLOY.md`).
   - Or with git:
     ```bash
     git clone https://github.com/<user>/wallbot-vertix
     cd wallbot-vertix
     cp -r /path/to/wallbot_site/* .
     git add -A && git commit -m "VERTIX WB-01 site" && git push
     ```
3. Repo → **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main`, Folder: `/ (root)` → Save.
4. Wait ~1 minute. Site live at `https://<user>.github.io/wallbot-vertix/`.

## Important notes
- **The Vault needs http(s)** — it uses WebCrypto and fetch, which do not run from `file://`. On GitHub Pages it works out of the box; for local testing run `python3 -m http.server` in the repo and open `http://localhost:8000`.
- **Why are firmware/app zips encrypted?** Their internals contain the factory credentials and the recovery key in plain strings. Public plaintext distribution would let anyone unlock your robot. The Vault keeps them AES-256-encrypted; the PIN never leaves the visitor's browser.
- **Large files:** the vault JSON is ~18 MB — fine for GitHub Pages (limit 100 MB/file).

## Changing the PIN or the passwords
```bash
# rebuild the vault — access codes come from a PRIVATE file kept off the site/repo
pip install pycryptodome
python3 tools/build_secrets.py --pwfile /secure/path/vault_passwords.json
git add vault/secrets.enc.json && git commit -m "vault: updated" && git push
```
Each member has a personal access code (not roll numbers, never published). The pwfile
is a JSON map: `{"JIYA SHARMA": "...", "UJJAINI PATRO": "...", "ANIKET SINGH": "...",
"VATSALYA SHREYAS": "..."}`. A 5th wrap holds the master recovery key (value held privately by the leader — never publish it)
(hardcoded as `RECOVERY_CODE` in the builder) — the UI only accepts it after 3 failed
attempts. The Android app APK is a PUBLIC download (files/) — only the firmware zip
sits inside the vault.

## After the first deploy (3 quick steps)

```bash
# 1. booth poster: bake your REAL url into the QR (files/VERTIX_Booth_Poster.png)
pip install qrcode pillow
python3 tools/make_poster.py --url https://<user>.github.io/<repo>/
git add files/VERTIX_Booth_Poster.png && git commit -m "poster: final QR" && git push

# 2. social share preview: make og:image absolute so WhatsApp/Instagram show a card
#    (edit index.html <meta property="og:image" ...> to the full raw URL, then commit)
```

3. `manifest.webmanifest` (installable site) and `404.html` (branded not-found page)
   are picked up by GitHub Pages automatically — nothing to do.

## Updating content
Edit `index.html` or `docs/*.md` and push — Pages redeploys automatically in ~1 minute.
The firmware/app packages are replaced by re-running the script (put the new zips in the repo root
or adjust the paths inside `tools/build_secrets.py`).

## Optional: custom domain
Settings → Pages → Custom domain → point a CNAME at `<user>.github.io`.
