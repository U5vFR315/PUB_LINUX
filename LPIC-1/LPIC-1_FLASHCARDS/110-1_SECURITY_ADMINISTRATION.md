# 110.1 — Perform security administration tasks

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 3 | **Flashcards:** 38

## Contents

- [Privileged file auditing](#privileged-file-auditing)
- [Password and account security](#password-and-account-security)
- [Network exposure and port auditing](#network-exposure-and-port-auditing)
- [Resource limits](#resource-limits)
- [Login and session auditing](#login-and-session-auditing)
- [Sudo and identity switching](#sudo-and-identity-switching)

---

## Privileged file auditing

### 110.1.01 — What are the security effects of SUID and SGID on an executable?

<details>
<summary>Show answer</summary>

**Answer:** SUID changes the effective UID to the file owner; SGID changes the effective GID to the file group.

**Explanation:** A root-owned SUID binary may legitimately need elevated privileges. Unnecessary privileged executables increase the attack surface. Linux ignores these bits on interpreter scripts.

</details>

### 110.1.02 — What octal bits represent SUID, SGID and the sticky bit?

<details>
<summary>Show answer</summary>

**Answer:** `4000`, `2000` and `1000`, respectively.

**Explanation:** `4755` is SUID plus mode `755`; `2755` is SGID plus mode `755`. Lowercase `s` means the corresponding execute bit is set; uppercase `S` means it is not.

</details>

### 110.1.03 — Find all regular SUID files on the root filesystem.

<details>
<summary>Show answer</summary>

**Answer:** `sudo find / -xdev -type f -perm -4000 -print`

**Explanation:** `-perm -4000` requires the SUID bit, regardless of other mode bits. `-xdev` excludes other filesystems; audit each relevant mount separately.

</details>

### 110.1.04 — Find regular files with either SUID or SGID, and distinguish the two search modes.

<details>
<summary>Show answer</summary>

**Answer:** `sudo find / -xdev -type f -perm /6000 -print`

**Explanation:** GNU `find -perm /6000` matches either or both bits; `-perm -6000` requires both. `-perm 6000` matches that exact mode.

</details>

### 110.1.05 — How can you find SUID-root executables specifically?

<details>
<summary>Show answer</summary>

**Answer:** `sudo find / -xdev -type f -user root -perm -4000 -print`

**Explanation:** Review ownership, package provenance, purpose and baseline changes. A SUID-root file is not automatically vulnerable.

</details>

### 110.1.06 — How do you review and remove an unnecessary special bit?

<details>
<summary>Show answer</summary>

**Answer:** Inspect with `stat -c '%A %a %U:%G %n' FILE`; after approval use `chmod u-s FILE` or `chmod g-s FILE`.

**Explanation:** Do not blindly remove special bits from system binaries; legitimate tools may stop working. Investigate unexpected changes and compare with trusted package records.

</details>

### 110.1.07 — Find group- or world-writable regular files in a managed directory.

<details>
<summary>Show answer</summary>

**Answer:** `find /srv -type f -perm /022 -print`

**Explanation:** Review the owner, group, ACLs and intended access. Write access to code used by privileged services is especially sensitive.

</details>

## Password and account security

### 110.1.08 — How does an administrator set a user's password?

<details>
<summary>Show answer</summary>

**Answer:** `sudo passwd alice`

**Explanation:** `passwd` without a username changes the current user's password. Use the interactive prompt rather than exposing credentials in command arguments or shell history.

</details>

### 110.1.09 — How do you lock and unlock password authentication?

<details>
<summary>Show answer</summary>

**Answer:** `sudo passwd -l alice` and `sudo passwd -u alice`; alternatives are `usermod -L alice` and `usermod -U alice`.

**Explanation:** Locking prefixes the password hash with `!`. It does not necessarily block SSH keys, existing sessions or every authentication method.

</details>

### 110.1.10 — What does `passwd -S alice` report?

<details>
<summary>Show answer</summary>

**Answer:** Password status and aging information.

**Explanation:** Common status values: `P` usable password, `L` locked, `NP` no password. `passwd -d` removes the password rather than locking it; passwordless access depends on policy.

</details>

### 110.1.11 — How do you inspect and configure password aging?

<details>
<summary>Show answer</summary>

**Answer:** `sudo chage -l alice`; `sudo chage -m 1 -M 90 -W 14 -I 7 alice`.

**Explanation:** `-m` minimum days, `-M` maximum days, `-W` warning days, `-I` inactivity days after password expiration. Follow the organization's password policy rather than imposing arbitrary rotation.

</details>

### 110.1.12 — How do you force a password change at next login?

<details>
<summary>Show answer</summary>

**Answer:** `sudo chage -d 0 alice` or `sudo passwd -e alice`.

**Explanation:** This expires the password, not the entire account. The login mechanism must support password changes.

</details>

### 110.1.13 — How do you expire an account independently of its password?

<details>
<summary>Show answer</summary>

**Answer:** `sudo chage -E 2027-06-30 alice` or `sudo usermod -e 2027-06-30 alice`.

**Explanation:** `chage -E 1 alice` sets a past expiration date; `chage -E -1 alice` removes expiration. For complete offboarding also revoke alternate credentials and sessions according to policy.

</details>

## Network exposure and port auditing

### 110.1.14 — List listening TCP and UDP sockets numerically, including their processes, with netstat.

<details>
<summary>Show answer</summary>

**Answer:** `sudo netstat -tulnp`

**Explanation:** `-t` TCP, `-u` UDP, `-l` listening, `-n` numeric, `-p` PID/program. The modern equivalent is `sudo ss -tulnp`.

</details>

### 110.1.15 — What does binding to `127.0.0.1:8080` versus `0.0.0.0:8080` mean?

<details>
<summary>Show answer</summary>

**Answer:** Loopback only versus all IPv4 interfaces.

**Explanation:** A wildcard listener is not proof of external reachability: routing, firewall rules and network policy also matter. `[::]` is the IPv6 wildcard and may accept IPv4-mapped connections depending on configuration.

</details>

### 110.1.16 — Find the process listening on TCP port 22 with lsof.

<details>
<summary>Show answer</summary>

**Answer:** `sudo lsof -nP -iTCP:22 -sTCP:LISTEN`

**Explanation:** `-n` skips hostname lookup and `-P` skips service-name lookup. `sudo lsof -nP -iUDP:53` inspects UDP port 53.

</details>

### 110.1.17 — Identify processes using TCP port 8080 with fuser.

<details>
<summary>Show answer</summary>

**Answer:** `sudo fuser -v 8080/tcp`

**Explanation:** `fuser -n tcp 8080` also selects the TCP namespace. `-k` sends signals to matching processes; avoid it during discovery.

</details>

### 110.1.18 — How do you check common TCP ports on your own host using Nmap?

<details>
<summary>Show answer</summary>

**Answer:** `nmap 127.0.0.1`

**Explanation:** By default Nmap checks the 1,000 most common TCP ports. Only scan hosts within an explicitly authorized scope.

</details>

### 110.1.19 — How do you explicitly check a small set of TCP or UDP ports in a local lab?

<details>
<summary>Show answer</summary>

**Answer:** `nmap -sT -p 22,80,443 127.0.0.1`; `sudo nmap -sU -p 53,123 127.0.0.1`.

**Explanation:** `-sT` uses TCP connections; `-sU` checks UDP and usually needs elevated privileges. `-p` selects ports. UDP results may be inconclusive.

</details>

### 110.1.20 — What do Nmap's open, closed and filtered states mean?

<details>
<summary>Show answer</summary>

**Answer:** `open`: a service accepts traffic; `closed`: reachable but no listening service; `filtered`: Nmap cannot determine the state because traffic is blocked or otherwise obstructed.

**Explanation:** `open|filtered` means the scan cannot distinguish those two states. A port state depends on the scan source and method.

</details>

### 110.1.21 — Why compare Nmap with netstat or ss?

<details>
<summary>Show answer</summary>

**Answer:** Socket tools inspect the local kernel; Nmap tests reachability from the scanner's perspective.

**Explanation:** A local audit plus an authorized external check reveals differences caused by binding addresses, firewalls and routing. A port's service label is not proof of the actual application.

</details>

## Resource limits

### 110.1.22 — What is `ulimit` and how do you display current limits?

<details>
<summary>Show answer</summary>

**Answer:** Bash builtin for shell resource limits; `ulimit -a` lists them.

**Explanation:** Limits are inherited by child processes. They are not a system-wide limit for every user or an immediate change to already running services.

</details>

### 110.1.23 — How do soft and hard limits differ?

<details>
<summary>Show answer</summary>

**Answer:** Soft limits are enforced; hard limits bound how far unprivileged processes may raise their soft limits.

**Explanation:** `ulimit -Sa` and `ulimit -Ha` display each set. Raising a hard limit normally requires suitable privilege.

</details>

### 110.1.24 — What do `ulimit -n`, `-u`, `-v` and `-c` control?

<details>
<summary>Show answer</summary>

**Answer:** Open file descriptors, per-user process/thread limit, virtual address space (KiB in Bash), and core dump size.

**Explanation:** `ulimit -Sn 1024` sets the soft descriptor limit in the current shell. On Linux, process limits have privilege exceptions; virtual memory is not the same as physical RAM.

</details>

### 110.1.25 — Where are persistent PAM login limits configured?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/security/limits.conf` and `/etc/security/limits.d/*.conf`.

**Explanation:** Format: `domain type item value`. Domain is a username, `@group`, or `*`; type is `soft`, `hard`, or `-` for both. The login stack must invoke `pam_limits.so`.

</details>

### 110.1.26 — Write persistent soft/hard process limits for a group called operators.

<details>
<summary>Show answer</summary>

**Answer:** `@operators soft nproc 100` and `@operators hard nproc 150` on separate lines in a limits file.

**Explanation:** Other useful items: `nofile` (open descriptors), `as` (address space in KiB), `core` (core size in KiB). Limits apply to new applicable sessions.

</details>

### 110.1.27 — How do you limit the number of simultaneous logins?

<details>
<summary>Show answer</summary>

**Answer:** Add `alice - maxlogins 2` to `/etc/security/limits.conf` or a suitable drop-in.

**Explanation:** `maxlogins` counts logins handled by PAM; it is not a universal connection limit. `maxsyslogins` is system-wide. Root has exceptions.

</details>

### 110.1.28 — Why might a systemd service ignore `/etc/security/limits.conf`?

<details>
<summary>Show answer</summary>

**Answer:** It may not start through a PAM login session.

**Explanation:** Use service settings such as `LimitNOFILE=`, `TasksMax=` and `MemoryMax=` in a systemd override as appropriate. These are complementary modern controls, not equivalent to every `ulimit` setting.

</details>

## Login and session auditing

### 110.1.29 — What does `who` display?

<details>
<summary>Show answer</summary>

**Answer:** Currently recorded login sessions, their terminals, login times and often remote origins.

**Explanation:** `who am i` reports the login associated with the current terminal, when available. Not every process or noninteractive login is recorded.

</details>

### 110.1.30 — What does `w` show beyond `who`?

<details>
<summary>Show answer</summary>

**Answer:** Login sessions, current activity and system load.

**Explanation:** Useful for checking active sessions before maintenance. Displayed activity may be incomplete and is not a full audit trail.

</details>

### 110.1.31 — What does `last` read, and how do you inspect recent sessions?

<details>
<summary>Show answer</summary>

**Answer:** Traditionally `/var/log/wtmp`; use `last -n 10` or `last alice`.

**Explanation:** `last reboot` shows recorded reboots. File format, availability and retention depend on the distribution; newer systems may use different backends.

</details>

### 110.1.32 — How can you review failed logins?

<details>
<summary>Show answer</summary>

**Answer:** On systems with btmp support, `sudo lastb` reads `/var/log/btmp`.

**Explanation:** Also inspect authentication logs or `journalctl -u sshd` (unit name may be `ssh`). Missing records are not proof that no attempts occurred.

</details>

## Sudo and identity switching

### 110.1.33 — How do `su`, `su -` and `sudo` differ?

<details>
<summary>Show answer</summary>

**Answer:** `su alice` switches identity; `su - alice` requests a login environment; `sudo COMMAND` runs an allowed command as another user, normally root.

**Explanation:** By default `su` authenticates using the target account's password, while `sudo` authenticates the invoking user. PAM and sudo policy may change this.

</details>

### 110.1.34 — How do you start a root login shell or run a command as another user?

<details>
<summary>Show answer</summary>

**Answer:** `sudo -i` for a root login shell; `sudo -u alice id` to run `id` as alice.

**Explanation:** `sudo -s` starts a shell without requesting a login environment. Prefer narrowly scoped commands over persistent privileged shells.

</details>

### 110.1.35 — Where is sudo policy configured and how should it be edited?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/sudoers` and included files, commonly `/etc/sudoers.d/`; edit with `sudo visudo` or `sudo visudo -f /etc/sudoers.d/ops`.

**Explanation:** `visudo` locks and syntax-checks the file. `sudo visudo -c` checks the configuration; sudoers files commonly use mode `0440` and root ownership.

</details>

### 110.1.36 — What are the fields of a basic sudoers rule?

<details>
<summary>Show answer</summary>

**Answer:** `USER HOST=(RUNAS_USER:RUNAS_GROUP) COMMANDS`.

**Explanation:** Example: `alice ALL=(root) /usr/bin/systemctl status example.service`. It grants a specific command with specified arguments; verify the actual path and command's security properties.

</details>

### 110.1.37 — How are groups and passwordless commands represented in sudoers?

<details>
<summary>Show answer</summary>

**Answer:** `%group` identifies a Unix group; `NOPASSWD:` removes the password requirement for following command entries.

**Explanation:** `%sudo ALL=(ALL:ALL) ALL` is a common Debian-style broad grant; RHEL often uses `%wheel`. Broad permissions and unsafe commands may undermine least privilege.

</details>

### 110.1.38 — How do you check sudo permissions and invalidate cached credentials?

<details>
<summary>Show answer</summary>

**Answer:** `sudo -l` lists allowed commands; `sudo -k` invalidates the cached timestamp for the current session.

**Explanation:** `sudo -v` refreshes credentials. Before deploying a policy change, validate it and keep an authorized recovery session available.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/110-1_SECURITY_ADMINISTRATION.md#1101--perform-security-administration-tasks)
