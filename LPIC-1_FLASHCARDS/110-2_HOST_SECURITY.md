# 110.2 — Setup host security

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 3 | **Flashcards:** 28

## Contents

- [Shadow passwords and login restrictions](#shadow-passwords-and-login-restrictions)
- [Reducing exposed services](#reducing-exposed-services)
- [Legacy superservers](#legacy-superservers)
- [TCP wrappers and access control](#tcp-wrappers-and-access-control)

---

## Shadow passwords and login restrictions

### 110.2.01 — Why are password hashes stored in `/etc/shadow` instead of `/etc/passwd`?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/passwd` must be readable for account and UID lookups; `/etc/shadow` restricts access to password hashes and aging data.

**Explanation:** Typical shadow permissions are `0600 root:root` or `0640 root:shadow`, depending on the distribution. A stolen hash may be attacked offline.

</details>

### 110.2.02 — What does `x` in the password field of `/etc/passwd` mean?

<details>
<summary>Show answer</summary>

**Answer:** The password information is stored separately, normally in `/etc/shadow`.

**Explanation:** The seven passwd fields are login, password placeholder, UID, primary GID, GECOS, home and shell.

</details>

### 110.2.03 — What are the nine fields in `/etc/shadow`?

<details>
<summary>Show answer</summary>

**Answer:** Login, password hash, last change, minimum age, maximum age, warning period, inactivity period, account expiration, reserved.

**Explanation:** Date fields use days since 1970-01-01. Use `passwd` and `chage` rather than editing password records manually.

</details>

### 110.2.04 — What do `!`, `*` and an empty shadow password field indicate?

<details>
<summary>Show answer</summary>

**Answer:** `!` at the start marks a locked password; `*` is not a valid usable password hash; an empty field means no password is set.

**Explanation:** Empty passwords may be accepted only if authentication policy permits them. Password locking alone does not necessarily block other authentication methods.

</details>

### 110.2.05 — Why do modern password hashes include a salt and a cost parameter?

<details>
<summary>Show answer</summary>

**Answer:** A salt makes equal passwords produce different hashes; a work factor makes each guessing attempt more expensive.

**Explanation:** Modern distributions may use yescrypt (`$y$`) or SHA-512 crypt (`$6$`). Hashing is not reversible encryption. Never share real shadow entries.

</details>

### 110.2.06 — What are `pwconv` and `pwunconv` used for?

<details>
<summary>Show answer</summary>

**Answer:** `pwconv` converts local password records to shadow storage; `pwunconv` reverses the conversion.

**Explanation:** These are legacy administrative tools. Reverting to publicly readable password hashes is unsafe and normally unnecessary.

</details>

### 110.2.07 — What is the effect of `/etc/nologin`?

<details>
<summary>Show answer</summary>

**Answer:** It prevents new non-root logins through programs that honor the file, such as a login stack using `pam_nologin`.

**Explanation:** The file can contain a maintenance message. Remove it after maintenance; `/run/nologin` is a runtime equivalent used by systemd. It does not terminate existing sessions.

</details>

### 110.2.08 — How does `/etc/nologin` differ from `/usr/sbin/nologin`?

<details>
<summary>Show answer</summary>

**Answer:** The file is a system-wide login restriction; the executable is an individual account's noninteractive login shell.

**Explanation:** `/sbin/nologin` is another common path. Neither replaces full credential revocation or service-specific authorization.

</details>

## Reducing exposed services

### 110.2.09 — What is a basic workflow for reducing the host attack surface?

<details>
<summary>Show answer</summary>

**Answer:** Inventory listeners and running services, identify owners and dependencies, disable unnecessary services, then verify the result.

**Explanation:** Apply changes according to local policy and preserve required administrative access. Use `ss -tulnp`, `systemctl` and authorized connectivity checks.

</details>

### 110.2.10 — List running services and enabled service unit files on a systemd host.

<details>
<summary>Show answer</summary>

**Answer:** `systemctl list-units --type=service --state=running` and `systemctl list-unit-files --type=service --state=enabled`.

**Explanation:** Running and enabled are different states. Some units are activated by dependencies, sockets or timers rather than being enabled directly.

</details>

### 110.2.11 — What is the difference between stopping, disabling and masking a service?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl stop NAME.service` stops it now; `disable` removes enablement links; `mask` blocks unit activation.

**Explanation:** `disable` does not stop a running service unless combined with `--now`. A disabled unit may still be started manually or by a dependency.

</details>

### 110.2.12 — How do you stop and disable a confirmed unnecessary service?

<details>
<summary>Show answer</summary>

**Answer:** `sudo systemctl disable --now example.service`

**Explanation:** Replace the illustrative unit name with the verified service. Check dependencies and validate the resulting listeners before and after the change.

</details>

### 110.2.13 — What does `systemctl mask --now example.service` do?

<details>
<summary>Show answer</summary>

**Answer:** Stops the unit and prevents normal activation by linking its unit name to `/dev/null`.

**Explanation:** `systemctl unmask example.service` removes the mask, but does not automatically start or enable it. Mask only when justified by policy.

</details>

### 110.2.14 — What is a systemd socket unit?

<details>
<summary>Show answer</summary>

**Answer:** A `.socket` unit opens a listening endpoint and can start the associated service when traffic arrives.

**Explanation:** A service may be inactive while its socket remains open. `ListenStream=` is commonly TCP or a Unix stream socket; `ListenDatagram=` is commonly UDP or a Unix datagram socket.

</details>

### 110.2.15 — How do you identify and disable unused socket-activated services?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl list-sockets --all`; inspect with `systemctl status NAME.socket`. Stop and disable the relevant socket and associated service if appropriate.

**Explanation:** Example: `sudo systemctl disable --now example.socket example.service`. Confirm with `ss -tulnp`. Stopping only the service may allow it to restart on demand.

</details>

### 110.2.16 — What does `/etc/inittab` control on a traditional SysVinit system?

<details>
<summary>Show answer</summary>

**Answer:** Init actions and runlevel behavior, such as the default runlevel and respawning terminal login processes.

**Explanation:** Example: `id:3:initdefault:` selects runlevel 3 on a compatible system. Modern systemd systems use targets and units instead.

</details>

### 110.2.17 — Where are legacy SysVinit service scripts stored, and how are they managed?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/init.d/`; example `sudo /etc/init.d/example stop` or `sudo service example stop`.

**Explanation:** For persistent disablement, Debian traditionally uses `update-rc.d example disable`; Red Hat uses `chkconfig example off` on older systems. Stopping alone is temporary.

</details>

## Legacy superservers

### 110.2.18 — What are inetd and xinetd?

<details>
<summary>Show answer</summary>

**Answer:** Superservers that listen on behalf of configured network services and launch the corresponding server on demand.

**Explanation:** Unlike a standalone daemon, the superserver can own the listening socket. xinetd adds service-specific access and resource controls. Both are legacy; systemd socket activation is a modern alternative.

</details>

### 110.2.19 — Where are inetd and xinetd configured?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/inetd.conf` for traditional inetd; `/etc/xinetd.conf` and typically `/etc/xinetd.d/` for xinetd.

**Explanation:** The main xinetd file commonly includes the service-specific directory with `includedir /etc/xinetd.d`.

</details>

### 110.2.20 — How do you disable an individual xinetd-managed service?

<details>
<summary>Show answer</summary>

**Answer:** Set `disable = yes` in its service definition under `/etc/xinetd.d/`, then reload or restart xinetd as supported.

**Explanation:** `disable = no` enables it. Verify the port is no longer listening. Disabling xinetd itself affects every service it manages.

</details>

### 110.2.21 — What do `only_from` and `no_access` mean in xinetd?

<details>
<summary>Show answer</summary>

**Answer:** `only_from` identifies permitted clients; `no_access` identifies denied clients.

**Explanation:** Example: `only_from = 192.0.2.0/24` restricts a lab service to that network. If both are used, xinetd applies its matching rules. These are service-level controls, not packet filtering.

</details>

## TCP wrappers and access control

### 110.2.22 — What are TCP wrappers and their two configuration files?

<details>
<summary>Show answer</summary>

**Answer:** A legacy host-based access-control mechanism for compatible network daemons, using `/etc/hosts.allow` and `/etc/hosts.deny`.

**Explanation:** A daemon must use `libwrap` or run through `tcpd` for these rules to have an effect. They are not a system-wide firewall.

</details>

### 110.2.23 — In what order are basic TCP wrapper rules evaluated?

<details>
<summary>Show answer</summary>

**Answer:** First matching entry in `/etc/hosts.allow` permits access; otherwise a match in `/etc/hosts.deny` denies it; otherwise access is permitted.

**Explanation:** Rules in each file are evaluated in order. With the standard two-file syntax, an allow match wins over a deny match.

</details>

### 110.2.24 — What is the basic TCP wrapper rule syntax?

<details>
<summary>Show answer</summary>

**Answer:** `daemon_list : client_list` with optional extensions.

**Explanation:** For example, `in.telnetd : 192.0.2.` matches clients in that IPv4 prefix for the wrapped daemon named `in.telnetd`. `ALL` is a wildcard. Actual daemon names depend on the implementation.

</details>

### 110.2.25 — How do you implement an allowlist for a legacy wrapped service?

<details>
<summary>Show answer</summary>

**Answer:** In `/etc/hosts.allow`: `in.telnetd : 192.0.2.`; in `/etc/hosts.deny`: `in.telnetd : ALL`.

**Explanation:** This is an exam example only, not a recommendation to deploy Telnet. `ALL : ALL` in hosts.deny denies every wrapped daemon not explicitly allowed, so review existing access first.

</details>

### 110.2.26 — What does `ALL EXCEPT 192.0.2.10` mean in a TCP wrapper client list?

<details>
<summary>Show answer</summary>

**Answer:** Match all clients except `192.0.2.10`.

**Explanation:** The `EXCEPT` operator excludes matching entries from the preceding list. Know the difference between a rule match and the overall allow/deny decision.

</details>

### 110.2.27 — How can you check a legacy TCP wrappers configuration?

<details>
<summary>Show answer</summary>

**Answer:** `tcpdchk` checks configuration consistency; `tcpdmatch in.telnetd 192.0.2.10` predicts a rule decision.

**Explanation:** These tools may not be installed. Verify that the actual daemon supports wrappers; a correct rule is useless if the service ignores it.

</details>

### 110.2.28 — Do `/etc/hosts.allow` and `/etc/hosts.deny` protect every modern Linux service?

<details>
<summary>Show answer</summary>

**Answer:** No. Many current daemons, including modern OpenSSH, no longer support TCP wrappers.

**Explanation:** Use supported service access controls and a host firewall such as nftables or firewalld. TCP wrappers remain an LPIC-1 legacy topic, not a recommended modern security baseline.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/110-2_HOST_SECURITY.md#1102--setup-host-security)
