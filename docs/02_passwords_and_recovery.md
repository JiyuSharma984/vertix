# Passwords & recovery — VERTIX WB-01

> **Where are the actual passwords?** In this website's **Vault** section, stored AES-256-encrypted
> and unlocked with the team PIN. They are deliberately not written in any public file, because the
> firmware/app packages and factory defaults would otherwise leak to anyone with a link.

## What is protected
| Credential | Protects | Factory value |
|---|---|---|
| **Robot Wi-Fi password** | joining the robot's hotspot / home-join | in the Vault |
| **Admin password** | control lock (drive/arm), OTA uploads, Wi-Fi settings | in the Vault |
| **Recovery key (master)** | unlocks after ≥3 wrong admin attempts; forces a new password | in the Vault |

## Changing the admin password
Settings → Security → *Change password*. Requires the current password. New password applies
immediately and survives reboots (stored in flash).

## Forgot the admin password?
1. Enter wrong attempts until the recovery form appears (**3 failures**).
2. Enter the **recovery key** (team members: Vault) — it works on the lock screen too.
3. You will be forced to set a **new** password immediately.

## The website Vault access codes
The Vault is protected by **personal access codes** — one private code per member,
issued by the team leader. Codes are deliberately **not** roll numbers and are never
published on this site. The Vault records which member unlocked and what they
downloaded (access log, per browser, exportable as JSON).

Codes live only in the leader's offline password file (`vault_passwords.json`, kept
OUT of the site/repo). To change a code or the stored robot passwords:

```bash
pip install pycryptodome
python3 tools/build_secrets.py --pwfile /secure/path/vault_passwords.json
git add vault/secrets.enc.json && git commit -m "vault: updated" && git push
```

Forgot your code? The **master recovery key** — held privately by the team leader, never published — unlocks the site
vault after **3 failed attempts** — the same rule as the robot firmware. The unlock is
logged as "RECOVERY KEY". Or ask the leader to re-issue a personal code with the
command above.
