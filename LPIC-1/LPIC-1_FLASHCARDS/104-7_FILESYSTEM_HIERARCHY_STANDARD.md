# 104.7 — Find system files and place files in the correct location

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 2 | **Flashcards:** 38

## Contents

- [Filesystem hierarchy fundamentals](#filesystem-hierarchy-fundamentals)
- [Placing software and service data](#placing-software-and-service-data)
- [Variable data and mount locations](#variable-data-and-mount-locations)
- [Finding files with find](#finding-files-with-find)
- [Indexed searches with locate and updatedb](#indexed-searches-with-locate-and-updatedb)
- [Finding commands and documentation](#finding-commands-and-documentation)

---

## Filesystem hierarchy fundamentals

### 104.7.01 — What is the Filesystem Hierarchy Standard (FHS)?

<details>
<summary>Show answer</summary>

**Answer:** A specification of directory locations and their intended contents in Unix-like systems. FHS 3.0 is the established Linux standard.

**Explanation:** It promotes predictable file placement across distributions; actual layouts may differ.

</details>

### 104.7.02 — What distinguishes `/etc`, `/usr` and `/var`?

<details>
<summary>Show answer</summary>

**Answer:** `/etc`: host-specific configuration; `/usr`: installed programs and shareable, mostly read-only data; `/var`: variable data generated during operation.

**Explanation:** Examples: `/etc/passwd`, `/usr/bin/ls`, `/var/log`.

**Exam Tip:** Host-specific system configuration = `/etc`.

</details>

### 104.7.03 — How does the FHS classify data as static, variable, shareable or unshareable?

<details>
<summary>Show answer</summary>

**Answer:** Static data changes mainly through administrative action; variable data changes during normal use. Shareable data can be shared across hosts; unshareable data is host-specific.

**Explanation:** Typical examples: `/usr` (static/shareable), `/etc` (static/unshareable), `/var/mail` (variable/shareable), `/run` (variable/host-specific). Classification concerns intended use, not filesystem permissions.

</details>

### 104.7.04 — What is the traditional distinction between `/bin` and `/sbin`?

<details>
<summary>Show answer</summary>

**Answer:** `/bin` contains essential user commands; `/sbin` contains essential system administration commands.

**Explanation:** Examples: `ls`, `cp` versus `fdisk`, `mkfs`. On merged-usr systems these paths commonly link to `/usr/bin` and `/usr/sbin`; some distributions also merge the bin/sbin distinction.

</details>

### 104.7.05 — What is the difference between `/`, `/root` and `/home`?

<details>
<summary>Show answer</summary>

**Answer:** `/` is the root of the filesystem tree; `/root` is the conventional root account home; `/home` holds ordinary users' home directories.

**Explanation:** Home directories can be configured elsewhere.

</details>

### 104.7.06 — Where do boot files, device nodes and service data belong?

<details>
<summary>Show answer</summary>

**Answer:** `/boot`: bootloader files, kernel and commonly initramfs; `/dev`: device nodes; `/srv`: data supplied by services on this system.

**Explanation:** Examples: `/boot/vmlinuz-*`, `/dev/null`, `/srv/ftp`.

</details>

### 104.7.07 — What are `/proc` and `/sys`?

<details>
<summary>Show answer</summary>

**Answer:** Virtual kernel interfaces: `/proc` exposes process information and kernel parameters; `/sys` exposes kernel objects such as devices, drivers and buses.

**Explanation:** `cat /proc/sys/kernel/hostname` reads a kernel value. These files are not ordinary persistent disk files.

</details>

### 104.7.08 — Where are essential shared libraries and loadable kernel modules located?

<details>
<summary>Show answer</summary>

**Answer:** Traditionally `/lib` (and architecture-specific variants such as `/lib64`); kernel modules are under `/lib/modules/$(uname -r)`.

**Explanation:** On merged-usr systems `/lib` commonly points to `/usr/lib`. The kernel image is typically under `/boot`.

</details>

### 104.7.09 — How does `/dev` differ from `/sys` and `/media`?

<details>
<summary>Show answer</summary>

**Answer:** `/dev` contains device nodes, `/sys` describes devices and other kernel objects, and `/media` is for mounted removable filesystems.

**Explanation:** `/dev/sdb1` is a block device, not a directory containing its files; mount the filesystem to access them.

</details>

---

## Placing software and service data

### 104.7.10 — Where should locally installed software and self-contained add-on packages go?

<details>
<summary>Show answer</summary>

**Answer:** `/usr/local` for software installed locally by the administrator; `/opt/<package>` for add-on packages.

**Explanation:** The FHS reserves `/usr/local` for local administration rather than distribution-managed files.

</details>

### 104.7.11 — Where should an administrator install a locally written command for all users?

<details>
<summary>Show answer</summary>

**Answer:** `/usr/local/bin`

**Explanation:** Use `/usr/local/sbin` for local administration commands. Whether the directory is on `PATH` depends on configuration.

</details>

### 104.7.12 — What belongs in `/usr/bin`, `/usr/sbin`, `/usr/lib`, `/usr/include` and `/usr/share`?

<details>
<summary>Show answer</summary>

**Answer:**

- `/usr/bin`: user commands.
- `/usr/sbin`: nonessential system administration commands (traditional layout).
- `/usr/lib`: libraries and architecture-dependent support files.
- `/usr/include`: C header files.
- `/usr/share`: architecture-independent data.

**Explanation:** Merged-usr systems also store formerly essential `/bin` and `/sbin` files under `/usr`.

</details>

### 104.7.13 — Where should configuration and variable data for an add-on package in `/opt/acme` go?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/opt/acme` for host-specific configuration; `/var/opt/acme` for variable data.

**Explanation:** Static package files reside in `/opt/acme` under the FHS.

</details>

### 104.7.14 — Where are manual pages and package documentation normally installed?

<details>
<summary>Show answer</summary>

**Answer:** `/usr/share/man` for man pages; `/usr/share/doc` for package documentation.

**Explanation:** `whereis -m passwd` locates manual pages. Locally installed man pages may be in `/usr/local/share/man`.

</details>

### 104.7.15 — What distinguishes `/srv` from `/var/lib`?

<details>
<summary>Show answer</summary>

**Answer:** `/srv` holds data offered by services; `/var/lib` holds persistent application state.

**Explanation:** For example, `/srv/ftp` versus `/var/lib/dpkg`. Actual service defaults may differ, such as `/var/www/html` for web content.

</details>

---

## Variable data and mount locations

### 104.7.16 — Where are system log files normally stored?

<details>
<summary>Show answer</summary>

**Answer:** `/var/log`

**Explanation:** Examples include `/var/log/syslog` on systems configured to create it, and persistent systemd journals under `/var/log/journal`. Volatile journals may be under `/run/log/journal`.

</details>

### 104.7.17 — What distinguishes `/tmp`, `/var/tmp` and `/run`?

<details>
<summary>Show answer</summary>

**Answer:** `/tmp`: temporary files, no reboot persistence guarantee; `/var/tmp`: temporary files intended to survive reboots; `/run`: runtime state cleared at boot.

**Explanation:** PID files and runtime sockets belong in `/run`. `/var/run` is commonly a compatibility link. Temporary files can still be cleaned by policy.

**Exam Tip:** `/var/tmp` survives reboot; `/run` does not.

</details>

### 104.7.18 — What distinguishes `/media` from `/mnt`?

<details>
<summary>Show answer</summary>

**Answer:** `/media`: mount points for removable media; `/mnt`: temporary mounts by administrators.

**Explanation:** Desktop automounters may use `/media/USER/LABEL` or `/run/media/USER/LABEL`, depending on the distribution and configuration.

</details>

### 104.7.19 — What belongs in `/var/spool`, `/var/cache` and `/var/lib`?

<details>
<summary>Show answer</summary>

**Answer:** `/var/spool`: queued work; `/var/cache`: regenerable cached data; `/var/lib`: persistent application state.

**Explanation:** Examples: print queues, package caches, package databases. Use application-supported cleanup methods; do not indiscriminately delete these directories. Other FHS paths include `/var/mail` (mailboxes), `/var/lock` (locks; often links to `/run/lock`) and `/var/local` (variable data for `/usr/local`).

</details>

---

## Finding files with find

### 104.7.20 — How do you find regular files under `/home` owned by user `alex`?

<details>
<summary>Show answer</summary>

**Answer:** `find /home -type f -user alex`

**Explanation:** `-group project` selects by group. Without `-type f`, other file types also match; use `-uid` or `-gid` for numeric IDs.

</details>

### 104.7.21 — What is the difference between `-perm 644`, `-perm -644` and `-perm /022`?

<details>
<summary>Show answer</summary>

**Answer:** `-perm 644`: exact mode; `-perm -644`: all specified bits set; `-perm /022`: at least one specified bit set.

**Explanation:** `-perm -644` also matches mode `755`. `-perm /022` finds entries writable by group or others according to mode bits, not effective ACL access.

**Exam Tip:** Exact / all bits / any bit. `/MODE` is a GNU find extension.

</details>

### 104.7.22 — How do you find regular files with SUID set?

<details>
<summary>Show answer</summary>

**Answer:** `sudo find / -type f -perm -4000`

**Explanation:** For a single filesystem: `sudo find / -xdev -type f -perm -4000`. To find SUID or SGID files, use `-perm /6000`. Review findings as part of permission auditing.

**Exam Tip:** `-perm -4000` tests SUID; `-perm -6000` requires both bits.

</details>

### 104.7.23 — What does `find -xdev` do?

<details>
<summary>Show answer</summary>

**Answer:** It prevents descent into directories on other filesystems (device IDs). `-mount` is a synonym.

**Explanation:** `find / -xdev` can omit separate `/home` and `/var` filesystems. Supply them as additional starting paths if required. Bind mounts on the same filesystem are not necessarily excluded.

</details>

### 104.7.24 — How do you find regular configuration files by name, ignoring case?

<details>
<summary>Show answer</summary>

**Answer:** `find /etc -type f -iname '*.conf'`

**Explanation:** `-name` is case-sensitive; `-iname` ignores case. Quote wildcards to prevent shell expansion. `-type d` selects directories.

</details>

### 104.7.25 — How do you find log files larger than 100 MiB, modified within the last seven 24-hour periods?

<details>
<summary>Show answer</summary>

**Answer:** `find /var/log -type f -name '*.log' -size +100M -mtime -7`

**Explanation:** `-size +100M` matches sizes above 100 MiB; `-mtime -7` uses rounded-down 24-hour periods. Tests are combined with implicit AND. `-mmin` uses minutes.

</details>

---

## Indexed searches with locate and updatedb

### 104.7.26 — How does `locate` differ from `find`?

<details>
<summary>Show answer</summary>

**Answer:** `locate` searches a filename index; `find` traverses the filesystem live.

**Explanation:** `locate` is fast but can miss new or excluded files and show deleted paths. `find` can filter by metadata such as size, time and ownership.

</details>

### 104.7.27 — How do you refresh the system-wide locate database?

<details>
<summary>Show answer</summary>

**Answer:** `sudo updatedb`

**Explanation:** The usual system database needs appropriate privileges. Automatic updates are commonly scheduled daily via a timer or cron; frequency varies. Private indexes can be created without root where supported.

</details>

### 104.7.28 — Why might `locate` miss a newly created file?

<details>
<summary>Show answer</summary>

**Answer:** The index may be stale, the file may be in an excluded path, or visibility restrictions may hide it.

**Explanation:** Refresh using `sudo updatedb` if appropriate, inspect `/etc/updatedb.conf`, or search directly with `find`. Modern plocate/mlocate normally restrict results according to directory visibility.

</details>

### 104.7.29 — Which four settings control exclusions in `/etc/updatedb.conf`?

<details>
<summary>Show answer</summary>

**Answer:**

- `PRUNEFS`: filesystem types.
- `PRUNEPATHS`: full directory paths.
- `PRUNENAMES`: directory basenames, e.g. `.git`.
- `PRUNE_BIND_MOUNTS`: whether to skip bind mounts (`yes`/`no`).

**Explanation:** With plocate/mlocate, excluded directories themselves may still appear in the index; their contents are skipped. Changes apply when the database is updated.

</details>

### 104.7.30 — Which configuration file controls the paths and filesystem types indexed by updatedb?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/updatedb.conf` (common for plocate and mlocate).

**Explanation:** Example: `PRUNEPATHS="/tmp /var/spool /media"`. Do not replace existing exclusions unintentionally; check `man 5 updatedb.conf`.

</details>

### 104.7.31 — How do you search the locate database for `readme`, ignoring case?

<details>
<summary>Show answer</summary>

**Answer:** `locate -i readme`

**Explanation:** By default the pattern is case-sensitive.

</details>

### 104.7.32 — What do `locate -e` and `locate -c` do?

<details>
<summary>Show answer</summary>

**Answer:** `-e` restricts results to entries still present; `-c` counts matching entries instead of printing each path.

**Explanation:** `-e` removes stale deleted-path results but cannot find new files missing from the index. Symlink existence handling varies by implementation.

</details>

### 104.7.33 — Where are locate databases commonly stored?

<details>
<summary>Show answer</summary>

**Answer:** plocate: `/var/lib/plocate/plocate.db`; mlocate: `/var/lib/mlocate/mlocate.db`.

**Explanation:** Database paths depend on the implementation and configuration. `locate -d DATABASE` selects an alternative database where supported.

</details>

### 104.7.34 — How do you restrict a locate search to the basename rather than the complete path?

<details>
<summary>Show answer</summary>

**Answer:** `locate -b readme`

**Explanation:** Matches only the final path component while still printing complete paths; parent-directory names do not contribute to the match.

</details>

---

## Finding commands and documentation

### 104.7.35 — What distinguishes `which`, `type` and `whereis`?

<details>
<summary>Show answer</summary>

**Answer:** `which`: executable paths in `PATH`; `type`: how the current shell interprets a name; `whereis`: binaries, source files and man pages in known locations.

**Explanation:** `type cd` reports a shell builtin in Bash; an ordinary external `which cd` normally finds nothing. `whereis` is not a full filesystem search.

</details>

### 104.7.36 — How do you use whereis to locate only man pages, binaries or source files?

<details>
<summary>Show answer</summary>

**Answer:** `whereis -m passwd` (manuals), `whereis -b passwd` (binaries), `whereis -s passwd` (sources).

**Explanation:** `whereis passwd` searches all these categories. Results can include associated files such as `/etc/passwd`; do not treat `-b` as a guarantee of executable files.

</details>

### 104.7.37 — How do you list all PATH matches for `passwd` rather than only the first?

<details>
<summary>Show answer</summary>

**Answer:** `which -a passwd`

**Explanation:** In Bash, `type -a passwd` also reports shell aliases, functions or builtins where applicable. Merged-usr paths may identify the same underlying file.

</details>

### 104.7.38 — What does `type -t` output in Bash?

<details>
<summary>Show answer</summary>

**Answer:** One classification: `alias`, `keyword`, `function`, `builtin` or `file`.

**Explanation:** Examples: `type -t cd` → `builtin`; `type -t passwd` → `file` (if installed). An unknown name produces no classification and a nonzero status.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/104-7_FILESYSTEM_HIERARCHY_STANDARD.md#1047--find-system-files-and-place-files-in-the-correct-location)
