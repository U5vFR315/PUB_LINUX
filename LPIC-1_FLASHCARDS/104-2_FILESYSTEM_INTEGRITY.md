# 104.2 — Maintain the integrity of filesystems

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 2 | **Flashcards:** 38

## Contents

- [Disk space and inode monitoring](#disk-space-and-inode-monitoring)
- [Filesystem checking and ext repair](#filesystem-checking-and-ext-repair)
- [Ext filesystem parameters and recovery](#ext-filesystem-parameters-and-recovery)
- [XFS inspection, repair and defragmentation](#xfs-inspection-repair-and-defragmentation)
- [Tool selection](#tool-selection)

---

## Disk space and inode monitoring

### 104.2.01 — What does `df` report, and how do you inspect the filesystem containing a specific path?

<details>
<summary>Show answer</summary>

**Answer:** `df` reports filesystem capacity, used and available blocks, usage percentage and mount points. Use `df -h /boot` for the filesystem containing `/boot`.

**Explanation:** GNU `df` normally uses 1 KiB units; `-h` uses readable binary units and `-H` uses decimal units. A path need not be a mount point.

</details>

### 104.2.02 — Why can ext4 Size exceed Used plus Avail?

<details>
<summary>Show answer</summary>

**Answer:** Reserved blocks are excluded from space available to ordinary users.

**Explanation:** The traditional creation default is 5%, but it is configurable. Rounding can also affect displayed totals. Reserved space can help privileged services continue writing.

</details>

### 104.2.03 — How do you list filesystem usage and types in human-readable units, excluding tmpfs?

<details>
<summary>Show answer</summary>

**Answer:** `df -hT -x tmpfs`

**Explanation:** `-T` displays the type, `-t ext4` selects ext4, and `-x tmpfs` excludes tmpfs.

</details>

### 104.2.04 — Why can ext4 run out of inodes before running out of data blocks?

<details>
<summary>Show answer</summary>

**Answer:** Ext filesystems allocate inode tables at creation; many small files can exhaust them.

**Explanation:** Inode density is configurable with `mke2fs`; filesystem growth can add inodes. XFS allocates inodes dynamically, subject to limits. Hard links share an inode.

</details>

### 104.2.05 — How do you check inode usage for the filesystem containing `/home`?

<details>
<summary>Show answer</summary>

**Answer:** `df -i /home`

**Explanation:** `Inodes`, `IUsed`, `IFree` and `IUse%` show total, used, free and percentage used.

</details>

### 104.2.06 — What should you check when a write fails with “No space left on device” but `df -h` shows free space?

<details>
<summary>Show answer</summary>

**Answer:** `df -i` — check for inode exhaustion.

**Explanation:** If `IFree` is zero, new files may fail even when data blocks are available. If inodes are available, investigate other filesystem allocation limits. Do not delete files indiscriminately.

</details>

### 104.2.07 — What is the difference between `df` and `du`?

<details>
<summary>Show answer</summary>

**Answer:** `df` reports filesystem-wide allocation; `du` estimates space occupied by reachable files and directories.

**Explanation:** `du` normally measures allocated blocks rather than logical file length. `du --apparent-size` measures logical size; sparse files can show a large difference.

</details>

### 104.2.08 — How do you display only the total disk usage of `/usr/share/doc` in readable units?

<details>
<summary>Show answer</summary>

**Answer:** `du -sh /usr/share/doc`

**Explanation:** `-s` gives one total per argument, `-h` makes units readable, and `-c` adds a grand total across arguments.

</details>

### 104.2.09 — How do you inspect only the immediate subdirectories of `/usr` and their combined usage?

<details>
<summary>Show answer</summary>

**Answer:** `du -h -d 1 /usr`

**Explanation:** Equivalent: `du -h --max-depth=1 /usr`. Each listed total includes its descendants. Use appropriate privileges to avoid missing inaccessible files.

</details>

### 104.2.37 — How do you include individual files as well as directories in `du` output?

<details>
<summary>Show answer</summary>

**Answer:** `du -ah project/texts`

**Explanation:** `-a` includes files, `-s` summarizes, and `-c` adds an overall total.

</details>

### 104.2.38 — How do you find large directories without crossing into other mounted filesystems?

<details>
<summary>Show answer</summary>

**Answer:** `sudo du -xhd 1 /var | sort -h`

**Explanation:** `-x` stays on one filesystem. Begin at the mount point reported by `df -h`, then drill down into large directories.

</details>

### 104.2.39 — Why can `df` report much more used space than `du` finds?

<details>
<summary>Show answer</summary>

**Answer:** A deleted file may still be open by a running process, so its blocks remain allocated.

**Explanation:** Check with `sudo lsof +L1` (if installed). Inaccessible paths, files hidden under mount points, metadata and snapshots can also cause discrepancies. Release open files through a controlled application shutdown or log reopen.

</details>


---

## Filesystem checking and ext repair

### 104.2.10 — Why should a filesystem normally be unmounted before an offline integrity check or repair?

<details>
<summary>Show answer</summary>

**Answer:** Concurrent writes can invalidate the check and make repairs corrupt the filesystem.

**Explanation:** Unmount before `e2fsck` or `xfs_repair`. A read-only e2fsck check on a mounted filesystem is possible in limited cases, but its results are unreliable. Online tools such as `xfs_fsr` are different.

</details>

### 104.2.11 — What is `fsck`, and which checker handles ext2, ext3 and ext4?

<details>
<summary>Show answer</summary>

**Answer:** `fsck` dispatches to `fsck.TYPE`; the ext-family checker is `e2fsck`.

**Explanation:** It can use filesystem identification and fstab information, or an explicit `-t TYPE`. `fsck.ext4` is commonly `/usr/sbin/fsck.ext4` (or `/sbin/fsck.ext4`). XFS uses a different repair utility.

</details>

### 104.2.12 — How do you see which checker `fsck` would run without actually executing it?

<details>
<summary>Show answer</summary>

**Answer:** `sudo fsck -N /dev/sdb1`

**Explanation:** `-N` displays the planned command; lowercase `-n` is passed to the filesystem-specific checker and commonly requests a no-write check.

</details>

### 104.2.13 — What does `fsck -A` do, and how does the sixth field of `/etc/fstab` affect it?

<details>
<summary>Show answer</summary>

**Answer:** It processes fstab entries by their `fs_passno` values: 0 skips, 1 normally identifies root, 2 normally identifies other filesystems.

**Explanation:** Higher positive values are processed later; equal pass numbers may be checked in parallel. On systemd boot, nonzero values generally enable checking, with root checked first. `fsck -AM` skips mounted filesystems.

**Exam Tip:** Do not run a blanket repair on active filesystems.

</details>

### 104.2.14 — Why does `e2fsck` sometimes report “clean” without a full check, and how do you force one?

<details>
<summary>Show answer</summary>

**Answer:** `sudo e2fsck -f /dev/sdb1` forces a full check, even when the filesystem is marked clean.

**Explanation:** Without `-f`, a full scan may be skipped if no errors or configured check thresholds require it. Journal replay is not the same as a full scan.

</details>

### 104.2.15 — How do you force a complete ext4 check without modifying an unmounted partition?

<details>
<summary>Show answer</summary>

**Answer:** `sudo e2fsck -fn /dev/sdb1`

**Explanation:** `-f` forces checking; `-n` opens read-only and answers no to repair prompts. It does not mount the filesystem.

</details>

### 104.2.16 — How do `e2fsck -n`, `-p` and `-y` differ?

<details>
<summary>Show answer</summary>

**Answer:** `-n`: inspect without repair; `-p`: automatically correct problems that do not require manual intervention; `-y`: approve all proposed repairs.

**Explanation:** Example: `sudo e2fsck -p /dev/sda1` on an unmounted ext filesystem. Preen mode is commonly used during boot and reports problems needing manual action.

</details>

### 104.2.17 — How do you force an ext4 check and automatically approve every repair?

<details>
<summary>Show answer</summary>

**Answer:** `sudo e2fsck -fy /dev/sdb1`

**Explanation:** Without `-f`, a clean filesystem may be skipped. Automatic approval can discard damaged data; back up or image important data first.

</details>

### 104.2.27 — What is a safe manual workflow for checking ext4 mounted at `/mnt/data`?

<details>
<summary>Show answer</summary>

**Answer:** Identify the device, stop users of the mount, unmount, inspect, repair if needed, verify and remount.

**Explanation:** For a verified `/dev/sda1`: `sudo umount /mnt/data`, `sudo e2fsck -fn /dev/sda1`, then `sudo e2fsck -f /dev/sda1` if repair is justified; recheck before `sudo mount /dev/sda1 /mnt/data`. For root, use a suitable rescue environment. Boot checks are normally coordinated before writable use.

</details>

### 104.2.29 — What is the difference between the fstab pass number and the five passes of `e2fsck`?

<details>
<summary>Show answer</summary>

**Answer:** The fstab value controls selection/order; the five passes are stages within a full ext integrity check.

**Explanation:** They examine inode/block consistency, directory entries, directory connectivity, reference counts and group summaries.

</details>

### 104.2.40 — What do common `e2fsck` and `fsck` exit codes mean?

<details>
<summary>Show answer</summary>

**Answer:** `0`: no errors; `1`: corrected errors; `2`: reboot required; `4`: uncorrected errors; `8`: operational failure.

**Explanation:** Additional codes include `16` (usage), `32` (cancelled), `128` (shared-library failure). These values are combinable; `fsck` aggregates checker statuses. Inspect `$?` immediately.

</details>


---

## Ext filesystem parameters and recovery

### 104.2.18 — How do you list ext filesystem parameters, including mount counts and check interval?

<details>
<summary>Show answer</summary>

**Answer:** `sudo tune2fs -l /dev/sdb1`

**Explanation:** Inspect `Mount count`, `Maximum mount count`, `Check interval`, inode/block counts, reserved blocks and filesystem features.

</details>

### 104.2.19 — How do you configure full ext checks after 30 mounts or two weeks?

<details>
<summary>Show answer</summary>

**Answer:** `sudo tune2fs -c 30 -i 2w /dev/sdb1`

**Explanation:** `-c` sets the mount-count threshold; `-i` sets a time threshold (d/w/m). Either threshold can trigger a full check when the checker is invoked. `-c 0` or `-c -1` disables mount-count checks; `-i 0` disables time-based checks.

</details>

### 104.2.20 — How do you add a journal to an existing ext2 filesystem without recreating it?

<details>
<summary>Show answer</summary>

**Answer:** `sudo tune2fs -j /dev/sdb2`

**Explanation:** This adds ext3-style journaling. Check compatibility and update filesystem type declarations if needed. `mkfs.ext3` would create a new filesystem and risk data loss.

</details>

### 104.2.28 — How do fstab pass numbers differ from `tune2fs -c` and `-i`?

<details>
<summary>Show answer</summary>

**Answer:** fstab controls whether the normal boot checker is invoked; the ext thresholds affect when a full check is due.

**Explanation:** Disabling periodic thresholds does not disable checks required by detected errors. A pass value of 0 normally suppresses automatic fstab-based checks.

</details>

### 104.2.35 — How do you change an existing ext2/ext3/ext4 filesystem label to `backup`?

<details>
<summary>Show answer</summary>

**Answer:** `sudo tune2fs -L backup /dev/sda3`

**Explanation:** `-L` changes the label; `-l` lists parameters. Verify with `lsblk -f`. Update any mount references using the old label.

</details>

### 104.2.36 — How do you change an ext4 filesystem’s reserved-block percentage to 1%?

<details>
<summary>Show answer</summary>

**Answer:** `sudo tune2fs -m 1 /dev/sda1`

**Explanation:** This increases space available to ordinary users compared with a 5% reserve. Choose the percentage according to the filesystem role, rather than reducing it indiscriminately.

</details>

### 104.2.41 — How can you choose inode density or inode count when creating an ext filesystem?

<details>
<summary>Show answer</summary>

**Answer:** `mke2fs -i BYTES_PER_INODE` sets the ratio; `mke2fs -N NUMBER` requests an inode count.

**Explanation:** Example for a new, empty target only: `sudo mke2fs -t ext4 -i 8192 /dev/sdb1`. A smaller ratio generally creates more inodes. `-I` sets inode size, not count. Formatting destroys existing filesystem structures.

</details>


---

## XFS inspection, repair and defragmentation

### 104.2.21 — Why is plain `fsck` not the normal XFS repair tool?

<details>
<summary>Show answer</summary>

**Answer:** `fsck.xfs` normally does not perform an integrity scan; use `xfs_repair` for offline repair.

**Explanation:** XFS normally recovers its journal during mount. The XFS administration utilities are provided by `xfsprogs`.

</details>

### 104.2.22 — How do you check an unmounted XFS filesystem without modifying it?

<details>
<summary>Show answer</summary>

**Answer:** `sudo xfs_repair -n /dev/sdc1`

**Explanation:** `-n` is no-modify mode. It can miss some inconsistencies and does not guarantee that the filesystem is healthy.

</details>

### 104.2.23 — What is `xfs_db`, and how do you use it safely?

<details>
<summary>Show answer</summary>

**Answer:** `xfs_db` examines internal XFS metadata. Use `sudo xfs_db -r /dev/sda2` for a read-only session.

**Explanation:** At the `xfs_db>` prompt, use `help` and `quit`. `-c COMMAND` executes a debugger command noninteractively. Avoid write/expert modes for routine inspection.

</details>

### 104.2.24 — How do you measure XFS fragmentation without modifying the filesystem?

<details>
<summary>Show answer</summary>

**Answer:** `sudo xfs_db -r -c frag /dev/sdc1`

**Explanation:** The output compares actual and ideal extent counts. The fragmentation factor is an approximate indicator, not a direct measure of performance.

</details>

### 104.2.25 — What does `xfs_fsr` do, and what happens when it is run without arguments?

<details>
<summary>Show answer</summary>

**Answer:** It reorganizes file extents on mounted XFS filesystems to reduce fragmentation.

**Explanation:** `sudo xfs_fsr` processes eligible mounted XFS filesystems, with a default time limit of two hours. Unlike `xfs_repair`, it is an online defragmenter, not an integrity repair tool.

</details>

### 104.2.34 — How do you repair an unmounted XFS filesystem after `xfs_repair -n` finds errors?

<details>
<summary>Show answer</summary>

**Answer:** `sudo xfs_repair /dev/sda2`

**Explanation:** Without `-n`, it modifies metadata without interactive approval. Preserve important data before repair and verify the result before returning the filesystem to service.

</details>

### 104.2.42 — What should you do when `xfs_repair` reports a dirty log?

<details>
<summary>Show answer</summary>

**Answer:** If safe and possible, mount and cleanly unmount the filesystem to let the kernel replay the journal, then retry offline repair.

**Explanation:** `xfs_repair -L` discards the log and can lose metadata updates or files. It is a last resort after backup/imaging and evaluation, not a routine repair option.

</details>


---

## Tool selection

### 104.2.26 — Which tools should you choose for common filesystem maintenance tasks?

<details>
<summary>Show answer</summary>

**Answer:** Use the tool appropriate to the filesystem and task.

**Explanation:**

| Task | Tool |
|---|---|
| Capacity and inode usage | `df -h`, `df -i` |
| Directory allocation | `du -sh`, `du -xhd 1` |
| Dispatch a filesystem check | `fsck` |
| Check/repair ext | `e2fsck` |
| Create ext | `mke2fs` |
| Change ext parameters | `tune2fs` |
| Repair XFS offline | `xfs_repair` |
| Inspect XFS metadata | `xfs_db` |
| Reorganize mounted XFS | `xfs_fsr` |

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/104-2_FILESYSTEM_INTEGRITY.md#1042--maintain-the-integrity-of-filesystems)
