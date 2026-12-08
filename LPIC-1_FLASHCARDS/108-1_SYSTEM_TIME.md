# 108.1 — Maintain system time

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 3 | **Flashcards:** 40

## Contents

- [System clock and hardware clock](#system-clock-and-hardware-clock)
- [Setting and displaying time](#setting-and-displaying-time)
- [Timezone configuration](#timezone-configuration)
- [NTP fundamentals and configuration](#ntp-fundamentals-and-configuration)
- [Chrony and systemd time synchronization](#chrony-and-systemd-time-synchronization)

---

## System clock and hardware clock

### 108.1.01 — How does Linux establish and maintain its time from boot onward?

<details>
<summary>Show answer</summary>

**Answer:** The RTC provides initial time; the kernel maintains the system clock; applications format it using a timezone; NTP disciplines the clock.

**Explanation:** Depending on configuration, the kernel or time service updates the RTC. This is not guaranteed on every system.

</details>

### 108.1.02 — What distinguishes the system clock from the hardware clock?

<details>
<summary>Show answer</summary>

**Answer:** The system clock is maintained by the kernel; the real-time clock (RTC, CMOS clock) normally keeps time while powered off.

**Explanation:** `date` reads system time; `sudo hwclock --show` reads RTC time, displayed in local time by default.

</details>

### 108.1.03 — Which clock should use UTC, and what does local time mean?

<details>
<summary>Show answer</summary>

**Answer:** Linux system time is based on the Unix epoch; the RTC should normally be maintained in UTC.

**Explanation:** Local time is a display conversion using timezone rules. POSIX timestamps do not count leap seconds as additional seconds.

</details>

### 108.1.04 — How do you copy system time to the hardware clock?

<details>
<summary>Show answer</summary>

**Answer:** `sudo hwclock --systohc` (or `hwclock -w` as root).

**Explanation:** Direction: system → hardware. The existing RTC timescale setting is used unless overridden.

</details>

### 108.1.05 — How do you set system time from the hardware clock?

<details>
<summary>Show answer</summary>

**Answer:** `sudo hwclock --hctosys` (or `hwclock -s` as root).

**Explanation:** Direction: hardware → system. Intended for early boot; avoid changing the clock this way on a running synchronized system.

</details>

### 108.1.06 — How do you write current system time to the RTC in UTC?

<details>
<summary>Show answer</summary>

**Answer:** `sudo hwclock --systohc --utc`

**Explanation:** `--utc` identifies the RTC timescale; it is recorded in `/etc/adjtime`.

</details>

### 108.1.07 — Why might you run hwclock --systohc after setting time with date?

<details>
<summary>Show answer</summary>

**Answer:** `date -s` changes the system clock, not the RTC directly.

**Explanation:** If the RTC is not updated automatically, the old RTC time may be restored at boot. NTP synchronization may enable periodic RTC updates; do not assume that it always does.

</details>

### 108.1.35 — How do you set only the RTC to a specific date and time?

<details>
<summary>Show answer</summary>

**Answer:** `sudo hwclock --set --date "2026-12-04 10:30:00"`

**Explanation:** The input is interpreted in local time by default and converted to the configured RTC timescale. This does not directly set the system clock.

</details>

### 108.1.37 — What is stored in /etc/adjtime?

<details>
<summary>Show answer</summary>

**Answer:** Hardware clock drift information, calibration timestamps and the RTC timescale (`UTC` or `LOCAL`).

**Explanation:** `hwclock` uses this information to interpret and compensate for RTC drift. `timedatectl set-local-rtc 0` selects UTC on systemd systems.

</details>


---

## Setting and displaying time

### 108.1.08 — How do you manually set the system date and time?

<details>
<summary>Show answer</summary>

**Answer:** `sudo date -s "2026-12-04 10:30:00"`

**Explanation:** GNU `date --set` is equivalent. Coordinate with the time service before changing time; a clock step can disrupt applications and logs.

</details>

### 108.1.09 — What is the difference between date -d and date -s?

<details>
<summary>Show answer</summary>

**Answer:** `-d` parses and displays a supplied date; `-s` changes the system clock.

**Explanation:** Example: `date -d 'tomorrow'` changes nothing. A `+FORMAT` argument controls display.

</details>

### 108.1.10 — How do you display seconds since the Unix epoch?

<details>
<summary>Show answer</summary>

**Answer:** `date +%s`

**Explanation:** The epoch is 1970-01-01 00:00:00 UTC. Useful for comparing timestamps.

</details>

### 108.1.11 — How do you display the current time in UTC?

<details>
<summary>Show answer</summary>

**Answer:** `date -u`

**Explanation:** For an unambiguous UTC timestamp use `date -u '+%Y-%m-%dT%H:%M:%SZ'`.

</details>

### 108.1.12 — How do you manually set time with timedatectl when network synchronization is enabled?

<details>
<summary>Show answer</summary>

**Answer:** Run `sudo timedatectl set-ntp false`, then `sudo timedatectl set-time '2026-12-04 10:45:00'`.

**Explanation:** On supported systemd systems, `set-time` also updates the RTC. Re-enable synchronization with `sudo timedatectl set-ntp true` if appropriate.

</details>

### 108.1.13 — How do you disable or enable automatic time synchronization with timedatectl?

<details>
<summary>Show answer</summary>

**Answer:** `sudo timedatectl set-ntp false` or `sudo timedatectl set-ntp true`.

**Explanation:** Controls synchronization services known to systemd-timedated; support depends on installed units and distribution, not just the daemon's name.

</details>

### 108.1.19 — How do you interpret the output of timedatectl status?

<details>
<summary>Show answer</summary>

**Answer:** `System clock synchronized` reports synchronization state; `NTP service` reports service activation; `RTC in local TZ: no` means the RTC is treated as UTC.

**Explanation:** An active daemon does not prove that the clock is synchronized. Check the daemon's own diagnostics as well.

</details>

### 108.1.38 — How do you convert a Unix timestamp to a readable UTC date?

<details>
<summary>Show answer</summary>

**Answer:** `date -u -d '@0' '+%Y-%m-%d %H:%M:%S %Z'`

**Explanation:** Result: `1970-01-01 00:00:00 UTC`. GNU `date -d @SECONDS` is useful in log analysis.

</details>


---

## Timezone configuration

### 108.1.14 — How do you set the system timezone to Europe/Berlin?

<details>
<summary>Show answer</summary>

**Answer:** `sudo timedatectl set-timezone Europe/Berlin`

**Explanation:** Updates the timezone configuration, normally `/etc/localtime`; the underlying instant is unchanged.

</details>

### 108.1.15 — How do you list supported timezone names?

<details>
<summary>Show answer</summary>

**Answer:** `timedatectl list-timezones`

**Explanation:** For interactive selection use `tzselect`, which does not change the system timezone.

</details>

### 108.1.16 — What is the difference between /etc/localtime and /etc/timezone?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/localtime` supplies the system timezone data, usually via a symlink; `/etc/timezone` is a textual zone name used by some Debian-family tools.

**Explanation:** Changing only the legacy text file does not normally change libc's timezone behavior. It may be absent on newer systems.

</details>

### 108.1.17 — How do you manually configure a timezone using a symbolic link?

<details>
<summary>Show answer</summary>

**Answer:** `sudo ln -sfn /usr/share/zoneinfo/Europe/Berlin /etc/localtime`

**Explanation:** Prefer `timedatectl set-timezone` where available. `TZ` can override the default for an individual process.

</details>

### 108.1.18 — Where are timezone data files stored?

<details>
<summary>Show answer</summary>

**Answer:** `/usr/share/zoneinfo/`

**Explanation:** The `tzdata` package provides binary zone files containing offset and daylight-saving rules.

</details>


---

## NTP fundamentals and configuration

### 108.1.20 — Which transport and port does NTP use?

<details>
<summary>Show answer</summary>

**Answer:** UDP port 123 on the server.

**Explanation:** Clients may use ephemeral source ports. Allow appropriate traffic for the chosen client/server role.

</details>

### 108.1.21 — What is an NTP stratum?

<details>
<summary>Show answer</summary>

**Answer:** A logical distance from a reference clock: stratum 0 is the reference device, stratum 1 is directly synchronized to it, and each NTP hop increases the stratum.

**Explanation:** Stratum 16 indicates unsynchronized time. Lower stratum does not guarantee better accuracy.

</details>

### 108.1.22 — What is the difference between server and pool directives in NTP configuration?

<details>
<summary>Show answer</summary>

**Answer:** `server` declares an individual source; `pool` allows multiple sources resolved from a pool name.

**Explanation:** Example: `pool pool.ntp.org iburst`. `iburst` accelerates initial measurements, not continuous polling.

</details>

### 108.1.23 — Where is classic ntpd configured?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/ntp.conf`

**Explanation:** Debian NTPsec commonly uses `/etc/ntpsec/ntp.conf`. Restart the appropriate service after editing; the unit name varies (`ntpd`, `ntp`, `ntpsec`).

</details>

### 108.1.24 — Where is chronyd configured?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/chrony.conf` on many RPM distributions; `/etc/chrony/chrony.conf` on Debian-family systems.

**Explanation:** Typical client entry: `pool pool.ntp.org iburst`. The service is commonly named `chronyd` or `chrony`.

</details>

### 108.1.25 — What is pool.ntp.org, and why use numbered pool hostnames?

<details>
<summary>Show answer</summary>

**Answer:** A distributed community NTP service; `0.pool.ntp.org` through `3.pool.ntp.org` help select multiple sources.

**Explanation:** DNS returns changing server addresses, not guaranteed distinct hosts on every lookup. Prefer distribution pools where appropriate.

</details>

### 108.1.26 — What is the difference between ntpd and ntpdate?

<details>
<summary>Show answer</summary>

**Answer:** `ntpd` continuously disciplines time; legacy `ntpdate` performs a one-off correction and exits.

**Explanation:** Avoid competing clock setters. `ntpdate` may conflict with an existing daemon's UDP socket; it is deprecated or absent on modern distributions.

</details>

### 108.1.27 — How do you perform a one-time synchronization using legacy ntpdate?

<details>
<summary>Show answer</summary>

**Answer:** `sudo ntpdate pool.ntp.org`

**Explanation:** If a running service conflicts, stop it first and restore it afterward. Modern alternatives include chrony or an implementation-specific `ntpd -q` invocation.

</details>

### 108.1.28 — What does ntpq -p show, and what does an asterisk mean?

<details>
<summary>Show answer</summary>

**Answer:** NTP peers, stratum, reachability, delay, offset and jitter; `*` marks the selected system peer and `+` a usable candidate.

**Explanation:** `reach` is octal; `377` means the last eight polls succeeded. `ntpq` queries the daemon rather than setting time.

</details>

### 108.1.36 — What are offset, delay and jitter in NTP?

<details>
<summary>Show answer</summary>

**Answer:** Offset is estimated time difference, delay is network round-trip time, and jitter measures variation in timing estimates.

**Explanation:** Small offsets can be corrected gradually (slewing); large corrections may be stepped. Exact units depend on the command.

</details>

### 108.1.39 — How do you configure chrony to serve time to an internal subnet?

<details>
<summary>Show answer</summary>

**Answer:** Add `allow 192.0.2.0/24` to chrony configuration (replace with the actual authorized subnet), then restart the chrony service.

**Explanation:** Configure upstream sources, restrict inbound UDP 123 and verify synchronization. Do not expose an unrestricted server unnecessarily.

</details>


---

## Chrony and systemd time synchronization

### 108.1.29 — How do chronyd and chronyc differ?

<details>
<summary>Show answer</summary>

**Answer:** `chronyd` is the NTP daemon; `chronyc` is its monitoring and control client.

**Explanation:** The daemon may also serve NTP clients when configured to allow them.

</details>

### 108.1.30 — How do you check chrony's clock synchronization status?

<details>
<summary>Show answer</summary>

**Answer:** `chronyc tracking`

**Explanation:** Shows reference ID, local stratum, remaining system-clock correction, offsets and leap status. `Not synchronised` requires investigation.

</details>

### 108.1.31 — How do you list chrony's time sources?

<details>
<summary>Show answer</summary>

**Answer:** `chronyc sources -v` (or `chronyc sources`).

**Explanation:** `^*` = selected server; `^+` = combined source; `^?` = not currently selectable. `-v` explains the columns.

</details>

### 108.1.32 — How do you force chrony to apply its remaining correction immediately?

<details>
<summary>Show answer</summary>

**Answer:** `sudo chronyc makestep`

**Explanation:** This can step the clock while chronyd is running; it does not itself guarantee a fresh successful NTP measurement. Avoid unnecessary time jumps in production.

</details>

### 108.1.33 — What is systemd-timesyncd?

<details>
<summary>Show answer</summary>

**Answer:** A lightweight SNTP client that synchronizes local time; it does not act as a general NTP server.

**Explanation:** Configuration: `/etc/systemd/timesyncd.conf` and drop-ins. `timedatectl` is a management client, not the synchronization daemon.

</details>

### 108.1.34 — Which time services are commonly used by Debian and Red Hat systems?

<details>
<summary>Show answer</summary>

**Answer:** Debian commonly uses systemd-timesyncd or chrony; current RHEL-family systems commonly use chrony.

**Explanation:** Legacy ntpd/NTPsec may be present elsewhere. Verify the installed service rather than assuming a distribution default.

</details>

### 108.1.40 — How do you check systemd-timesyncd's current server and synchronization details?

<details>
<summary>Show answer</summary>

**Answer:** `timedatectl timesync-status`

**Explanation:** Use `systemctl status systemd-timesyncd` and `journalctl -u systemd-timesyncd` for diagnostics. `timesync-status` is specific to timesyncd, not chrony.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/108-1_SYSTEM_TIME.md#1081--maintain-system-time)
