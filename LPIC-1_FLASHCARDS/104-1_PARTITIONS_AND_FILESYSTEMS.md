# 104.1 — Create partitions and filesystems

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 2 | **Flashcards:** 43

## Contents

- [Block devices and storage layout](#block-devices-and-storage-layout)
- [MBR and GPT partition tables](#mbr-and-gpt-partition-tables)
- [Partitioning tools](#partitioning-tools)
- [Creating filesystems](#creating-filesystems)
- [Btrfs features and management](#btrfs-features-and-management)
- [Swap space and resizing](#swap-space-and-resizing)

---

## Block devices and storage layout

### 104.1.01 — How are SATA/SCSI, NVMe and virtio disks and their partitions named?

<details>
<summary>Show answer</summary>

**Answer:** `/dev/sdb` → `/dev/sdb1`; `/dev/nvme0n1` → `/dev/nvme0n1p1`; `/dev/vda` → `/dev/vda1`.

**Explanation:** The `p` separates the NVMe namespace number from the partition number. Device names can change; identify the actual disk before modifying it.

</details>

### 104.1.02 — How do you display the block-device tree for `/dev/sda`?

<details>
<summary>Show answer</summary>

**Answer:** `lsblk /dev/sda`

**Explanation:** Without a device argument, `lsblk` lists available block devices. `TYPE` distinguishes disks, partitions, LVM volumes and optical drives.

</details>

### 104.1.03 — How do you display filesystem types, labels and UUIDs?

<details>
<summary>Show answer</summary>

**Answer:** `lsblk -f /dev/nvme0n1`

**Explanation:** `FSTYPE`, `LABEL` and `UUID` identify filesystems. `FSAVAIL` and `FSUSE%` describe mounted filesystems. A blank field does not prove that a device contains no valuable data.

</details>

### 104.1.35 — What is the usual workflow for preparing a new partitioned disk?

<details>
<summary>Show answer</summary>

**Answer:** Identify the disk → create a partition table → create partitions → create filesystems or swap → mount or activate.

**Explanation:** Partitioning tools normally target the whole disk; formatting tools target the intended partition or logical volume. Back up data and unmount affected filesystems before destructive changes.

</details>

### 104.1.36 — What is the difference between a disk label and a filesystem label?

<details>
<summary>Show answer</summary>

**Answer:** `parted ... mklabel gpt` creates a partition table; `mkfs.ext4 -L data DEVICE` creates an ext4 filesystem named `data`.

**Explanation:** A GPT partition name (PARTLABEL) is also separate from the filesystem LABEL. Creating a new table or filesystem can destroy access to existing data.

</details>

---

## MBR and GPT partition tables

### 104.1.04 — How many primary and logical partitions does MBR support?

<details>
<summary>Show answer</summary>

**Answer:** Four primary table entries. One can be an extended partition containing logical partitions, numbered from 5.

**Explanation:** The extended partition is a container, not a filesystem. The number of logical partitions is limited by the OS and tools, not unlimited.

</details>

### 104.1.05 — Why use GPT for a 4 TB disk with 512-byte logical sectors?

<details>
<summary>Show answer</summary>

**Answer:** MBR uses 32-bit sector fields and has an approximately 2 TiB addressing limit at 512 bytes per sector. GPT uses 64-bit addresses.

**Explanation:** GPT commonly has 128 partition entries and no extended or logical partitions. MBR limits depend on logical sector size. GPT works with UEFI and can also be used with BIOS.

</details>

### 104.1.06 — Where are the GPT headers, tables and protective MBR stored?

<details>
<summary>Show answer</summary>

**Answer:** Protective MBR at LBA 0; primary GPT header and table near the beginning; backup table and header at the end.

**Explanation:** The protective MBR uses type `0xEE` to discourage legacy tools from overwriting GPT partitions.

</details>

### 104.1.07 — What partition type codes identify Linux filesystems and swap?

<details>
<summary>Show answer</summary>

**Answer:** MBR: `83` = Linux, `82` = swap. GPT in gdisk: `8300` = Linux filesystem, `8200` = Linux swap.

**Explanation:** MBR extended types include `05` and `0f`. GPT uses type GUIDs; gdisk displays convenient four-digit hexadecimal aliases.

</details>

### 104.1.08 — Does setting a partition type create a filesystem or swap area?

<details>
<summary>Show answer</summary>

**Answer:** No. The type identifies the intended use; `mkfs` or `mkswap` creates the actual structure.

**Explanation:** A swap partition type alone does not make `swapon` work.

</details>

### 104.1.46 — Which GPT partition types identify the ESP, BIOS boot partition and Linux LVM?

<details>
<summary>Show answer</summary>

**Answer:** gdisk: `EF00` = EFI System Partition, `EF02` = BIOS boot partition, `8E00` = Linux LVM.

**Explanation:** An ESP normally contains a FAT filesystem. A BIOS boot partition used by GRUB on GPT is not formatted as a normal filesystem.

</details>

---

## Partitioning tools

### 104.1.09 — How do you open a disk in the interactive fdisk editor?

<details>
<summary>Show answer</summary>

**Answer:** `sudo fdisk /dev/sda`

**Explanation:** Modern fdisk supports MBR and GPT. Use the whole disk, not a partition, for ordinary disk partitioning.

</details>

### 104.1.10 — Which interactive fdisk commands inspect, edit, save and discard changes?

<details>
<summary>Show answer</summary>

**Answer:** `m` help, `p` print, `n` new, `d` delete, `t` type, `l` list types, `w` write, `q` quit without saving.

**Explanation:** `F` shows free space; `a` toggles the bootable flag on MBR. Ordinary table edits remain in memory until `w`.

</details>

### 104.1.11 — How do you request a 1 GiB partition in fdisk?

<details>
<summary>Show answer</summary>

**Answer:** Press `n`, select the partition and starting sector, then enter `+1G` at the last-sector prompt.

**Explanation:** Use the default aligned start when suitable. With 512-byte sectors, sector 2048 is the 1 MiB boundary.

</details>

### 104.1.12 — How do you list partition tables without entering an editor?

<details>
<summary>Show answer</summary>

**Answer:** `sudo fdisk -l` or `sudo fdisk -l /dev/sda`; for GPT, `sudo gdisk -l /dev/sdb`.

**Explanation:** These listing commands do not write changes. `fdisk` reports disklabel type `dos` or `gpt`.

</details>

### 104.1.13 — How do you create a new MBR or GPT partition table?

<details>
<summary>Show answer</summary>

**Answer:** fdisk: `o` for MBR, `g` for GPT. gdisk: `o` for GPT. parted: `mklabel msdos` or `mklabel gpt`.

**Explanation:** A replacement table removes existing partition entries. fdisk and gdisk commit with `w`; parted applies changes immediately.

</details>

### 104.1.14 — How does interactive gdisk differ from fdisk?

<details>
<summary>Show answer</summary>

**Answer:** `?` displays help; `n` creates a GPT partition with a type code; `w` writes after confirmation; `q` exits without saving.

**Explanation:** `p`, `d`, `t`, `l` are similar to fdisk. GPT has no extended or logical partitions. The usual default type is `8300`.

</details>

### 104.1.15 — What is the main difference between parted and fdisk when editing?

<details>
<summary>Show answer</summary>

**Answer:** `parted` normally applies partition changes immediately; fdisk and gdisk stage changes until `w`.

**Explanation:** Use `sudo parted /dev/sdb` interactively, `print` to inspect, `rm NUMBER` to remove a partition and `quit` to exit. There is no general undo on quit.

</details>

### 104.1.16 — How do you create a GPT non-interactively with parted?

<details>
<summary>Show answer</summary>

**Answer:** `sudo parted /dev/sdb mklabel gpt`

**Explanation:** For MBR use `mklabel msdos`. This example is for an empty, verified disk. A populated disk may trigger a destructive-operation confirmation.

</details>

### 104.1.17 — How do you create a 1 GiB GPT partition named data starting at 2049 MiB?

<details>
<summary>Show answer</summary>

**Answer:** `sudo parted /dev/sdb mkpart data 2049MiB 3073MiB`

**Explanation:** The second coordinate is the end, not the size. Inspect available ranges using `parted /dev/sdb print free`. A filesystem hint such as `ext4` does not format the partition. MBR uses partition roles such as `primary`, `extended` or `logical`.

</details>

### 104.1.37 — How do you open a GPT disk in the interactive GPT fdisk editor?

<details>
<summary>Show answer</summary>

**Answer:** `sudo gdisk /dev/sdb`

**Explanation:** Use `gdisk -l` for read-only inspection. On a blank disk, gdisk prepares GPT structures in memory; verify the table before committing.

</details>

### 104.1.45 — How can you ask Linux to reread a changed partition table?

<details>
<summary>Show answer</summary>

**Answer:** `sudo partprobe /dev/sdb`

**Explanation:** Check the result with `lsblk`. If the kernel cannot reread a busy device, stop its users safely or reboot before using the new layout. This is supplementary practical knowledge.

</details>

---

## Creating filesystems

### 104.1.18 — How do you create an ext4 filesystem using the generic mkfs frontend?

<details>
<summary>Show answer</summary>

**Answer:** `sudo mkfs -t ext4 /dev/sda1`

**Explanation:** Equivalent: `mkfs.ext4 /dev/sda1` or `mke2fs -t ext4 /dev/sda1`. The generic frontend invokes a filesystem-specific tool; specifying the type explicitly avoids surprises.

</details>

### 104.1.19 — How do ext2, ext3 and ext4 differ?

<details>
<summary>Show answer</summary>

**Answer:** ext2 has no journal; ext3 adds journaling; ext4 adds improvements such as extents and support for larger files and filesystems.

**Explanation:** A journal helps recover filesystem consistency after a crash. It does not replace backups or guarantee that all user data survives. XFS also journals metadata.

</details>

### 104.1.20 — How do you create an XFS filesystem with label archive?

<details>
<summary>Show answer</summary>

**Answer:** `sudo mkfs.xfs -L archive /dev/sdb1`

**Explanation:** XFS is a journaling filesystem suited to large files and concurrent I/O. It can grow but has no supported shrink operation. XFS labels are limited to 12 bytes; ext labels to 16 bytes.

</details>

### 104.1.21 — Which options force filesystem creation over existing signatures?

<details>
<summary>Show answer</summary>

**Answer:** `mke2fs -F`; `mkfs.xfs -f`; `mkfs.btrfs -f`.

**Explanation:** Prompts and safety checks vary with version and device state. FAT and exFAT tools may overwrite without a prompt. Never rely on a warning: verify the device, backups and mount status first. Formatting is destructive, not secure erasure.

</details>

### 104.1.22 — How do you create a VFAT filesystem named STICK?

<details>
<summary>Show answer</summary>

**Answer:** `sudo mkfs.vfat -n STICK /dev/sda5`

**Explanation:** `mkfs.vfat` is an alias of `mkfs.fat`. Use `-F 32` to select FAT32 explicitly. FAT labels are up to 11 characters; FAT does not store native Unix ownership and permissions.

</details>

### 104.1.23 — Which filesystem is suitable for a cross-platform USB drive containing a 6 GiB file?

<details>
<summary>Show answer</summary>

**Answer:** exFAT. FAT32 limits an individual file to 4 GiB minus 1 byte.

**Explanation:** exFAT supports larger files and is widely supported by Windows, macOS and Linux. It does not provide native Unix ownership or permission bits.

</details>

### 104.1.38 — How do you create an exFAT filesystem named TRANSFER?

<details>
<summary>Show answer</summary>

**Answer:** `sudo mkfs.exfat -L TRANSFER /dev/sda6`

**Explanation:** The tool is supplied by exfatprogs. Contrast `-L` for exFAT, ext, XFS and Btrfs with `-n` for FAT.

</details>

### 104.1.39 — How do you create ext3 directly with the common ext-family formatter?

<details>
<summary>Show answer</summary>

**Answer:** `sudo mke2fs -t ext3 /dev/sdb3`

**Explanation:** `mkfs.ext2`, `mkfs.ext3` and `mkfs.ext4` use mke2fs. Explicitly select the desired type when invoking mke2fs directly.

</details>

---

## Btrfs features and management

### 104.1.24 — What is copy-on-write (CoW) in Btrfs?

<details>
<summary>Show answer</summary>

**Answer:** By default, modified data is written to new extents and references are updated rather than overwriting the old extents in place.

**Explanation:** CoW enables efficient snapshots. Btrfs normally checksums data and metadata. Exceptions such as NOCOW files exist; CoW is not a backup or a guarantee against data loss.

</details>

### 104.1.25 — How do you create Btrfs with mirrored data and metadata across two devices?

<details>
<summary>Show answer</summary>

**Answer:** `sudo mkfs.btrfs -d raid1 -m raid1 /dev/sda7 /dev/sdb2`

**Explanation:** `-d` selects data and `-m` metadata profiles. RAID1 stores two copies on different devices; two equal-sized devices provide roughly one device of usable capacity before overhead. Inspect members with `btrfs filesystem show`.

</details>

### 104.1.26 — Does `mkfs.btrfs -m raid1` also mirror file data?

<details>
<summary>Show answer</summary>

**Answer:** No. Metadata and data profiles are independent. Specify `-d raid1` for mirrored data.

**Explanation:** On multiple devices the default data profile has been `single` since btrfs-progs 5.8 (previously RAID0). `single` stores one copy; `dup` stores two copies on one device; RAID0 stripes without redundancy. RAID10 combines striping and mirroring.

</details>

### 104.1.27 — How do you create a Btrfs subvolume named projects?

<details>
<summary>Show answer</summary>

**Answer:** `sudo btrfs subvolume create /mnt/pool/projects`

**Explanation:** A subvolume is a separately mountable filesystem tree sharing storage with other subvolumes, not a fixed-size partition. List subvolumes with `btrfs subvolume list /mnt/pool`; the top-level subvolume has ID 5.

</details>

### 104.1.28 — How do you mount only a Btrfs subvolume named projects?

<details>
<summary>Show answer</summary>

**Answer:** `sudo mount -o subvol=projects /dev/sda7 /mnt/projects`

**Explanation:** The mount point must exist. `subvol=` specifies a path relative to the filesystem top level; `subvolid=` selects by ID.

</details>

### 104.1.29 — How do you enable transparent Btrfs compression using Zstandard?

<details>
<summary>Show answer</summary>

**Answer:** `sudo mount -o compress=zstd /dev/sda7 /mnt/pool`

**Explanation:** Other supported algorithms include `zlib` and `lzo`. Compression applies to eligible newly written data, not automatically to all existing files. `ls -lh` shows logical file size; `btrfs filesystem df` reports allocation and usage by profile.

</details>

### 104.1.30 — What is a Btrfs snapshot and how do you create a read-only one?

<details>
<summary>Show answer</summary>

**Answer:** A snapshot is a subvolume sharing existing data extents with its source. Use `sudo btrfs subvolume snapshot -r /mnt/pool/projects /mnt/pool/projects-snapshot`.

**Explanation:** Initial space overhead is mostly metadata; changes consume additional space. Without `-r`, the snapshot is writable. Use `btrfs subvolume delete` to remove it. Snapshots on the same filesystem are not independent backups.

</details>

---

## Swap space and resizing

### 104.1.31 — How do you initialize and activate a swap partition?

<details>
<summary>Show answer</summary>

**Answer:** `sudo mkswap /dev/sda2` then `sudo swapon /dev/sda2`.

**Explanation:** `mkswap` writes the swap header and normally generates a UUID; `swapon` activates the area. Use `swapoff` to deactivate it before reformatting.

</details>

### 104.1.32 — How do you create a 64 MiB swap file on a suitable ext4 filesystem?

<details>
<summary>Show answer</summary>

**Answer:** Run the following as root:

```bash
umask 077
dd if=/dev/zero of=/swapfile bs=1M count=64
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
```

**Explanation:** Use a new path and ensure sufficient space. Swap files cannot contain holes. Btrfs swap files require special restrictions (including NOCOW); use a supported setup procedure instead of blindly applying the ext4 example.

</details>

### 104.1.41 — How do you make swap activation persistent across reboots?

<details>
<summary>Show answer</summary>

**Answer:** Add an entry to `/etc/fstab`, for example `UUID=SWAP_UUID none swap defaults 0 0`.

**Explanation:** For a swap file use its absolute path instead of UUID. `sudo swapon -a` activates eligible swap entries in fstab.

</details>

### 104.1.42 — How do you list active swap areas and their priorities?

<details>
<summary>Show answer</summary>

**Answer:** `swapon --show`

**Explanation:** The output includes NAME, TYPE, SIZE, USED and PRIO. Higher priority swap areas are preferred. `free -h` shows aggregate RAM and swap usage.

</details>

### 104.1.33 — What is the correct order for growing or shrinking an ext4 partition?

<details>
<summary>Show answer</summary>

**Answer:** Grow: enlarge partition first, then filesystem. Shrink: reduce filesystem first, then partition.

**Explanation:** Use parted `resizepart NUMBER END` to change the partition end and `resize2fs DEVICE [SIZE]` for ext filesystems. Back up first. Shrinking ext4 requires unmounting and checking it with `e2fsck -f`; never cut off filesystem data. XFS cannot shrink.

</details>

### 104.1.44 — How do you expand an ext filesystem to fill its enlarged partition?

<details>
<summary>Show answer</summary>

**Answer:** `sudo resize2fs /dev/sdb3`

**Explanation:** Without a size, resize2fs grows to the available block-device size. Verify that the kernel recognizes the enlarged partition. Mounted ext3/ext4 can generally grow online; offline changes may require an integrity check.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/104-1_Partitions_and_Filesystems.md#1041--create-partitions-and-filesystems)
