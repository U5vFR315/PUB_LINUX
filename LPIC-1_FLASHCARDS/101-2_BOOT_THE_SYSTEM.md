# 101.2 — Boot the System

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 3 | **Flashcards:** 48

## Contents

- [Boot sequence and firmware](#boot-sequence-and-firmware)
- [GRUB and kernel parameters](#grub-and-kernel-parameters)
- [Kernel and initramfs](#kernel-and-initramfs)
- [Init systems and boot completion](#init-systems-and-boot-completion)
- [Boot logs and troubleshooting](#boot-logs-and-troubleshooting)

---

## Boot sequence and firmware

### 101.2.01 — What are the seven stages of a typical Linux boot process?

<details>
<summary>Show hint</summary>

Firmware → bootloader → kernel → init.

</details>

<details>
<summary>Show answer</summary>

**Answer:** 1. Firmware performs POST. 2. Firmware selects a boot device or entry. 3. Firmware starts the bootloader. 4. Bootloader selects a boot entry. 5. Bootloader loads kernel and initramfs. 6. Early userspace locates and mounts the real root filesystem; init takes over. 7. Init starts services and makes login available.

**Explanation:** Each stage passes control to the next; early userspace prepares the real root.

**Example:** UEFI → GRUB → Linux + initramfs → systemd → login.

**Exam Tip:** Memorize the order and the responsibility of each component.

</details>

### 101.2.03 — What is POST?

<details>
<summary>Show answer</summary>

**Answer:** Power-On Self-Test.

**Explanation:** Firmware checks and initializes essential hardware before booting an operating system.

**Exam Tip:** POST occurs before the bootloader.

</details>

### 101.2.04 — How does a traditional BIOS start Linux?

<details>
<summary>Show hint</summary>

Think of the first disk sector.

</details>

<details>
<summary>Show answer</summary>

**Answer:** BIOS loads and executes boot code from the boot sector (typically the MBR).

**Explanation:** The traditional MBR is 512 bytes: boot code area (446 bytes, including optional disk signature), partition table (64 bytes), signature (2 bytes). GRUB loads its remaining components from disk.

**Exam Tip:** BIOS executes boot code; UEFI normally loads an EFI application.

</details>

### 101.2.05 — How does UEFI locate the bootloader?

<details>
<summary>Show hint</summary>

NVRAM and ESP.

</details>

<details>
<summary>Show answer</summary>

**Answer:** A firmware boot entry points to an EFI application on the EFI System Partition (ESP).

**Explanation:** NVRAM stores boot entries and their order. The ESP uses a FAT filesystem.

**Example:** Example: `EFI/debian/grubx64.efi`.

**Exam Tip:** UEFI does not normally execute MBR boot code.

</details>

### 101.2.06 — Where is the EFI System Partition commonly mounted on Debian?

<details>
<summary>Show answer</summary>

**Answer:** `/boot/efi`

**Explanation:** The ESP holds EFI executables; the usual Debian kernel and initramfs files reside in `/boot`. Locations can differ on other distributions.

**Example:** `findmnt /boot/efi`

**Exam Tip:** Do not confuse `/boot` with `/boot/efi`.

</details>

### 101.2.07 — What does UEFI Secure Boot do?

<details>
<summary>Show answer</summary>

**Answer:** Checks EFI executable signatures against trusted and revoked keys or hashes before execution.

**Explanation:** A trusted shim may load GRUB and continue the trust chain.

**Example:** `mokutil --sb-state` (if installed).

**Exam Tip:** Secure Boot is a UEFI security feature, not disk encryption.

</details>

### 101.2.39 — How can you check whether Linux booted in UEFI mode?

<details>
<summary>Show answer</summary>

**Answer:** Check whether `/sys/firmware/efi` exists.

**Explanation:** This directory is normally present on a Linux system booted via UEFI.

**Example:** `test -d /sys/firmware/efi && echo UEFI`

**Exam Tip:** The presence of an ESP alone does not establish the active boot mode.

</details>

---

## GRUB and kernel parameters

### 101.2.08 — Which GRUB menu key edits the selected boot entry?

<details>
<summary>Show answer</summary>

**Answer:** `e`

**Explanation:** The editor lets you modify commands and kernel arguments for the selected entry.

**Example:** Select an entry, press `e`, then locate the `linux` line.

**Exam Tip:** `e` edits; `c` opens the command line.

</details>

### 101.2.09 — How do you boot a modified GRUB menu entry?

<details>
<summary>Show answer</summary>

**Answer:** `Ctrl+X` or `F10`.

**Explanation:** The edited entry is used for this boot only. `Esc` returns to the menu without keeping changes.

**Exam Tip:** Temporary changes do not modify `grub.cfg`.

</details>

### 101.2.10 — How do temporary and permanent GRUB kernel arguments differ?

<details>
<summary>Show hint</summary>

One boot versus future boots.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Edit the menu entry with `e` for one boot. For a persistent change, edit `/etc/default/grub` and regenerate the configuration.

**Explanation:** On Debian, run `sudo update-grub` after editing the defaults.

**Exam Tip:** Avoid editing generated `grub.cfg` directly.

</details>

### 101.2.11 — Which file shows the kernel arguments used for the current boot?

<details>
<summary>Show answer</summary>

**Answer:** `/proc/cmdline`

**Explanation:** The kernel exposes its active command line through procfs.

**Example:** `cat /proc/cmdline`

**Exam Tip:** This shows actual boot arguments, not merely configured defaults.

</details>

### 101.2.12 — Which GRUB variable supplies kernel arguments to all Linux entries?

<details>
<summary>Show answer</summary>

**Answer:** `GRUB_CMDLINE_LINUX`

**Explanation:** Set it in `/etc/default/grub` and regenerate the configuration.

**Example:** `GRUB_CMDLINE_LINUX=""`

**Exam Tip:** The suffix `_DEFAULT` changes the scope.

</details>

### 101.2.13 — How does `GRUB_CMDLINE_LINUX_DEFAULT` differ from `GRUB_CMDLINE_LINUX`?

<details>
<summary>Show answer</summary>

**Answer:** `_DEFAULT` applies to normal Linux entries; the variable without `_DEFAULT` also applies to recovery entries in the standard GRUB configuration.

**Explanation:** The generated entries depend on the distribution's GRUB scripts.

**Example:** `GRUB_CMDLINE_LINUX_DEFAULT="quiet"`

**Exam Tip:** Normal entry and recovery entry are not identical.

</details>

### 101.2.14 — Which kernel argument selects Bash instead of the normal init program?

<details>
<summary>Show answer</summary>

**Answer:** `init=/bin/bash`

**Explanation:** This replaces the normal init executable on the real root filesystem. Normal service initialization is bypassed.

**Example:** In an authorized disposable VM, inspect the GRUB `linux` line.

**Exam Tip:** `init=` selects a program, not a filesystem. Not a normal boot mode.

</details>

### 101.2.15 — Which kernel argument selects the systemd rescue target?

<details>
<summary>Show answer</summary>

**Answer:** `systemd.unit=rescue.target`

**Explanation:** Overrides the default target for the current boot.

**Example:** For a text-only boot instead: `systemd.unit=multi-user.target`.

**Exam Tip:** `systemd.unit=` is interpreted by systemd.

</details>

### 101.2.16 — Which traditional kernel arguments request single-user mode?

<details>
<summary>Show answer</summary>

**Answer:** `single`, `1` or `S`.

**Explanation:** These are conventional single-user boot arguments; systemd recognizes them as rescue-mode aliases.

**Example:** `systemd.unit=rescue.target` is the explicit modern equivalent.

**Exam Tip:** Runlevel 1 corresponds to rescue mode; exact authentication and networking depend on configuration.

</details>

### 101.2.17 — What do `root=`, `ro` and `rw` specify?

<details>
<summary>Show answer</summary>

**Answer:** `root=` identifies the root filesystem; `ro` requests read-only mounting; `rw` requests read-write mounting.

**Explanation:** The kernel or early userspace uses this information to locate and mount `/`. The init system may remount it later.

**Example:** `root=UUID=... ro`

**Exam Tip:** `root=` identifies storage; `init=` identifies a program.

</details>

### 101.2.18 — What do `quiet`, `acpi=off`, `mem=512M` and `maxcpus=2` do?

<details>
<summary>Show answer</summary>

**Answer:** `quiet`: reduce boot messages; `acpi=off`: disable ACPI; `mem=512M`: limit usable memory; `maxcpus=2`: limit CPUs brought online at boot.

**Explanation:** `maxcpus=0` is equivalent to `nosmp` on supported architectures. `vga=ask` is a legacy video option; `rootflags=` supplies root mount options.

**Exam Tip:** These parameters affect the booted kernel, not the VM host. Test disruptive options only in a lab.

</details>

### 101.2.36 — How do you regenerate the GRUB configuration on Debian or Ubuntu?

<details>
<summary>Show answer</summary>

**Answer:** `sudo update-grub`

**Explanation:** It wraps `grub-mkconfig` to generate `/boot/grub/grub.cfg` from defaults and scripts.

**Example:** `sudo grub-mkconfig -o /boot/grub/grub.cfg`

**Exam Tip:** RHEL-family systems commonly use `grub2-mkconfig`; output paths vary with distribution and version.

</details>

### 101.2.40 — Which GRUB commands are used to manually select and start a Linux kernel?

<details>
<summary>Show hint</summary>

Think of locating files, setting the root and loading the images.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `ls`, `set root=...`, `linux`, `initrd`, `boot`.

**Explanation:** `ls` lists devices/files; `set root` selects GRUB's filesystem; `linux` loads the kernel and arguments; `initrd` loads the initial RAM image; `boot` starts the loaded kernel.

**Example:** Example: `ls (hd0,gpt2)/` in the GRUB shell.

**Exam Tip:** GRUB's `root` variable is not the Linux kernel's `root=` argument. Paths depend on the disk layout.

</details>

### 101.2.41 — Which GRUB menu key opens the command line, and how do you return?

<details>
<summary>Show answer</summary>

**Answer:** `c` opens the GRUB command line; `Esc` returns to the menu when available.

**Explanation:** The prompt is normally `grub>`. It is not a Bash shell and has its own commands.

**Example:** `help` or `ls` at the GRUB prompt.

**Exam Tip:** A `grub rescue>` prompt is a more limited recovery environment.

</details>

---

## Kernel and initramfs

### 101.2.19 — Why is an initramfs used during boot?

<details>
<summary>Show hint</summary>

How can Linux read the root filesystem before its storage drivers are available?

</details>

<details>
<summary>Show answer</summary>

**Answer:** It supplies an early RAM-based root filesystem with the drivers and tools needed to access the real root filesystem.

**Explanation:** Early userspace can discover storage, activate LVM or unlock encrypted volumes, mount the real root and switch to it.

**Exam Tip:** The bootloader loads the image; the kernel executes early userspace from it.

</details>

### 101.2.20 — What are the usual initramfs filenames on Debian and RHEL-family systems?

<details>
<summary>Show answer</summary>

**Answer:** Debian: `/boot/initrd.img-VERSION`; RHEL family: `/boot/initramfs-VERSION.img`.

**Explanation:** Both are initial RAM filesystem images, despite the different naming conventions.

**Example:** `ls /boot/init*`

**Exam Tip:** The Debian filename `initrd.img` commonly contains an initramfs, not a legacy initrd filesystem.

</details>

### 101.2.35 — What is the usual filename of the Linux kernel image in `/boot`?

<details>
<summary>Show answer</summary>

**Answer:** `/boot/vmlinuz-VERSION`

**Explanation:** A bootable, typically compressed kernel image; it is separate from the initramfs.

**Example:** `ls /boot/vmlinuz-*`

**Exam Tip:** Kernel image = executable kernel; initramfs = early filesystem.

</details>

### 101.2.42 — What is the difference between initrd and initramfs?

<details>
<summary>Show answer</summary>

**Answer:** Legacy initrd is a RAM disk image; initramfs is normally a compressed cpio archive unpacked into rootfs.

**Explanation:** Both provide early boot resources, but use different mechanisms. Modern distributions generally use initramfs.

**Exam Tip:** The filename alone does not tell you which mechanism is used.

</details>

### 101.2.43 — What happens when early userspace switches to the real root filesystem?

<details>
<summary>Show answer</summary>

**Answer:** It transfers control to the real system's init program, normally `/sbin/init`.

**Explanation:** The early `/init` process prepares the real root, then typically uses a switch-root mechanism and executes the real init. PID 1 remains the first userspace process.

**Exam Tip:** Do not confuse `/init` inside initramfs with `/sbin/init` on the real root.

</details>

---

## Init systems and boot completion

### 101.2.22 — What is init and what is its PID?

<details>
<summary>Show answer</summary>

**Answer:** The first userspace process, PID 1; on most modern distributions it is systemd.

**Explanation:** It manages system startup and supervises services; `/sbin/init` often points to systemd.

**Example:** `ps -p 1 -o pid,comm=`; `readlink -f /sbin/init`

**Exam Tip:** Init is a role, systemd is an implementation.

</details>

### 101.2.23 — How do SysVinit, Upstart and systemd differ?

<details>
<summary>Show answer</summary>

**Answer:** SysVinit uses runlevels and scripts; Upstart uses event-driven jobs; systemd uses units and dependencies.

**Explanation:** systemd can start independent units in parallel. Upstart was used by older Ubuntu releases.

**Exam Tip:** Upstart = events; SysVinit = runlevels; systemd = units and targets.

</details>

### 101.2.24 — When is a normal Linux boot considered complete?

<details>
<summary>Show answer</summary>

**Answer:** When the intended operating state is reached and login or the intended services are ready.

**Explanation:** Desktop systems often use `graphical.target`; servers often use `multi-user.target`. Text login is provided by getty.

**Exam Tip:** A kernel that has started does not mean all userspace services are ready.

</details>

### 101.2.25 — Which component processes `/etc/fstab` during normal startup?

<details>
<summary>Show answer</summary>

**Answer:** Userspace initialization tools, typically systemd.

**Explanation:** `systemd-fstab-generator` translates entries into mount and swap units. Early userspace may also consult fstab; the kernel does not parse it directly.

**Example:** `cat /etc/fstab`

**Exam Tip:** The kernel command line identifies the initial root; fstab describes configured mounts and swap.

</details>

### 101.2.38 — Which command shows systemd's configured default boot target?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl get-default`

**Explanation:** Typical outputs are `multi-user.target` and `graphical.target`. A temporary boot override can differ.

**Example:** `systemctl get-default`

**Exam Tip:** `get-default` reports the configured default, not necessarily the active target.

</details>

### 101.2.44 — Which files and directories are associated with SysVinit?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/inittab` and `/etc/init.d/`.

**Explanation:** `inittab` defines init behavior, including the default runlevel on traditional systems. Init scripts start and stop services; `rcN.d` links commonly organize them.

**Exam Tip:** Detailed runlevel management belongs to Objective 101.3.

</details>

### 101.2.45 — What is the difference between a systemd service unit and a target unit?

<details>
<summary>Show answer</summary>

**Answer:** A `.service` unit describes a service; a `.target` unit groups units and provides synchronization points.

**Explanation:** Dependencies determine what is started and ordering determines when. Independent services may start in parallel.

**Example:** `systemctl list-dependencies multi-user.target`

**Exam Tip:** A target is not a daemon; it is a type of unit.

</details>

---

## Boot logs and troubleshooting

### 101.2.02 — What is the difference between `dmesg` and `journalctl`?

<details>
<summary>Show answer</summary>

**Answer:** `dmesg` reads the current kernel ring buffer; `journalctl` queries the systemd journal.

**Explanation:** The ring buffer is finite and old messages may be overwritten. The journal includes kernel and userspace messages and may retain earlier boots.

**Example:** `sudo dmesg`; `journalctl -b`

**Exam Tip:** `dmesg` is not a complete history of all services.

</details>

### 101.2.21 — What does an `(initramfs)` emergency prompt usually indicate during boot?

<details>
<summary>Show hint</summary>

Which stage has already succeeded?

</details>

<details>
<summary>Show answer</summary>

**Answer:** Early userspace could not complete its work, commonly because the real root filesystem is missing or inaccessible.

**Explanation:** Check root arguments, detected disks, required drivers, LVM or encryption configuration.

**Example:** `cat /proc/cmdline`; `ls /dev`

**Exam Tip:** This is after the kernel starts, unlike `grub rescue>`.

</details>

### 101.2.26 — Which command reads the current kernel ring buffer?

<details>
<summary>Show answer</summary>

**Answer:** `dmesg`

**Explanation:** It displays retained kernel messages, including hardware detection and driver errors. Access may require root privileges.

**Example:** `sudo dmesg | less`

**Exam Tip:** The default timestamps are generally relative to kernel boot.

</details>

### 101.2.27 — Which `dmesg` option clears the kernel ring buffer?

<details>
<summary>Show answer</summary>

**Answer:** `dmesg -C` or `dmesg --clear`.

**Explanation:** Clearing requires appropriate privileges and does not delete messages already captured in the journal.

**Exam Tip:** Destructive diagnostic action: memorize the command but do not clear production logs for practice.

</details>

### 101.2.28 — Which command displays journal entries from the current boot?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl -b` or `journalctl --boot`.

**Explanation:** Filters the journal by the current boot ID.

**Example:** `sudo journalctl -b`

**Exam Tip:** Without `-b`, the journal may include other retained boots.

</details>

### 101.2.29 — Which command displays kernel journal messages for the current boot?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl -k` or `journalctl --dmesg`.

**Explanation:** The `-k` filter selects kernel messages and normally implies the current boot.

**Example:** `journalctl -k -b`

**Exam Tip:** Unlike `dmesg`, journal entries can survive ring-buffer overwrites if collected.

</details>

### 101.2.30 — How do you view journal messages from the previous boot?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl -b -1`

**Explanation:** Boot 0 is current; -1 is previous; -2 is the boot before that, if retained.

**Example:** `journalctl -k -b -1` for previous-boot kernel messages.

**Exam Tip:** Earlier boot data must still exist in the journal.

</details>

### 101.2.31 — Which command lists all boot sessions available in the journal?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl --list-boots`

**Explanation:** Shows boot offsets, boot IDs and the first and last recorded timestamps.

**Exam Tip:** Use these offsets or IDs with `journalctl -b`.

</details>

### 101.2.32 — How do you read the journal from another system mounted under `/mnt`?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl -D /mnt/var/log/journal`

**Explanation:** The `-D` (directory) option reads journal files from the specified directory.

**Example:** `sudo journalctl -D /mnt/var/log/journal`

**Exam Tip:** This is useful for offline boot diagnosis without starting the affected system.

</details>

### 101.2.33 — Where are persistent and volatile systemd journals stored?

<details>
<summary>Show answer</summary>

**Answer:** Persistent: `/var/log/journal/`; volatile: `/run/log/journal/`.

**Explanation:** With `Storage=auto`, the persistent directory's existence determines the default behavior. `Storage=persistent` or `Storage=volatile` can explicitly control it.

**Exam Tip:** Volatile logs normally disappear after a reboot; persistent logs can still be rotated or deleted.

</details>

### 101.2.34 — Which traditional text log files may contain boot and system messages?

<details>
<summary>Show answer</summary>

**Answer:** Debian-family: `/var/log/syslog`; RHEL-family: `/var/log/messages`.

**Explanation:** These depend on the installed and configured syslog service, such as rsyslog. Journal-only systems may lack them.

**Example:** `less /var/log/syslog` (if present).

**Exam Tip:** Do not assume these files exist on every distribution.

</details>

### 101.2.37 — Which `dmesg` options improve timestamp readability?

<details>
<summary>Show answer</summary>

**Answer:** `dmesg -H` (human-readable) and `dmesg -T` (human-readable wall-clock timestamps).

**Explanation:** `-H` provides a human-oriented view; `-T` converts timestamps, which may be inaccurate after suspend/resume.

**Example:** `sudo dmesg -H`

**Exam Tip:** `-H` displays; `-C` clears.

</details>

### 101.2.46 — How can you filter kernel messages by severity or follow new messages?

<details>
<summary>Show answer</summary>

**Answer:** `dmesg -l err,warn` and `dmesg -w`.

**Explanation:** `-l` selects log levels; `-w` waits for new kernel messages.

**Example:** `sudo dmesg -l err,warn`

**Exam Tip:** This filters or follows the ring buffer, not the entire system journal.

</details>

### 101.2.47 — How can you find failed services and error messages from the current boot?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl --failed` and `journalctl -b -p err`.

**Explanation:** The first lists failed units; the second displays journal entries at error priority or more severe.

**Example:** `journalctl -b -u ssh.service` (service name varies).

**Exam Tip:** Filter by unit or priority rather than searching every message manually.

</details>

### 101.2.48 — How do you distinguish GRUB, initramfs and systemd boot failures?

<details>
<summary>Show answer</summary>

**Answer:** `grub rescue>`: bootloader problem; `(initramfs)`: early userspace/root filesystem problem; systemd emergency mode: userspace initialization problem.

**Explanation:** Use the last successful boot stage to narrow down the cause. Example: a failed fstab mount may send systemd into emergency mode.

**Exam Tip:** Troubleshoot the failed layer before changing unrelated settings.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/101-2_Boot_the_System.md#1012--boot-the-system)
