# 102.1 — Design Hard Disk Layout

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 2 | **Flashcards:** 47

## Contents

- [Mount points and filesystem layout](#mount-points-and-filesystem-layout)
- [Partition planning and isolation](#partition-planning-and-isolation)
- [Swap space](#swap-space)
- [Boot partitions and firmware requirements](#boot-partitions-and-firmware-requirements)
- [Logical Volume Management (LVM)](#logical-volume-management-lvm)

---

## Mount points and filesystem layout

### 102.1.01 — What is a mount point, and where do directories without a separate mount belong?

<details>
<summary>Show hint</summary>

Think of a filesystem attached to a directory.

</details>

<details>
<summary>Show answer</summary>

**Answer:** A directory where a filesystem is attached to the Linux directory tree. Other directories belong to the nearest mounted parent filesystem.

**Explanation:** Linux has one directory tree rooted at `/`. The mount point must exist; mounting temporarily hides any existing content at that path.

**Example:** `/dev/sda2` mounted at `/home`; `/home/anna` then belongs to that filesystem.

**Exam Tip:** A mount point is a directory, not a partition.

</details>

### 102.1.02 — Which file defines filesystems and swap to activate during boot?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/fstab`.

**Explanation:** The first two fields identify the source and mount point. The remaining fields specify type, options, dump and filesystem check order. Entries can use UUIDs instead of device names.

**Example:** `UUID=... /home ext4 defaults 0 2`

**Exam Tip:** `fstab` describes configured mounts, not necessarily currently active mounts.

</details>

### 102.1.03 — Which directories traditionally need to be available on the root filesystem during early boot?

<details>
<summary>Show answer</summary>

**Answer:** `/etc`, `/bin`, `/sbin` and `/lib` (and architecture-specific library directories where applicable).

**Explanation:** Boot requires configuration, essential programs and libraries before ordinary filesystems are mounted. On modern merged-/usr systems these executable and library paths may be symlinks into `/usr`, which must then be available early.

**Exam Tip:** For traditional LPIC layouts, do not place essential boot directories on late-mounted filesystems.

</details>

### 102.1.04 — Which command shows the filesystem containing /var and its free space in human-readable units?

<details>
<summary>Show answer</summary>

**Answer:** `df -h /var`.

**Explanation:** The `Mounted on` column shows whether `/var` is on its own filesystem or part of `/`.

**Example:** `df -h /home /var`

**Exam Tip:** `df` measures filesystem usage; `du` measures file and directory usage.

</details>

### 102.1.38 — Where might a desktop automatically mount a USB drive labelled FOTOS for user anna?

<details>
<summary>Show answer</summary>

**Answer:** `/media/anna/FOTOS` on many Debian-based desktops; `/run/media/anna/FOTOS` on many Fedora-based desktops.

**Explanation:** The actual path depends on the distribution and automount service.

**Exam Tip:** `/media` is the conventional removable-media location; exact paths are not universal.

</details>

### 102.1.39 — Which directory is conventionally reserved for temporary manual mounts?

<details>
<summary>Show answer</summary>

**Answer:** `/mnt`.

**Explanation:** An administrator can mount a filesystem at `/mnt` or an existing subdirectory beneath it.

**Example:** `sudo mount /dev/sdb1 /mnt`

**Exam Tip:** `/mnt` is for temporary mounts; `/media` is conventionally for removable media.

</details>

### 102.1.42 — What is the home directory of the root user?

<details>
<summary>Show answer</summary>

**Answer:** `/root`.

**Explanation:** It is distinct from `/`, the root of the filesystem tree, and from `/home`, the usual location for ordinary users.

**Exam Tip:** A separate `/home` does not normally contain the root user’s home.

</details>

### 102.1.41 — Which command displays filesystem types, UUIDs and mount points for /dev/sda as a tree?

<details>
<summary>Show answer</summary>

**Answer:** `lsblk -f /dev/sda`.

**Explanation:** Look for `FSTYPE`, `LABEL`, `UUID` and `MOUNTPOINTS`. A physical volume may appear as `LVM2_member`; swap appears as `[SWAP]` when active.

**Example:** `lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINTS`

**Exam Tip:** `lsblk -f` shows filesystem signatures; `fdisk -l` or `gdisk -l` shows partition-table information.

</details>

### 102.1.43 — What is the difference between a partition, a filesystem and a mount point?

<details>
<summary>Show answer</summary>

**Answer:** A partition is a region of a disk; a filesystem organizes files; a mount point exposes that filesystem in the directory tree.

**Explanation:** A filesystem can also reside on an LV or a whole disk. Not every partition contains a mountable filesystem (e.g. swap or BIOS Boot).

**Example:** `/dev/sda2` → `ext4` → `/home`

**Exam Tip:** Partitioning, formatting and mounting are three distinct operations.

</details>

---

## Partition planning and isolation

### 102.1.05 — Why split a Linux installation across separate filesystems?

<details>
<summary>Show answer</summary>

**Answer:** To isolate capacity usage, preserve data during reinstalls, apply different mount options and filesystem types, and allocate storage independently.

**Explanation:** Fixed-size filesystems can waste space: free space in `/home` does not automatically help a full `/var`.

**Exam Tip:** Separate filesystems are not a substitute for backups or redundancy.

</details>

### 102.1.06 — Why is /home often placed on a separate filesystem?

<details>
<summary>Show answer</summary>

**Answer:** To isolate user data from the operating system and make reinstallations easier.

**Explanation:** Reuse the existing `/home` filesystem without formatting it and preserve backups; compatible UIDs and permissions still matter.

**Exam Tip:** Formatting a separate `/home` destroys its data just like any other filesystem.

</details>

### 102.1.07 — Why is a separate /var useful on mail, web and database servers?

<details>
<summary>Show answer</summary>

**Answer:** Growing logs, queues and application data cannot consume all free space in the root filesystem.

**Explanation:** `/var/log` holds logs; `/var/spool` holds queues; `/var/lib` commonly holds persistent service state; `/var/cache` holds cached data. A database may use a separate mount below `/var` instead.

**Example:** `sudo du -sh /var/log /var/lib /var/spool`

**Exam Tip:** A full `/var` can still break services that depend on it.

</details>

### 102.1.08 — What happens when the root filesystem runs out of space?

<details>
<summary>Show answer</summary>

**Answer:** Writes to that filesystem can fail with `No space left on device` (ENOSPC); applications, logging or login may fail.

**Explanation:** Separate filesystems can remain writable. Inode exhaustion can also cause ENOSPC even if data blocks remain free.

**Example:** `df -h /; df -i /`

**Exam Tip:** A full filesystem does not inherently cause a kernel panic.

</details>

### 102.1.22 — How should disk layouts differ for a database server, a shared workstation and a laptop?

<details>
<summary>Show hint</summary>

Which data grows fastest on each machine?

</details>

<details>
<summary>Show answer</summary>

**Answer:** Database server: allocate space to `/var` or the database data mount. Shared workstation: allocate space to `/home`. Laptop: plan for system, user data and optional hibernation swap.

**Explanation:** Size each filesystem according to growth, workload and recovery requirements. A small VM may only need `/`, swap if appropriate, and an ESP for UEFI.

**Exam Tip:** There is no universally correct partition size.

</details>

### 102.1.44 — Which mount options can help restrict a separate data filesystem?

<details>
<summary>Show answer</summary>

**Answer:** `nodev`, `nosuid` and `noexec`.

**Explanation:** `nodev` disallows interpreting device special files, `nosuid` disables set-user-ID/set-group-ID execution effects and file capabilities on Linux, and `noexec` prevents direct execution from the mount.

**Example:** `defaults,nodev,nosuid,noexec`

**Exam Tip:** `noexec` is not a complete security boundary; scripts may still be read by an interpreter.

</details>

### 102.1.45 — What is the key partition-table difference between MBR and GPT?

<details>
<summary>Show answer</summary>

**Answer:** MBR supports four primary entries (or an extended partition containing logical partitions); GPT supports many partitions and large disks.

**Explanation:** With 512-byte logical sectors, traditional MBR is limited to about 2 TiB. GPT stores primary and backup partition-table metadata.

**Example:** `sudo fdisk -l /dev/sda`

**Exam Tip:** GPT is a partition-table format, not a filesystem. BIOS can boot GPT with appropriate bootloader support.

</details>

---

## Swap space

### 102.1.09 — Is swap a normal filesystem, and does it need a mount point?

<details>
<summary>Show answer</summary>

**Answer:** No. Swap is an initialized swap area, provided by a partition, LV or suitable file.

**Explanation:** `mkswap` creates the swap signature. `swapon` activates the area; the kernel can move eligible memory pages there.

**Exam Tip:** Use `mkswap`, not `mkfs`; swap is activated rather than mounted.

</details>

### 102.1.10 — How much swap should a Linux system with 4 GiB RAM have?

<details>
<summary>Show answer</summary>

**Answer:** There is no universal value. About 4 GiB is one common starting point for a non-hibernating system with 4 GiB RAM.

**Explanation:** Choose according to workload, memory pressure, application requirements and hibernation. Distribution guidelines are recommendations, not fixed Linux requirements.

**Exam Tip:** The historical rule of twice the RAM is not mandatory.

</details>

### 102.1.11 — Why does hibernation affect swap sizing?

<details>
<summary>Show answer</summary>

**Answer:** Suspend-to-disk stores a memory image on persistent storage, commonly a configured swap area, for restoration after power-off.

**Explanation:** The required capacity depends on the memory image, compression and resume configuration; allow sufficient space and follow distribution guidance.

**Exam Tip:** Suspend-to-RAM and hibernation are different; only the latter needs persistent image storage.

</details>

### 102.1.37 — What mount point and filesystem type are used for swap in /etc/fstab?

<details>
<summary>Show answer</summary>

**Answer:** `none` for the mount point and `swap` for the filesystem type.

**Explanation:** Swap has no location in the directory tree. The final two fields are normally `0 0`.

**Example:** `UUID=... none swap sw 0 0`

**Exam Tip:** Do not use a directory such as `/swap` as the mount point.

</details>

### 102.1.46 — Which commands initialize, enable, disable and inspect swap?

<details>
<summary>Show answer</summary>

**Answer:** `mkswap`, `swapon`, `swapoff` and `swapon --show`.

**Explanation:** `free -h` also displays total and used swap. `swapon -a` activates eligible swap entries from `/etc/fstab`.

**Example:** `sudo swapon --show`

**Exam Tip:** `mkswap` overwrites existing signatures; use only a verified, unused target. `swapoff` requires enough available memory.

</details>

---

## Boot partitions and firmware requirements

### 102.1.12 — Which files are normally stored in /boot?

<details>
<summary>Show answer</summary>

**Answer:** Linux kernel images (`vmlinuz-VERSION`), initramfs images (e.g. `initrd.img-VERSION`) and bootloader files.

**Explanation:** Debian GRUB files usually reside in `/boot/grub`; the kernel and initramfs may be on a separate filesystem or within `/`.

**Example:** `ls -lh /boot`

**Exam Tip:** `/boot` and the EFI System Partition are not the same thing.

</details>

### 102.1.13 — When is a separate /boot filesystem needed?

<details>
<summary>Show answer</summary>

**Answer:** When the bootloader cannot access the kernel and initramfs on the root filesystem or the platform/installer requires it.

**Explanation:** This can occur with unsupported encryption, filesystem or storage-layer configurations. GRUB 2 supports many filesystems and some LVM/encryption configurations.

**Exam Tip:** LVM or encryption does not universally require a separate unencrypted `/boot`; bootloader support decides.

</details>

### 102.1.14 — How should the size of /boot be chosen?

<details>
<summary>Show answer</summary>

**Answer:** Allow room for multiple kernels, initramfs images and future updates; around 1 GiB or more is a common starting point for a traditional separate `/boot`.

**Explanation:** Actual requirements depend on the distribution, kernel image sizes, retention policy and boot architecture.

**Example:** `df -h /boot; ls -lh /boot`

**Exam Tip:** A small historical `/boot` recommendation is not a universal modern minimum.

</details>

### 102.1.15 — Why did older systems place /boot near the start of the disk?

<details>
<summary>Show answer</summary>

**Answer:** Older BIOS CHS addressing could not access cylinders beyond the first 1024.

**Explanation:** The bootloader and kernel files had to be reachable by BIOS disk services. Modern LBA removed that particular addressing restriction.

**Exam Tip:** The 1024-cylinder limit is historical, not a modern UEFI requirement.

</details>

### 102.1.16 — What partition does GRUB need for a normal BIOS installation on a GPT disk?

<details>
<summary>Show hint</summary>

BIOS + GPT needs a place for GRUB core.img.

</details>

<details>
<summary>Show answer</summary>

**Answer:** A BIOS Boot Partition, usually about 1 MiB, with `gdisk` type `EF02` (or `bios_grub` flag in GNU Parted).

**Explanation:** It stores GRUB’s embedded core image; it has no filesystem or mount point. Unlike the ESP, it is not read as a FAT filesystem by UEFI.

**Exam Tip:** `EF02` = BIOS Boot; `EF00` = EFI System Partition.

</details>

### 102.1.17 — Where is the EFI System Partition commonly mounted on Linux?

<details>
<summary>Show answer</summary>

**Answer:** `/boot/efi`.

**Explanation:** Some systems use `/efi` or mount the ESP directly at `/boot`. Firmware accesses the ESP independently of Linux mount points.

**Exam Tip:** `/boot/efi` is the conventional LPIC answer, not the only valid location.

</details>

### 102.1.18 — What is the GPT type code for an EFI System Partition in gdisk?

<details>
<summary>Show answer</summary>

**Answer:** `EF00`.

**Explanation:** This is gdisk shorthand for the ESP partition-type GUID. It is not the filesystem UUID.

**Exam Tip:** Do not confuse `EF00` with `EF02` (BIOS Boot).

</details>

### 102.1.19 — What is the MBR partition type for an EFI System Partition?

<details>
<summary>Show answer</summary>

**Answer:** `0xEF` (`ef`).

**Explanation:** UEFI can support an ESP on MBR media, although GPT is the typical modern layout.

**Exam Tip:** MBR uses one-byte type codes; gdisk uses its own four-digit shorthand for GPT types.

</details>

### 102.1.20 — Which filesystem is normally used on the ESP, and what does it contain?

<details>
<summary>Show answer</summary>

**Answer:** FAT, normally FAT32 on a fixed disk, containing EFI executable files and related boot data.

**Explanation:** With a traditional GRUB layout, Linux kernel and initramfs files reside in `/boot`. Other boot methods may store kernels or unified kernel images on the ESP.

**Example:** `EFI/debian/grubx64.efi` (x86-64 GRUB example)

**Exam Tip:** `vfat` is the Linux filesystem type commonly shown for FAT; the ESP is not an ext4 BIOS Boot Partition.

</details>

### 102.1.21 — Does a Windows/Linux UEFI dual-boot system require two ESPs?

<details>
<summary>Show answer</summary>

**Answer:** No. Both operating systems can share an existing ESP.

**Explanation:** Each bootloader can have its own directory below `EFI/`. Reuse the ESP without formatting it, provided it has sufficient space.

**Example:** `EFI/Microsoft/` and `EFI/debian/`

**Exam Tip:** Formatting a shared ESP can remove other operating systems’ boot files.

</details>

### 102.1.32 — What is the typical UEFI/GRUB boot sequence from disk layout to mounted filesystems?

<details>
<summary>Show answer</summary>

**Answer:** UEFI → ESP → GRUB → kernel and initramfs from `/boot` → real root filesystem → init/systemd → remaining configured mounts and swap.

**Explanation:** GRUB must access its boot files before Linux starts. Early userspace locates the real root; systemd then processes the configured mounts, including `/etc/fstab`.

**Exam Tip:** The ESP is available to firmware before it is mounted by Linux.

</details>

### 102.1.33 — How does the ESP differ from a traditional separate /boot filesystem?

<details>
<summary>Show answer</summary>

**Answer:** The ESP contains firmware-readable EFI boot files; `/boot` contains Linux kernel, initramfs and bootloader support files.

**Explanation:** The ESP normally uses FAT32. A traditional `/boot` may use ext4 or another bootloader-supported filesystem.

**Exam Tip:** An ESP and a BIOS Boot Partition are not interchangeable.

</details>

### 102.1.36 — Where are GRUB 2 support files commonly located on Debian versus Red Hat-based systems?

<details>
<summary>Show answer</summary>

**Answer:** Debian: `/boot/grub`; Red Hat-based systems: `/boot/grub2`.

**Explanation:** Exact locations and generated configuration files can vary with distribution and release; openSUSE also commonly uses `/boot/grub2`.

**Exam Tip:** Do not assume the same GRUB path on every distribution.

</details>

### 102.1.47 — Which boot partition is needed for BIOS/MBR, BIOS/GPT and UEFI/GPT?

<details>
<summary>Show answer</summary>

**Answer:** BIOS/MBR: usually no dedicated bootloader embedding partition. BIOS/GPT with GRUB: BIOS Boot Partition. UEFI/GPT: EFI System Partition.

**Explanation:** A separate `/boot` is a different planning choice, needed when boot files cannot otherwise be accessed or when required by the installer.

**Exam Tip:** Firmware mode and partition-table type are separate concepts.

</details>

---

## Logical Volume Management (LVM)

### 102.1.23 — What problem does LVM solve compared with fixed disk partitions?

<details>
<summary>Show answer</summary>

**Answer:** It provides flexible allocation and resizing of logical block devices from a common storage pool.

**Explanation:** An LV can span multiple PVs. A conventional partition generally requires adjacent free space to grow; LVM can allocate free extents elsewhere in the VG.

**Exam Tip:** LVM is a storage abstraction, not a filesystem or automatic RAID.

</details>

### 102.1.24 — What are PV, VG and LV in LVM?

<details>
<summary>Show hint</summary>

Physical storage, shared pool, logical device.

</details>

<details>
<summary>Show answer</summary>

**Answer:** PV = Physical Volume; VG = Volume Group; LV = Logical Volume.

**Explanation:** A PV is an initialized disk or partition; a VG pools one or more PVs; an LV is a block device allocated from the VG on which a filesystem or swap may be created.

**Example:** `/dev/sdb1` → `vg0` → `/dev/vg0/home` → ext4

**Exam Tip:** Order: disk/partition → PV → VG → LV → filesystem.

</details>

### 102.1.25 — How large is an LV with 512 extents if each extent is 4 MiB?

<details>
<summary>Show answer</summary>

**Answer:** 2 GiB (512 × 4 MiB = 2048 MiB).

**Explanation:** Multiply the number of logical extents by the extent size. This assumes ordinary allocation and a 4 MiB extent size.

**Exam Tip:** Use binary units: 1024 MiB = 1 GiB.

</details>

### 102.1.26 — What is the default LVM physical extent size?

<details>
<summary>Show answer</summary>

**Answer:** 4 MiB.

**Explanation:** The extent size is configurable when creating a volume group. Ordinary LVs allocate space in extents, with logical extents mapped to physical storage.

**Exam Tip:** 4 MiB is the default, not a fixed limit.

</details>

### 102.1.27 — What is the /dev/mapper path for VG daten-vg and LV home?

<details>
<summary>Show answer</summary>

**Answer:** `/dev/mapper/daten--vg-home`.

**Explanation:** Existing hyphens in VG or LV names are escaped by doubling them; a single hyphen separates the two names.

**Exam Tip:** Do not double the separator between VG and LV.

</details>

### 102.1.28 — What is the simpler LVM device path for VG daten-vg and LV home?

<details>
<summary>Show answer</summary>

**Answer:** `/dev/daten-vg/home`.

**Explanation:** This path and `/dev/mapper/daten--vg-home` normally refer to the same device-mapper block device.

**Exam Tip:** In `/dev/VG/LV` names are written without hyphen escaping.

</details>

### 102.1.29 — In which order should an LV and its filesystem be grown or shrunk?

<details>
<summary>Show answer</summary>

**Answer:** Grow: LV first, filesystem second. Shrink: filesystem first, LV second, only when supported.

**Explanation:** An ext4 filesystem can be grown online in many cases, but shrinking requires it to be unmounted. XFS cannot be shrunk with standard XFS tools.

**Example:** `lvextend -r -L +2G /dev/vg0/home` (supported filesystem and sufficient VG space)

**Exam Tip:** Shrinking an LV before shrinking its filesystem can destroy data. Back up first.

</details>

### 102.1.30 — What partition type identifies Linux LVM in MBR and gdisk?

<details>
<summary>Show answer</summary>

**Answer:** MBR: `0x8E`; GPT in gdisk: `8E00`.

**Explanation:** The partition type identifies intended use; `pvcreate` initializes actual LVM metadata.

**Exam Tip:** Setting the LVM partition type alone does not create a PV.

</details>

### 102.1.34 — How can you grow an LV when its VG has no free extents?

<details>
<summary>Show answer</summary>

**Answer:** Add usable storage to the VG, for example by initializing an unused disk or partition as a PV and extending the VG. Then grow the LV and filesystem.

**Explanation:** A PV can also be resized if its underlying device has grown. Whether filesystem growth can occur online depends on its type.

**Example:** Conceptual order: `pvcreate` → `vgextend` → `lvextend` → filesystem growth.

**Exam Tip:** Free space inside another filesystem is not automatically free VG capacity.

</details>

### 102.1.48 — Which commands show LVM physical volumes, volume groups and logical volumes?

<details>
<summary>Show answer</summary>

**Answer:** `pvs`, `vgs` and `lvs`.

**Explanation:** The longer forms are `pvdisplay`, `vgdisplay` and `lvdisplay`. Inspect VG free space before planning an LV extension.

**Example:** `sudo vgs -o vg_name,vg_size,vg_free`

**Exam Tip:** `vgs` reports unallocated VG capacity, while `df` reports filesystem free space.

</details>

### 102.1.49 — Which commands create the three basic LVM layers?

<details>
<summary>Show answer</summary>

**Answer:** `pvcreate` → `vgcreate` → `lvcreate`.

**Explanation:** Initialize a verified unused block device as a PV, create a VG from the PV, then allocate an LV from that VG. Formatting and mounting are separate steps.

**Example:** Conceptual syntax: `pvcreate DEVICE`; `vgcreate VG DEVICE`; `lvcreate -L SIZE -n LV VG`.

**Exam Tip:** `pvcreate` is not a read-only command. Never practise it on a live system disk.

</details>

### 102.1.50 — Does a linear LVM volume spanning multiple disks protect against a disk failure?

<details>
<summary>Show answer</summary>

**Answer:** No. Standard linear LVM provides allocation flexibility, not redundancy.

**Explanation:** If one PV fails, data in LVs using that PV can be lost. LVM RAID or another redundancy layer must be deliberately configured; backups remain necessary.

**Exam Tip:** LVM ≠ RAID ≠ backup.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/102-1_Hard_Disk_Layout.md#1021--design-hard-disk-layout)
