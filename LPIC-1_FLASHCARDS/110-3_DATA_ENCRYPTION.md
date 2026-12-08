# 110.3 — Securing data with encryption

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 4 | **Flashcards:** 48

## Contents

- [Cryptographic fundamentals](#cryptographic-fundamentals)
- [OpenSSH client usage and configuration](#openssh-client-usage-and-configuration)
- [User key authentication and key agents](#user-key-authentication-and-key-agents)
- [Server host keys and trust](#server-host-keys-and-trust)
- [SSH forwarding and X11](#ssh-forwarding-and-x11)
- [GnuPG keys and trust](#gnupg-keys-and-trust)
- [GPG encryption and signatures](#gpg-encryption-and-signatures)

---

## Cryptographic fundamentals

### 110.3.01 — How do symmetric and asymmetric encryption differ?

<details>
<summary>Show answer</summary>

**Answer:** Symmetric encryption uses a shared secret; asymmetric encryption uses a public/private key pair.

**Explanation:** Public-key encryption usually protects a random symmetric session key; symmetric encryption protects the bulk data.

</details>

### 110.3.02 — Which keys are used for encryption and digital signatures?

<details>
<summary>Show answer</summary>

**Answer:** Encrypt for the recipient with their public key; decrypt with their private key. Sign with the sender's private key; verify with their public key.

**Explanation:** A signature provides integrity and evidence of origin if the signing key is trusted. It does not provide confidentiality.

</details>

### 110.3.03 — What is a key fingerprint?

<details>
<summary>Show answer</summary>

**Answer:** A hash-based identifier derived from a public key.

**Explanation:** Verify the full fingerprint through an independent authenticated channel. A matching name or email is insufficient.

</details>

## OpenSSH client usage and configuration

### 110.3.04 — What is SSH and which port does it normally use?

<details>
<summary>Show answer</summary>

**Answer:** Secure Shell provides encrypted remote login, command execution and forwarding, normally over TCP 22.

**Explanation:** Modern OpenSSH uses SSH protocol 2; SSHv1 is obsolete. Server authentication is separate from user authentication.

</details>

### 110.3.05 — Connect to `server.example` as `alice` on port 2222.

<details>
<summary>Show answer</summary>

**Answer:** `ssh -p 2222 alice@server.example`

**Explanation:** `ssh -l alice -p 2222 server.example` is equivalent. The SSH port option is lowercase `-p`.

</details>

### 110.3.06 — How do you execute a single remote command?

<details>
<summary>Show answer</summary>

**Answer:** `ssh alice@server.example 'hostname'`

**Explanation:** Quoting controls local versus remote expansion. SSH normally returns the remote command's exit status, or `255` for an SSH error.

</details>

### 110.3.07 — Where are OpenSSH client and server configurations stored?

<details>
<summary>Show answer</summary>

**Answer:** Client: `~/.ssh/config`, `/etc/ssh/ssh_config`; server: `/etc/ssh/sshd_config`.

**Explanation:** Servers may include `/etc/ssh/sshd_config.d/*.conf`. Client configuration does not configure the daemon.

</details>

### 110.3.08 — How do you define a reusable SSH client profile?

<details>
<summary>Show answer</summary>

**Answer:** In `~/.ssh/config`:

```sshconfig
Host lab
    HostName server.example
    User alice
    Port 2222
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
```

Connect with `ssh lab`.

**Explanation:** For most options SSH takes the first obtained value; put specific Host blocks before broad defaults. IdentityFile can accumulate.

</details>

### 110.3.09 — How do you select an identity file and troubleshoot SSH?

<details>
<summary>Show answer</summary>

**Answer:** `ssh -i ~/.ssh/id_ed25519 alice@server.example`; `ssh -v` (or `-vvv`) enables diagnostics.

**Explanation:** `ssh -G lab` prints effective client settings without connecting.

</details>

## User key authentication and key agents

### 110.3.10 — How do SSH public-key logins work?

<details>
<summary>Show answer</summary>

**Answer:** The client signs authentication data with its private key; the server checks the signature using an authorized public key.

**Explanation:** The private key is not transmitted to the server.

</details>

### 110.3.11 — Generate an Ed25519 SSH key pair.

<details>
<summary>Show answer</summary>

**Answer:** `ssh-keygen -t ed25519 -C 'alice@workstation'`

**Explanation:** Default files: `~/.ssh/id_ed25519` and `~/.ssh/id_ed25519.pub`. Protect the private key with a strong passphrase; avoid overwriting existing keys.

</details>

### 110.3.12 — Which SSH key algorithms and user key filenames are exam-relevant?

<details>
<summary>Show answer</summary>

**Answer:** RSA: `~/.ssh/id_rsa`; DSA: `~/.ssh/id_dsa`; ECDSA: `~/.ssh/id_ecdsa`; Ed25519: `~/.ssh/id_ed25519`. Public files have the `.pub` suffix.

**Explanation:** DSA is obsolete and unsupported by recent OpenSSH versions. RSA keys may use modern RSA-SHA2 signatures; legacy SHA-1 `ssh-rsa` signatures are distinct from RSA keys themselves.

</details>

### 110.3.13 — How do you generate an RSA key with a specified size?

<details>
<summary>Show answer</summary>

**Answer:** `ssh-keygen -t rsa -b 3072`

**Explanation:** Select supported algorithms according to policy; do not generate DSA keys for modern deployments.

</details>

### 110.3.14 — Where is a user's authorized public key stored on an SSH server?

<details>
<summary>Show answer</summary>

**Answer:** `~/.ssh/authorized_keys` in the destination account's home directory.

**Explanation:** Normally one public key per line, optionally with restrictions. `known_hosts` stores server identities instead.

</details>

### 110.3.15 — How do you install a public key on an authorized remote account?

<details>
<summary>Show answer</summary>

**Answer:** `ssh-copy-id -i ~/.ssh/id_ed25519.pub alice@server.example`

**Explanation:** Requires an approved existing authentication method. Only install the public key. Verify key login before changing authentication policy.

</details>

### 110.3.16 — What permissions are recommended for SSH user files?

<details>
<summary>Show answer</summary>

**Answer:** `700` for `~/.ssh`; `600` for private keys, `authorized_keys` and user `config`; public `.pub` files can normally be `644`.

**Explanation:** Correct ownership and home-directory permissions also matter to server `StrictModes`. Never disclose a private key.

</details>

### 110.3.17 — What does `ssh-agent` do?

<details>
<summary>Show answer</summary>

**Answer:** Holds unlocked SSH identities and performs signing operations.

**Explanation:** Start an agent if needed with `eval "$(ssh-agent -s)"`. Many desktop sessions already provide one via `SSH_AUTH_SOCK`.

</details>

### 110.3.18 — How do you add, list and remove SSH agent identities?

<details>
<summary>Show answer</summary>

**Answer:** `ssh-add ~/.ssh/id_ed25519`; `ssh-add -l` lists fingerprints; `ssh-add -L` lists public keys; `ssh-add -d ~/.ssh/id_ed25519` removes one; `ssh-add -D` removes all.

**Explanation:** `ssh-add -t 3600 KEY` limits lifetime to one hour. `ssh-agent -k` terminates the agent identified by the environment.

</details>

### 110.3.19 — How do you change an existing SSH private key's passphrase?

<details>
<summary>Show answer</summary>

**Answer:** `ssh-keygen -p -f ~/.ssh/id_ed25519`

**Explanation:** The public identity is unchanged. For a compromised key, replace the key and remove its old authorization rather than only changing its passphrase.

</details>

### 110.3.20 — Why should SSH agent forwarding be used cautiously?

<details>
<summary>Show answer</summary>

**Answer:** A remote host with access to a forwarded agent socket can request authentication signatures during the session.

**Explanation:** `ssh -A` enables it; `ssh -a` disables it. Keep it off unless necessary. `ssh -J` can avoid forwarding to a jump host.

</details>

## Server host keys and trust

### 110.3.21 — What is the role of SSH server host keys?

<details>
<summary>Show answer</summary>

**Answer:** Authenticate the server during key exchange and help detect impersonation.

**Explanation:** Host keys identify the machine, not the user. Verify the server's identity before trusting a connection.

</details>

### 110.3.22 — Where are SSH server host keys stored?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/ssh/ssh_host_rsa_key`, `/etc/ssh/ssh_host_dsa_key` (legacy), `/etc/ssh/ssh_host_ecdsa_key`, `/etc/ssh/ssh_host_ed25519_key`, with matching `.pub` files.

**Explanation:** Protect host private keys. `sudo ssh-keygen -A` creates missing supported default host keys without overwriting existing ones.

</details>

### 110.3.23 — Where does the client store trusted SSH server keys?

<details>
<summary>Show answer</summary>

**Answer:** `~/.ssh/known_hosts` and typically `/etc/ssh/ssh_known_hosts`.

**Explanation:** Do not confuse these with `~/.ssh/authorized_keys`, which authorizes user login on the destination server.

</details>

### 110.3.24 — How do you display a server host key fingerprint on the server?

<details>
<summary>Show answer</summary>

**Answer:** `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub`

**Explanation:** Compare with the first-connection prompt through a trusted channel. `ssh-keyscan` retrieves host keys but does not authenticate them independently.

</details>

### 110.3.25 — What should you do if a remote host identification has changed?

<details>
<summary>Show answer</summary>

**Answer:** Stop and verify the new key independently. Investigate expected rotation, reinstallation or possible impersonation.

**Explanation:** Only after confirmation, use `ssh-keygen -R server.example` to remove the obsolete entry. For a nondefault port: `ssh-keygen -R '[server.example]:2222'`.

</details>

### 110.3.26 — How do you enforce SSH host-key checking?

<details>
<summary>Show answer</summary>

**Answer:** Set `StrictHostKeyChecking yes` and install a verified known-hosts entry.

**Explanation:** `accept-new` adds unseen keys but rejects changed ones. It does not independently authenticate the first connection. Avoid disabling verification.

</details>

### 110.3.27 — What are basic SSH daemon hardening settings?

<details>
<summary>Show answer</summary>

**Answer:** Review `PermitRootLogin no`, `PubkeyAuthentication yes` and `PasswordAuthentication no`.

**Explanation:** Keyboard-interactive authentication is separate. Verify approved alternate access, check with `sudo sshd -t`, and reload the appropriate `ssh` or `sshd` service. Keep a recovery session open.

</details>

## SSH forwarding and X11

### 110.3.28 — What is SSH local port forwarding?

<details>
<summary>Show answer</summary>

**Answer:** A client-side listener carries connections through SSH to a destination reachable from the server.

**Explanation:** Syntax: `ssh -L [bind_address:]LOCAL_PORT:DEST_HOST:DEST_PORT USER@SERVER`. The destination is interpreted on the server side.

</details>

### 110.3.29 — Create a local-only SSH tunnel to a web service in your authorized lab.

<details>
<summary>Show answer</summary>

**Answer:** `ssh -N -L 127.0.0.1:8080:127.0.0.1:80 alice@server.example`

**Explanation:** Browse to `http://127.0.0.1:8080` on the client; the server connects to its own port 80. `-N` requests no remote command. Loopback binding avoids exposing the listener to the LAN.

</details>

### 110.3.30 — What is remote port forwarding?

<details>
<summary>Show answer</summary>

**Answer:** A server-side listener sends connections through SSH to a destination reachable from the client.

**Explanation:** Authorized lab example: `ssh -N -R 127.0.0.1:8080:127.0.0.1:8000 alice@server.example`. Server policy controls forwarding and nonloopback binds.

</details>

### 110.3.31 — What is dynamic port forwarding?

<details>
<summary>Show answer</summary>

**Answer:** A local SOCKS proxy forwards supported application connections through the SSH server.

**Explanation:** Authorized lab example: `ssh -N -D 127.0.0.1:1080 alice@server.example`. Configure a permitted test application to use that endpoint; respect network policy.

</details>

### 110.3.32 — How do you distinguish `-L`, `-R` and `-D`?

<details>
<summary>Show answer</summary>

**Answer:** `-L`: client-side fixed listener; `-R`: server-side fixed listener; `-D`: client-side SOCKS listener.

**Explanation:** `-f` backgrounds SSH after authentication; `-o ExitOnForwardFailure=yes` detects failure to set up requested forwarding listeners, not every subsequent destination failure.

</details>

### 110.3.33 — How do you enable X11 forwarding?

<details>
<summary>Show answer</summary>

**Answer:** `ssh -X alice@server.example`; the server must permit X11 forwarding and have suitable authentication support.

**Explanation:** `DISPLAY` is set automatically. `ssh -Y` enables trusted forwarding, granting remote clients broader access to the local X server; use only with trusted hosts.

</details>

## GnuPG keys and trust

### 110.3.34 — What are OpenPGP, GnuPG and gpg-agent?

<details>
<summary>Show answer</summary>

**Answer:** OpenPGP is a cryptographic message/key format standard; GnuPG is an implementation; `gpg` is its OpenPGP CLI; `gpg-agent` handles private-key operations and passphrase caching.

**Explanation:** The agent normally starts on demand. It is distinct from `ssh-agent`, although optional SSH-agent support exists.

</details>

### 110.3.35 — Where does GnuPG store its configuration and keys?

<details>
<summary>Show answer</summary>

**Answer:** Normally `~/.gnupg/`, including `gpg.conf`, `gpg-agent.conf`, public-key storage and `private-keys-v1.d/` in modern versions.

**Explanation:** Common public storage: `pubring.kbx` or a keyboxd database; legacy: `pubring.gpg`, `secring.gpg`. `trustdb.gpg` stores trust data where applicable. `GNUPGHOME` or `--homedir` selects a different location.

</details>

### 110.3.36 — How do you generate and list OpenPGP keys?

<details>
<summary>Show answer</summary>

**Answer:** `gpg --full-generate-key` (or `gpg --gen-key`); `gpg --list-keys` lists public keys, `gpg --list-secret-keys` lists secret keys.

**Explanation:** Choose supported algorithms and expiry, protect the key with a strong passphrase and maintain a recovery plan.

</details>

### 110.3.37 — How do you inspect a GPG key fingerprint?

<details>
<summary>Show answer</summary>

**Answer:** `gpg --fingerprint KEYID`

**Explanation:** Compare the full fingerprint independently with the owner. Use verified fingerprints rather than ambiguous short key IDs for sensitive operations.

</details>

### 110.3.38 — How do you export and import GPG public keys?

<details>
<summary>Show answer</summary>

**Answer:** `gpg --armor --export FINGERPRINT > alice-public.asc`; `gpg --import alice-public.asc`.

**Explanation:** ASCII armor is printable text. Importing does not establish trust. Inspect an unimported file with `gpg --show-keys --with-fingerprint alice-public.asc`.

</details>

### 110.3.39 — How do you back up a private GPG key?

<details>
<summary>Show answer</summary>

**Answer:** `gpg --armor --export-secret-keys FINGERPRINT > secret-backup.asc` in a protected directory with restrictive permissions (e.g. `umask 077`).

**Explanation:** Protect the backup offline or with suitable encryption. Never publish it. Some hardware-backed keys cannot be exported. A public-key export cannot recover a private key.

</details>

### 110.3.40 — How do GPG key validity and ownertrust differ?

<details>
<summary>Show answer</summary>

**Answer:** Validity is confidence in a key's identity binding; ownertrust is confidence in its owner as a certifier of other keys.

**Explanation:** Verify fingerprints before certifying keys; `gpg --edit-key FINGERPRINT` provides certification and trust controls.

</details>

### 110.3.41 — How do you prepare and apply a GPG revocation certificate?

<details>
<summary>Show answer</summary>

**Answer:** `gpg --armor --output revoke.asc --gen-revoke FINGERPRINT`; when revocation is necessary, `gpg --import revoke.asc`.

**Explanation:** Modern GnuPG also creates a certificate in `~/.gnupg/openpgp-revocs.d/`. Protect it; distribute the revoked public key to relying parties. Revocation does not erase old encrypted data.

</details>

## GPG encryption and signatures

### 110.3.42 — Encrypt a file for a recipient using a public key.

<details>
<summary>Show answer</summary>

**Answer:** `gpg --output report.txt.gpg --encrypt --recipient FINGERPRINT report.txt`

**Explanation:** The recipient's verified public key must be available. `-e` and `-r` are short forms. Add a second recipient if the sender also needs to decrypt it.

</details>

### 110.3.43 — Decrypt an encrypted file to a specified output.

<details>
<summary>Show answer</summary>

**Answer:** `gpg --output report.txt --decrypt report.txt.gpg`

**Explanation:** `-d` is short for decrypt. Public-key decryption requires the corresponding private key. Protect the resulting plaintext and avoid overwriting important files.

</details>

### 110.3.44 — How do you encrypt a file with a passphrase rather than a recipient key?

<details>
<summary>Show answer</summary>

**Answer:** `gpg --symmetric --output notes.gpg notes.txt`

**Explanation:** Short form: `gpg -c notes.txt`. Use a strong passphrase; decrypt with `gpg --decrypt`.

</details>

### 110.3.45 — How do you create and verify a detached signature?

<details>
<summary>Show answer</summary>

**Answer:** `gpg --armor --detach-sign --output report.txt.sig report.txt`; verify with `gpg --verify report.txt.sig report.txt`.

**Explanation:** The original file remains separate and readable. Verification requires the signer's public key and independent trust in its identity.

</details>

### 110.3.46 — How do `gpg --sign`, `--clearsign` and `--detach-sign` differ?

<details>
<summary>Show answer</summary>

**Answer:** `--sign` creates a signed OpenPGP message; `--clearsign` embeds a signature in readable text; `--detach-sign` creates a separate signature.

**Explanation:** None provides encryption. Use `gpg --verify FILE` or explicitly specify both detached signature and data filenames.

</details>

### 110.3.47 — How do you sign and encrypt in one operation?

<details>
<summary>Show answer</summary>

**Answer:** `gpg --sign --encrypt --recipient RECIPIENT_FINGERPRINT --local-user SENDER_FINGERPRINT --output report.gpg report.txt`

**Explanation:** The recipient decrypts with their private key; verification uses the sender's public key. `--local-user` selects the signing identity.

</details>

### 110.3.48 — What does a successful GPG verification prove?

<details>
<summary>Show answer</summary>

**Answer:** The signature matches the data and the indicated public key.

**Explanation:** Check the exit status and expected signer fingerprint. A good signature does not establish real-world identity without trusted key validation. For automation use `--status-fd` rather than parsing localized messages.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/110-3_DATA_ENCRYPTION.md#1103--securing-data-with-encryption)
