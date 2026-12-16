#!/usr/bin/env python3
"""
=====================================================================
  WALLBOT VAULT BUILDER v3  (wb-vault-3)
=====================================================================
  - AES-256-GCM payload with a random 32-byte data key
  - data key wrapped per member: PBKDF2-SHA256 (200k iters) over
    each member's PERSONAL ACCESS CODE (not roll numbers!)
  - codes come from a password file that must NEVER be committed
    to the site:  python3 tools/build_secrets.py --pwfile codes.json
    {"JIYA SHARMA": "...", "UJJAINI PATRO": "...", ...}
  - vault payload now holds the credentials + firmware zip ONLY
    (the Android app is a public download and is not in the vault)
=====================================================================
"""
import argparse, base64, json, os, sys, time

try:
    from Crypto.Cipher import AES
    from Crypto.Protocol.KDF import PBKDF2
    from Crypto.Hash import SHA256
    from Crypto.Random import get_random_bytes
except ImportError:
    sys.exit("pip install pycryptodome  (then re-run)")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MEMBERS = [
    ("m1", "JIYA SHARMA", "LEADER"),
    ("m2", "UJJAINI PATRO", "CO-LEADER"),
    ("m3", "ANIKET SINGH", "TEAM MEMBER"),
    ("m4", "VATSALYA SHREYAS", "TEAM MEMBER"),
]
# master recovery key (works in the site vault ONLY after >=3 failed attempts,
# same rule as the robot firmware) — wrapped like a 5th member
RECOVERY = ("rec", "RECOVERY KEY", "Master recovery key")
RECOVERY_CODE = "JiyaSharma"
# every confidential artifact the vault must carry
CONF_FILES = [
    ("/home/user/Wallbot_Firmware_v1.6.5.zip", "Wallbot_Firmware_v1.6.5.zip", "application/zip"),
    ("/home/user/Wallbot_Firmware_v1.2.0.zip", "Wallbot_Firmware_v1.2.0.zip", "application/zip"),
    ("/home/user/Wallbot_Firmware_Source_v1.6.5.zip", "Wallbot_Firmware_Source_v1.6.5.zip", "application/zip"),
    ("/home/user/WALLBOT-PROJECT-CONFIDENTIAL.md", "WALLBOT-PROJECT-CONFIDENTIAL.md", "text/markdown"),
]
ITERS = 200_000

b64 = lambda b: base64.b64encode(b).decode()

