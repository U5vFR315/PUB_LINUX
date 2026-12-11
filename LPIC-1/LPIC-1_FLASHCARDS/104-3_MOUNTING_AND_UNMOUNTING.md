# 104.3 — Control mounting and unmounting of filesystems

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 3 | **Flashcards:** 41

## Contents

- [Manual mounting and troubleshooting](#manual-mounting-and-troubleshooting)
- [Mount options and removable media](#mount-options-and-removable-media)
- [Filesystem identification](#filesystem-identification)
- [Persistent mounting with fstab](#persistent-mounting-with-fstab)
- [Systemd mount and automount units](#systemd-mount-and-automount-units)

---

## Manual mounting and troubleshooting

### 104.3.01 — What does mounting do, and what happens to existing files at the mount point?

<details>
<summary>Show answer</summary>

**Answer:** Mounting attaches a filesystem to the Linux directory tree. Existing contents of the mount point are hidden until it is unmounted, not deleted.

**Explanation:** Create the target first, for example `mkdir -p /mnt/data`. Linux uses one directory hierarchy rooted at `/`.

</details>

### 104.3.02 — How do you mount `/dev/sdb1` at `/mnt/data`?

<details>
<summary>Show answer</summary>

**Answer:** `mount /dev/sdb1 /mnt/data`

**Explanation:** Run privileged mount operations as root or with `sudo`. The filesystem type is usually detected automatically.

**Exam Tip:** Source first, target second.

</details>

### 104.3.03 — How do you explicitly mount `/dev/sdb1` as ext4?

<details>
<summary>Show answer</summary>

**Answer:** `mount -t ext4 /dev/sdb1 /mnt/data`

**Explanation:** `mount -t ext4` without a source or target lists currently mounted ext4 filesystems.

</details>

### 104.3.04 — How do you list current mounts, and where does the kernel expose this information?

<details>
<summary>Show answer</summary>

**Answer:** `mount` or `findmnt`.

**Explanation:** `/proc/mounts` refers to `/proc/self/mounts`, showing mounts in the current mount namespace. Modern `/etc/mtab` is usually a symlink to it; `findmnt` normally uses `/proc/self/mountinfo`. `findmnt` displays TARGET, SOURCE, FSTYPE and OPTIONS.

**Exam Tip:** `/etc/fstab` is configuration; the kernel lists actual mounts.

</details>

### 104.3.05 — How do you unmount the filesystem at `/mnt/data`?

<details>
<summary>Show answer</summary>

**Answer:** `umount /mnt/data`

**Explanation:** `umount /dev/sdb1` may also work, but the mount point is preferred when the device has multiple mounts.

**Exam Tip:** The command is `umount`, not `unmount`.

</details>

### 104.3.06 — What does `target is busy` mean when unmounting?

<details>
<summary>Show answer</summary>

**Answer:** The mount still has active references, such as open files, a process working directory, a nested mount or an active swap file.

**Explanation:** Leave the directory with `cd`, identify users of the mount, close files and stop dependent services safely before retrying.

</details>

### 104.3.07 — How do you identify processes using a mounted filesystem?

<details>
<summary>Show answer</summary>

**Answer:** `sudo lsof /mnt/data` (where `/mnt/data` is the mount point).

**Explanation:** Inspect COMMAND, PID, USER and FD. `cwd` means a process is using the directory as its working directory. Privileges affect which processes are visible.

</details>

### 104.3.08 — How do you mount a filesystem read-only?

<details>
<summary>Show answer</summary>

**Answer:** `mount -o ro /dev/sdb1 /mnt/data` or `mount -r /dev/sdb1 /mnt/data`.

**Explanation:** Use `rw` or `-w` for read-write. Options are comma-separated, e.g. `-o ro,noexec`. A read-only mount prevents ordinary writes through it, but a journaling filesystem can still replay its journal.

**Exam Tip:** Do not confuse `-o ro` with `-ro`.

</details>

### 104.3.09 — How do you switch an existing read-only mount to read-write?

<details>
<summary>Show answer</summary>

**Answer:** `mount -o remount,rw /mnt/data`

**Explanation:** Use `remount,ro` for the reverse. Remounting can change supported options without detaching the filesystem, but may fail if the filesystem or active users prevent it. Verify the resulting options with `findmnt`.

</details>

### 104.3.10 — How do you check whether a directory is a mount point or identify the filesystem containing a path?

<details>
<summary>Show answer</summary>

**Answer:** `mountpoint /mnt/data` checks whether it is a mount point; `findmnt -T /mnt/data/file.txt` identifies the filesystem containing that path.

**Explanation:** `mountpoint -q` provides a quiet exit-status check for scripts. `findmnt -M /mnt/data` selects an exact mount point.

</details>

### 104.3.11 — Which alternative to lsof identifies processes using an entire mounted filesystem?

<details>
<summary>Show answer</summary>

**Answer:** `sudo fuser -vm /mnt/data`

**Explanation:** `-m` selects the filesystem containing the given path; `-v` displays details. Review the processes before stopping anything. Do not use `-k` casually.

</details>

### 104.3.12 — How do you expose an existing directory at another location without copying its contents?

<details>
<summary>Show answer</summary>

**Answer:** `mount --bind /srv/data /mnt/data`

**Explanation:** A bind mount exposes the same files at another path. A persistent example in fstab is `/srv/data /mnt/data none bind 0 0`. `--rbind` also includes submounts.

</details>

### 104.3.13 — How do you mount a filesystem image stored in a regular file?

<details>
<summary>Show answer</summary>

**Answer:** `mount -o loop,ro image.iso /mnt/iso`

**Explanation:** The loop device presents a file as a block device. The target directory must exist. `losetup -a` lists configured loop devices.

</details>

### 104.3.14 — What is the difference between lazy and forced unmounting?

<details>
<summary>Show answer</summary>

**Answer:** `umount -l /mnt/data` detaches the mount now and releases references when no longer busy. `umount -f /mnt/data` requests a forced unmount, mainly for unreachable network filesystems.

**Explanation:** Neither is a routine substitute for resolving busy mounts. A lazy unmount does not prove that all writes have completed or that a device can be safely unplugged.

</details>

---

## Mount options and removable media

### 104.3.15 — Which traditional mount options are represented by `defaults`?

<details>
<summary>Show answer</summary>

**Answer:** `rw,suid,dev,exec,auto,nouser,async`.

**Explanation:** These are conventional defaults; actual defaults depend on the kernel and filesystem. Add overrides such as `defaults,noatime`. `auto` permits automatic mounting and `nouser` normally restricts mounting to privileged users.

</details>

### 104.3.16 — What do `noexec`, `nosuid`, `nodev` and `noatime` do?

<details>
<summary>Show answer</summary>

**Answer:**

- `noexec`: blocks direct execution from the mount.
- `nosuid`: disables set-user-ID, set-group-ID and file capability privilege gains.
- `nodev`: prevents use of special device nodes on the mount.
- `noatime`: disables access-time updates.

**Explanation:** `relatime` updates atime when older than or equal to mtime/ctime or sufficiently old (normally 24 hours). `sync` requests synchronous I/O; `async` allows buffering.

**Exam Tip:** `noexec` does not stop an interpreter from reading a script. It is not a complete security boundary.

</details>

### 104.3.17 — What is the difference between `nouser`, `user` and `users`?

<details>
<summary>Show answer</summary>

**Answer:**

- `nouser`: ordinary users cannot mount this fstab entry.
- `user`: any user may mount it; the mounting user or root may unmount it.
- `users`: any user may mount and unmount it.

**Explanation:** These are traditional mount/fstab permissions; desktop authorization mechanisms may also permit mounting.

</details>

### 104.3.18 — Which security options are implied by `user` and `users`?

<details>
<summary>Show answer</summary>

**Answer:** `noexec,nosuid,nodev`.

**Explanation:** Later options can override these defaults: `user,exec` permits direct execution. Keep restrictive options for untrusted removable media.

</details>

### 104.3.19 — Which fstab entry allows users to manually mount a VFAT stick labeled STICK?

<details>
<summary>Show answer</summary>

**Answer:** `LABEL=STICK /mnt/stick vfat noauto,user 0 0`

**Explanation:** Create `/mnt/stick` first. The user runs `mount /mnt/stick` and `umount /mnt/stick`. FAT does not store Unix ownership; options such as `uid=`, `gid=`, `umask=`, `fmask=` and `dmask=` control the presented permissions. Ownership is not necessarily the mounting user.

</details>

### 104.3.20 — Where are removable filesystems normally mounted, and what is `/mnt` for?

<details>
<summary>Show answer</summary>

**Answer:** `/media` is the FHS location for removable media; `/mnt` is for temporary administrator mounts.

**Explanation:** Desktop automounters often use `/media/max/STICK` on Debian/Ubuntu and `/run/media/max/STICK` on Fedora/RHEL-family or openSUSE systems. Exact paths depend on distribution and configuration; a volume ID may replace the label.

</details>

---

## Filesystem identification

### 104.3.21 — Why prefer UUID or LABEL over `/dev/sdb1` in fstab?

<details>
<summary>Show answer</summary>

**Answer:** Device names can change with hardware detection order. Filesystem identifiers usually remain stable.

**Explanation:** UUIDs are designed to be unique but cloning can duplicate them. Labels are human-readable and must be kept unique when used for selection. Reformatting or changing identifiers can invalidate existing entries.

</details>

### 104.3.22 — How do you read the filesystem type, label and UUID of `/dev/sdb1`?

<details>
<summary>Show answer</summary>

**Answer:** `sudo blkid /dev/sdb1`

**Explanation:** `blkid` without a device lists detected signatures. Unprivileged output may be cached; privileged probing reads device metadata. `UUID` identifies a filesystem; `PARTUUID` identifies a partition. FAT volume IDs are shorter than conventional UUIDs.

</details>

### 104.3.23 — How do you resolve a filesystem label or UUID to a device path?

<details>
<summary>Show answer</summary>

**Answer:** `blkid -L data` or `blkid -U UUID`.

**Explanation:** Replace `UUID` with the actual value. These return a matching device path, useful for checking fstab identifiers.

</details>

### 104.3.24 — How do you display the block device tree with filesystem identifiers and mount points?

<details>
<summary>Show answer</summary>

**Answer:** `lsblk -f`

**Explanation:** Shows FSTYPE, FSVER, LABEL, UUID and mount information on modern util-linux versions. Usually no root privileges are needed. Use `lsblk -o NAME,FSTYPE,UUID,PARTUUID,MOUNTPOINTS` for explicit columns.

</details>

### 104.3.25 — How do you mount by filesystem label or UUID instead of a device path?

<details>
<summary>Show answer</summary>

**Answer:** `mount LABEL=data /mnt/data` or `mount UUID=UUID /mnt/data`.

**Explanation:** Alternatives: `mount -L data /mnt/data` and `mount -U UUID /mnt/data`. Substitute the actual UUID. Both tag forms also work in fstab; `PARTUUID=` and `PARTLABEL=` identify partitions instead.

</details>

### 104.3.26 — Which persistent device symlinks can be used as mount sources?

<details>
<summary>Show answer</summary>

**Answer:** `/dev/disk/by-label/backup` and `/dev/disk/by-uuid/UUID`.

**Explanation:** These udev-managed links resolve to the current device path. `/dev/disk/by-id/` identifies devices, while `/dev/disk/by-partuuid/` identifies partitions. Use a valid unique identifier.

</details>

---

## Persistent mounting with fstab

### 104.3.27 — What are the six fields in `/etc/fstab`?

<details>
<summary>Show answer</summary>

**Answer:** Source, mount point, filesystem type, mount options, dump, pass number.

**Explanation:** Example: `LABEL=data /mnt/data ext4 defaults 0 2`. Fields are separated by spaces or tabs; `#` starts a comment line. Escape embedded spaces as `\040` and tabs as `\011`. Swap example: `UUID=UUID none swap sw 0 0`.

</details>

### 104.3.28 — What do the dump and pass fields in fstab mean?

<details>
<summary>Show answer</summary>

**Answer:** `dump` (field 5) controls eligibility for the legacy dump backup tool; normally `0`. `pass` (field 6) controls filesystem checks: `0` skips, `1` for root, `2` for other checkable filesystems.

**Explanation:** Traditional `fsck -A` uses pass ordering. systemd generally treats nonzero pass values as enabled and ensures root is checked first when applicable, rather than honoring arbitrary numeric ordering. XFS and swap commonly use `0`.

</details>

### 104.3.29 — Which fstab entry mounts an ext4 filesystem labeled data at `/mnt/data` on boot and enables checking?

<details>
<summary>Show answer</summary>

**Answer:** `LABEL=data /mnt/data ext4 defaults 0 2`

**Explanation:** The target should exist. An actual UUID can replace the label. `errors=remount-ro` is an ext-family option that requests a read-only remount on filesystem errors.

</details>

### 104.3.30 — How do you mount all eligible filesystems listed in fstab?

<details>
<summary>Show answer</summary>

**Answer:** `mount -a`

**Explanation:** Normally skips entries with `noauto`, swap entries and already-mounted filesystems. It does not activate swap (`swapon -a`) or exactly reproduce all systemd boot dependencies.

**Exam Tip:** Use after validating fstab, not as a read-only syntax check.

</details>

### 104.3.31 — What is a safe workflow for editing fstab on a systemd system?

<details>
<summary>Show answer</summary>

**Answer:** Back up, edit, verify, reload and test.

**Example:**

```bash
sudo cp -a /etc/fstab /etc/fstab.bak
sudoedit /etc/fstab
sudo findmnt --verify
sudo systemctl daemon-reload
sudo mount -a
```
Review validation errors before proceeding. Check the resulting mounts with `findmnt`. A broken required mount can interrupt boot; `mount -a` does not necessarily apply changed options to existing mounts.

</details>

### 104.3.32 — How do you mount a single filesystem already configured in fstab?

<details>
<summary>Show answer</summary>

**Answer:** `mount /mnt/data`

**Explanation:** The source, type and options are read from fstab. A configured source can also be supplied instead of the target. An authorized ordinary user can mount an entry with `user` or `users`.

</details>

### 104.3.33 — How do `noauto` and `nofail` differ?

<details>
<summary>Show answer</summary>

**Answer:** `noauto` skips automatic mounting through normal boot configuration and `mount -a`; `nofail` allows boot to continue even if the mount fails.

**Explanation:** `nofail` makes a systemd mount nonessential to the boot target. With `x-systemd.automount`, systemd treats `auto` and `noauto` differently: the automount unit can still start on boot.

</details>

### 104.3.34 — What happens to a normal ext4 fstab entry with pass number 2 during systemd boot?

<details>
<summary>Show answer</summary>

**Answer:** The fstab generator creates a `.mount` unit. When appropriate, filesystem checking runs before mounting the filesystem.

**Explanation:** For `/mnt/data`, the unit is `mnt-data.mount`. Nonzero pass enables checking; root checking precedes other checks. Remaining checks may run in parallel. `dump` does not determine mount order.

</details>

### 104.3.35 — What is the difference between a manual mount and a persistent mount?

<details>
<summary>Show answer</summary>

**Answer:** `mount` changes the current mount state; `/etc/fstab` describes filesystems to mount automatically or on request.

**Explanation:** Manual mounts normally disappear on reboot. Editing fstab does not immediately mount or unmount anything; `mount -a`, a targeted mount or a systemd unit action is needed.

</details>

### 104.3.36 — How do you validate fstab without performing mounts?

<details>
<summary>Show answer</summary>

**Answer:** `findmnt --verify`

**Explanation:** Checks configuration and reports errors or warnings. `findmnt --fstab` displays configured entries. This is not a guarantee that every real mount will succeed.

</details>

---

## Systemd mount and automount units

### 104.3.37 — How are systemd mount units named?

<details>
<summary>Show answer</summary>

**Answer:** A `.mount` unit is named after its escaped mount path: `/boot/efi` becomes `boot-efi.mount`, and `/` becomes `-.mount`.

**Explanation:** Use `systemd-escape --path --suffix=mount /srv/my-data` for paths containing characters that require escaping. `systemctl status boot.mount` shows the current unit state. fstab entries may generate `.mount` and `.swap` units.

</details>

### 104.3.38 — Where do you place a custom mount unit for `/srv/backup`?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/systemd/system/srv-backup.mount`

**Explanation:** The filename must match the escaped `Where=/srv/backup` path.

</details>

### 104.3.39 — What does a custom systemd mount unit contain?

<details>
<summary>Show answer</summary>

**Answer:** A `[Mount]` section defines `What=`, `Where=`, `Type=` and `Options=`. `[Unit]` describes the unit; `[Install]` defines how to enable it.

**Explanation:** Example `/etc/systemd/system/srv-backup.mount`:

```ini
[Unit]
Description=Backup filesystem

[Mount]
What=/dev/disk/by-label/backup
Where=/srv/backup
Type=ext4
Options=defaults,noatime

[Install]
WantedBy=local-fs.target
```
Avoid defining conflicting native units and fstab entries for the same target.

</details>

### 104.3.40 — How do you reload, start, enable and stop a custom mount unit?

<details>
<summary>Show answer</summary>

**Answer:**

- `systemctl daemon-reload`: reload unit definitions and rerun generators.
- `systemctl start srv-backup.mount`: mount now.
- `systemctl enable srv-backup.mount`: arrange activation through its install target.
- `systemctl stop srv-backup.mount`: unmount.

**Explanation:** `systemctl enable --now srv-backup.mount` combines enabling and starting. Reloading alone does not remount an existing filesystem.

</details>

### 104.3.41 — What does a systemd `.automount` unit do?

<details>
<summary>Show answer</summary>

**Answer:** It triggers the matching `.mount` unit when a process accesses the path.

**Explanation:** For `/srv/backup`, use `srv-backup.automount` with `[Automount]` and `Where=/srv/backup`, plus `[Install]` with `WantedBy=local-fs.target`. Enable and start the automount unit rather than eagerly starting the mount. In fstab, `x-systemd.automount` requests the same on-demand mechanism.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/104-3_MOUNTING_AND_UNMOUNTING.md#1043--control-mounting-and-unmounting-of-filesystems)