def wrap(code: str, salt: bytes, data_key: bytes):
    key = PBKDF2(code, salt, dkLen=32, count=ITERS, hmac_hash_module=SHA256)
    iv = get_random_bytes(12)
    c = AES.new(key, AES.MODE_GCM, nonce=iv)
    ct, tag = c.encrypt_and_digest(data_key)
    return {"iv": b64(iv), "ct": b64(ct + tag)}          # ct||tag == WebCrypto layout

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--pwfile", required=True, help="JSON {MEMBER NAME: access code} — keep OFF the site")
    args = ap.parse_args()
    with open(args.pwfile, "r", encoding="utf-8") as f:
        codes = json.load(f)

    secrets = {
        "wifi_ssid": "WALLBOT-NTTF",
        "wifi_pw": "nttf2026",
        "admin_pw": "nttf-ota",
        "recovery_key": "JiyaSharma",
        "note": "Site vault wb-vault-3 · codes are private per-member, issued by the leader",
    }

    blobs = {}
    for path, name, mime in CONF_FILES:
        with open(path, "rb") as f:
            blobs[name] = (f.read(), mime)
        print(f"  confidential: {name} ({len(blobs[name][0]):,} B)")

    salt = get_random_bytes(16)
    data_key = get_random_bytes(32)

    # every blob: AES-256-GCM(data_key) -> its OWN file directly under vault/
    # (flat = easy GitHub web upload; each stays <25 MB; fetched lazily on download)
    vault_dir = os.path.join(ROOT, "vault")
    os.makedirs(vault_dir, exist_ok=True)
    payload = dict(secrets)
    payload["files"] = {}
    for name, (blob, mime) in blobs.items():
        iv = get_random_bytes(12)
        c = AES.new(data_key, AES.MODE_GCM, nonce=iv)
        ct, tag = c.encrypt_and_digest(blob)
        safe = name.replace(".", "_").replace("-", "_")
        furl = safe + ".enc.json"
        with open(os.path.join(vault_dir, safe + ".enc.json"), "w", encoding="utf-8") as f:
            json.dump({"name": name, "mime": mime, "size": len(blob), "iv": b64(iv), "ct": b64(ct + tag)}, f, separators=(",", ":"))
        payload["files"][name] = {"name": name, "mime": mime, "size": len(blob), "url": furl}
    payload_bytes = json.dumps(payload).encode()

    # per-file self-test happens after member-1 decrypt below

    # vault.data = AES-256-GCM(data_key) over the payload JSON (no AAD — WebCrypto-safe)
    iv = get_random_bytes(12)
    c = AES.new(data_key, AES.MODE_GCM, nonce=iv)
    data_ct, data_tag = c.encrypt_and_digest(payload_bytes)
    data_ct += data_tag

    members = []
    for mid, name, role in MEMBERS:
        if name not in codes:
            sys.exit(f"missing code for {name} in {args.pwfile}")
        members.append({"id": mid, "name": name, "role": role, **wrap(codes[name], salt, data_key)})
        print(f"  wrapped for {name} ({role})")
    members.append({"id": RECOVERY[0], "name": RECOVERY[1], "role": RECOVERY[2], **wrap(RECOVERY_CODE, salt, data_key)})
    print(f"  wrapped for RECOVERY ({RECOVERY_CODE}) — gated to >=3 failed attempts in the UI")

    vault = {"ver": "wb-vault-3", "created": time.strftime("%Y-%m-%d"),
             "kdf": {"salt": b64(salt), "iters": ITERS, "hash": "SHA-256"},
             "members": members,
             "data": {"iv": b64(iv), "ct": b64(data_ct)}}

    out = os.path.join(ROOT, "vault", "secrets.enc.json")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(vault, f, separators=(",", ":"))

    # ---- self-test: member 1 must decrypt end-to-end ----
    m0 = members[0]
    key = PBKDF2(codes[MEMBERS[0][1]], salt, dkLen=32, count=ITERS, hmac_hash_module=SHA256)
    raw = b64d = base64.b64decode(m0["ct"])
    ct, tag = raw[:-16], raw[-16:]
    d = AES.new(key, AES.MODE_GCM, nonce=base64.b64decode(m0["iv"]))
    dk = d.decrypt_and_verify(ct, tag)
    assert dk == data_key, "wrap self-test failed"
    d2 = AES.new(dk, AES.MODE_GCM, nonce=base64.b64decode(vault["data"]["iv"]))
    full_ct = base64.b64decode(vault["data"]["ct"])
    pt = d2.decrypt_and_verify(full_ct[:-16], full_ct[-16:])
    check = json.loads(pt.decode("utf-8", "strict"))
    assert check["admin_pw"] == "nttf-ota", "payload secrets missing"
    assert set(check["files"].keys()) == set(blobs.keys()), "payload file set mismatch"
    # round-trip EVERY confidential blob from its own encrypted file
    for name, (blob, mime) in blobs.items():
        meta = check["files"][name]
        assert meta["size"] == len(blob), f"size mismatch {name}"
        with open(os.path.join(vault_dir, meta["url"]), "r", encoding="utf-8") as f:
            fit = json.load(f)
        d3 = AES.new(dk, AES.MODE_GCM, nonce=base64.b64decode(fit["iv"]))
        fct = base64.b64decode(fit["ct"])
        assert d3.decrypt_and_verify(fct[:-16], fct[-16:]) == blob, f"round-trip mismatch {name}"
    fw_back = blobs["Wallbot_Firmware_v1.6.5.zip"][0]
    rec = next(m for m in members if m["id"] == "rec")
    rk = PBKDF2(RECOVERY_CODE, salt, dkLen=32, count=ITERS, hmac_hash_module=SHA256)
    rct = base64.b64decode(rec["ct"])
    d4 = AES.new(rk, AES.MODE_GCM, nonce=base64.b64decode(rec["iv"]))
    assert d4.decrypt_and_verify(rct[:-16], rct[-16:]) == data_key, "recovery wrap mismatch"
    print(f"self-test: member-1 wrap OK, payload {len(pt):,} B, {len(blobs)} confidential files round-trip verified ({len(fw_back):,} B firmware), recovery wrap OK")

    print(f"vault -> {out} ({os.path.getsize(out):,} B)  ver={vault['ver']}")

if __name__ == "__main__":
    main()
