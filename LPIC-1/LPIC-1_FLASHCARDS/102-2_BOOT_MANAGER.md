# 102.2 — Install a Boot Manager

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 2 | **Flashcards:** 45

## Contents

- [Bootloader fundamentals and firmware](#bootloader-fundamentals-and-firmware)
- [GRUB 2 configuration](#grub-2-configuration)
- [GRUB installation and boot recovery](#grub-installation-and-boot-recovery)
- [GRUB Legacy and chainloading](#grub-legacy-and-chainloading)

---

## Bootloader fundamentals and firmware

### 102.2.01 — What does a bootloader do, and how does it differ from a boot manager?

<details>
<summary>Show hint</summary>

Think of loading a kernel versus selecting a boot entry.

</details>

<details>
<summary>Show answer</summary>

**Answer:** A bootloader loads an operating system kernel and transfers control to it. A boot manager also allows selection between boot entries.

**Explanation:** GRUB combines both roles: it can load a Linux kernel and initramfs or transfer control to another bootloader.

**Example:** Firmware → GRUB → kernel and initramfs → init.

**Exam Tip:** A boot menu is not the kernel.

</details>

### 102.2.02 — How does GRUB 2 start on a traditional BIOS system?

<details>
<summary>Show hint</summary>

Think of the first disk sector and the larger embedded image.

</details>

<details>
<summary>Show answer</summary>

**Answer:** BIOS loads boot code from the MBR; this code loads GRUB's `core.img`, which locates GRUB modules and configuration.

**Explanation:** On MBR disks the core image is normally embedded in the post-MBR gap. On GPT disks GRUB normally uses a BIOS Boot Partition instead.

**Example:** BIOS → MBR → core.img → grub.cfg.

**Exam Tip:** The MBR is traditionally 512 bytes; the entire GRUB installation cannot fit there.

</details>

### 102.2.03 — How does UEFI start GRUB?

<details>
<summary>Show answer</summary>

**Answer:** UEFI uses a boot entry stored in NVRAM to launch an EFI executable on the EFI System Partition (ESP).

**Explanation:** In a typical Debian setup, GRUB or a signed shim starts from the ESP and GRUB then reads its main configuration under `/boot`. UEFI does not execute legacy MBR boot code in native UEFI mode.

**Example:** `/boot/efi/EFI/debian/grubx64.efi`.

**Exam Tip:** NVRAM → ESP → EFI executable → GRUB configuration → kernel.

</details>

### 102.2.04 — What is the standard x86-64 UEFI removable-media fallback boot path?

<details>
<summary>Show hint</summary>

The standard filename contains the architecture.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `EFI/BOOT/BOOTX64.EFI` (relative to the ESP).

**Explanation:** Firmware can use this path for removable media and may also use it as a fallback on fixed disks. AArch64 uses `BOOTAA64.EFI`.

**Example:** `/boot/efi/EFI/BOOT/BOOTX64.EFI`.

**Exam Tip:** The fallback path is architecture-specific.

</details>

### 102.2.05 — How can you distinguish GRUB Legacy from GRUB 2?

<details>
<summary>Show answer</summary>

**Answer:** Legacy commonly reports version `0.97` and uses `menu.lst` or `grub.conf`; GRUB 2 reports a 1.9x or 2.x version and uses `grub.cfg`.

**Explanation:** GRUB 2 has a modular architecture and supports modern boot arrangements including GPT and UEFI.

**Example:** `grub-install --version`.

**Exam Tip:** Legacy configuration names differ from GRUB 2.

</details>

### 102.2.06 — What files are normally stored in /boot?

<details>
<summary>Show answer</summary>

**Answer:** Kernel images, initramfs images and bootloader files.

**Explanation:** GRUB must be able to read these files before Linux mounts its root filesystem. A separate `/boot` is useful when the root storage is not readable by the bootloader.

**Example:** `/boot/vmlinuz-VERSION`, `/boot/initrd.img-VERSION`, `/boot/grub/`.

**Exam Tip:** The ESP and `/boot` serve different purposes; a separate `/boot` is not always mandatory.

</details>

---

## GRUB 2 configuration

### 102.2.07 — What is the main GRUB 2 configuration file on Debian and Ubuntu?

<details>
<summary>Show answer</summary>

**Answer:** `/boot/grub/grub.cfg`.

**Explanation:** This is the generated runtime configuration containing GRUB commands and menu entries.

**Example:** `sudo less /boot/grub/grub.cfg`.

**Exam Tip:** Do not confuse it with `/etc/default/grub`.

</details>

### 102.2.08 — Where is the main GRUB 2 configuration on current RHEL and Rocky Linux systems?

<details>
<summary>Show answer</summary>

**Answer:** `/boot/grub2/grub.cfg`.

**Explanation:** Older RHEL UEFI installations may use `/boot/efi/EFI/redhat/grub.cfg` as the main file. On RHEL 9 the ESP file is a forwarding stub; boot entries may also use Boot Loader Specification files.

**Example:** `sudo grub2-mkconfig -o /boot/grub2/grub.cfg`.

**Exam Tip:** Check the distribution and release; do not overwrite a UEFI forwarding stub.

</details>

### 102.2.09 — Why should you avoid editing grub.cfg directly?

<details>
<summary>Show hint</summary>

Is this file an input or generated output?

</details>

<details>
<summary>Show answer</summary>

**Answer:** It is generated automatically and later regeneration can overwrite manual changes.

**Explanation:** Persistent settings belong in `/etc/default/grub`; custom entries normally belong in `/etc/grub.d/40_custom`. The generator also discovers installed kernels.

**Example:** `sudo update-grub` (Debian).

**Exam Tip:** Inputs → generator → generated configuration.

</details>

### 102.2.10 — Which file contains GRUB_TIMEOUT and GRUB_DEFAULT?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/default/grub`.

**Explanation:** This is a shell-style configuration file for the GRUB configuration generator, not the file GRUB normally reads directly at boot.

**Example:** `GRUB_TIMEOUT=5`.

**Exam Tip:** Regenerate `grub.cfg` after changing settings.

</details>

### 102.2.11 — What values can GRUB_DEFAULT contain?

<details>
<summary>Show hint</summary>

Think of zero-based indexes and the environment block.

</details>

<details>
<summary>Show answer</summary>

**Answer:** A zero-based menu index, an entry title or ID, or `saved`.

**Explanation:** `saved` uses the saved entry from the GRUB environment. `GRUB_SAVEDEFAULT=true` can remember a selected entry on supported configurations.

**Example:** `GRUB_DEFAULT=0` selects the first entry.

**Exam Tip:** Counting starts at zero; submenu entries may need a qualified identifier.

</details>

### 102.2.12 — What do GRUB_TIMEOUT=0 and GRUB_TIMEOUT=-1 mean?

<details>
<summary>Show answer</summary>

**Answer:** `0` boots the default entry immediately; `-1` waits indefinitely for user selection.

**Explanation:** Positive values specify the countdown in seconds. `GRUB_TIMEOUT_STYLE` controls how the menu or countdown is displayed.

**Example:** `GRUB_TIMEOUT=-1`.

**Exam Tip:** Zero means no wait, not unlimited wait.

</details>

### 102.2.13 — How do GRUB_CMDLINE_LINUX and GRUB_CMDLINE_LINUX_DEFAULT differ?

<details>
<summary>Show hint</summary>

Think of regular versus recovery entries.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `GRUB_CMDLINE_LINUX` supplies arguments to all generated Linux entries; `GRUB_CMDLINE_LINUX_DEFAULT` supplies additional arguments to normal entries.

**Explanation:** In the standard GRUB generator, recovery entries do not receive the `_DEFAULT` arguments. Some distributions manage kernel arguments through other tools.

**Example:** `GRUB_CMDLINE_LINUX_DEFAULT="quiet"`.

**Exam Tip:** The suffix `_DEFAULT` is not the same as all Linux entries.

</details>

### 102.2.14 — How do you permanently set the GRUB menu timeout to ten seconds on Debian?

<details>
<summary>Show answer</summary>

**Answer:** Set `GRUB_TIMEOUT=10` in `/etc/default/grub`, then run `sudo update-grub`.

**Explanation:** The generated file must be refreshed before the new setting takes effect.

**Example:** `GRUB_TIMEOUT=10`.

**Exam Tip:** Rebooting alone does not regenerate the configuration.

</details>

### 102.2.15 — Which command explicitly generates the Debian GRUB 2 configuration at its normal location?

<details>
<summary>Show hint</summary>

The option stands for output.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo grub-mkconfig -o /boot/grub/grub.cfg`.

**Explanation:** The generator reads settings and executes configuration scripts. Without `-o`, it normally writes the generated configuration to standard output.

**Example:** `grub-mkconfig -o /tmp/grub-test.cfg` generates a separate test file.

**Exam Tip:** `-o` specifies the output file.

</details>

### 102.2.16 — What does update-grub do on Debian and Ubuntu?

<details>
<summary>Show answer</summary>

**Answer:** It is a wrapper around `grub-mkconfig -o /boot/grub/grub.cfg`.

**Explanation:** Both commands regenerate the main configuration; they do not reinstall GRUB boot code.

**Example:** `sudo update-grub`.

**Exam Tip:** Do not run both as mandatory consecutive steps.

</details>

### 102.2.17 — Which command regenerates the main GRUB configuration on modern Rocky Linux?

<details>
<summary>Show answer</summary>

**Answer:** `sudo grub2-mkconfig -o /boot/grub2/grub.cfg`.

**Explanation:** The command and directory names differ from Debian. Older RHEL UEFI releases used a different configuration path.

**Example:** `sudo grub2-mkconfig -o /boot/grub2/grub.cfg`.

**Exam Tip:** Remember the `2` in both the command and directory.

</details>

### 102.2.18 — What is /etc/grub.d/ used for?

<details>
<summary>Show answer</summary>

**Answer:** It contains executable scripts that generate sections of `grub.cfg`.

**Explanation:** Scripts are processed in filename order. Common examples are `00_header`, `10_linux`, `30_os-prober` and `40_custom`. Disabled scripts are not executed.

**Example:** `ls -l /etc/grub.d/`.

**Exam Tip:** Settings: `/etc/default/grub`; generator scripts: `/etc/grub.d/`.

</details>

### 102.2.19 — Where should custom GRUB 2 menu entries normally be added on Debian?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/grub.d/40_custom`, followed by `sudo update-grub`.

**Explanation:** Keep the existing script header intact; append valid GRUB menu syntax. The generator incorporates the custom entries.

**Example:** `sudoedit /etc/grub.d/40_custom`.

**Exam Tip:** Do not add permanent entries directly to generated `grub.cfg`.

</details>

### 102.2.20 — What are the essential commands in a typical GRUB 2 Linux menu entry?

<details>
<summary>Show hint</summary>

Select a device, load a kernel, load an initial RAM filesystem.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `menuentry`, `set root` or `search`, `linux`, and `initrd`.

**Explanation:** The entry selects the filesystem containing the boot files, loads the kernel with its arguments, then loads the initial RAM filesystem.

**Example:**

```text
menuentry 'Linux' {
    set root=(hd0,gpt2)
    linux /vmlinuz-VERSION root=/dev/sda3 ro
    initrd /initrd.img-VERSION
}
```

**Exam Tip:** The example assumes a separate `/boot` partition and matching installed image names.

</details>

### 102.2.21 — How does GRUB's root variable differ from the Linux kernel parameter root=?

<details>
<summary>Show hint</summary>

One is a GRUB variable; the other is a kernel argument.

</details>

<details>
<summary>Show answer</summary>

**Answer:** GRUB's `root` identifies the device from which GRUB reads files; the kernel's `root=` identifies the Linux root filesystem.

**Explanation:** They may refer to different partitions when `/boot` is separate.

**Example:** `set root=(hd0,gpt2)` versus `root=/dev/sda3`.

**Exam Tip:** GRUB root ≠ Linux root filesystem.

</details>

### 102.2.22 — Why might GRUB use /vmlinuz-VERSION instead of /boot/vmlinuz-VERSION?

<details>
<summary>Show answer</summary>

**Answer:** If GRUB's root is the separate `/boot` partition, the kernel is at the top of that filesystem.

**Explanation:** GRUB paths are relative to the filesystem selected by GRUB, not the mounted Linux directory tree. If `/boot` is part of the root filesystem, the `/boot/` prefix is usually needed.

**Example:** `linux /vmlinuz-VERSION root=/dev/sda3 ro`.

**Exam Tip:** Always determine which filesystem GRUB is reading.

</details>

### 102.2.23 — How does GRUB 2 number disks and partitions compared with GRUB Legacy?

<details>
<summary>Show hint</summary>

Disk numbering is unchanged; partition numbering differs.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Both count disks from zero. GRUB 2 counts partitions from one; Legacy counts partitions from zero.

**Explanation:** GRUB 2 can explicitly identify partition table types as `gpt` or `msdos`. GRUB disk order need not match Linux device order.

**Example:** First partition: GRUB 2 `(hd0,gpt1)` or `(hd0,msdos1)`; Legacy `(hd0,0)`.

**Exam Tip:** `(hd0,1)` means different partitions in the two versions.

</details>

### 102.2.24 — Why might Windows be missing from a generated GRUB menu?

<details>
<summary>Show answer</summary>

**Answer:** OS detection may be disabled or `os-prober` may be missing.

**Explanation:** GRUB 2.06 and later disable automatic OS probing by default upstream; distribution defaults vary. On a trusted dual-boot system, install `os-prober` and enable probing if necessary.

**Example:** `GRUB_DISABLE_OS_PROBER=false`, then `sudo update-grub`.

**Exam Tip:** Enable probing deliberately; it is not required for a Linux-only system.

</details>

### 102.2.25 — How do you set a saved default or request a one-time GRUB boot entry?

<details>
<summary>Show answer</summary>

**Answer:** Use `grub-set-default ENTRY` for a saved default or `grub-reboot ENTRY` for the next boot.

**Explanation:** These tools use the GRUB environment block (`grubenv`) and normally require `GRUB_DEFAULT=saved` with a working writable environment. Use the correct menu index, title or ID.

**Example:** `sudo grub-reboot 1`.

**Exam Tip:** A one-time entry is not the permanent default.

</details>

### 102.2.26 — Which utility checks the syntax of a GRUB 2 configuration file?

<details>
<summary>Show answer</summary>

**Answer:** `grub-script-check`.

**Explanation:** It checks GRUB script syntax without rebooting; it cannot guarantee that referenced disks, kernel images or boot paths are correct.

**Example:** `sudo grub-script-check /boot/grub/grub.cfg`.

**Exam Tip:** Syntax validation does not prove that the system will boot.

</details>

---

## GRUB installation and boot recovery

### 102.2.27 — Which keys control the GRUB 2 boot menu and entry editor?

<details>
<summary>Show answer</summary>

**Answer:** Arrow keys select, `Enter` boots, `e` edits, `c` opens the command line, and `Esc` returns or discards edits; `Ctrl+X` or `F10` boots an edited entry.

**Explanation:** Tab completion helps find commands and filenames at the GRUB command line.

**Example:** `e` → edit the `linux` line → `Ctrl+X`.

**Exam Tip:** `e` edits; `c` enters the command line.

</details>

### 102.2.28 — How long do changes made with e in the GRUB menu last?

<details>
<summary>Show answer</summary>

**Answer:** For the current boot attempt only.

**Explanation:** GRUB does not write those edits back to its generated configuration. For a permanent change, edit the configuration inputs and regenerate.

**Example:** Append `systemd.unit=rescue.target` for one boot.

**Exam Tip:** Temporary menu edits are not persistent configuration.

</details>

### 102.2.29 — Which kernel parameter requests systemd rescue mode from GRUB?

<details>
<summary>Show answer</summary>

**Answer:** `systemd.unit=rescue.target`.

**Explanation:** The legacy argument `single` is also understood by systemd. Rescue mode starts a minimal maintenance environment; authentication and availability depend on system configuration.

**Example:** Append `systemd.unit=rescue.target` to the `linux` line.

**Exam Tip:** Rescue mode is a systemd target, not the GRUB rescue shell.

</details>

### 102.2.30 — What is the command sequence to boot Linux manually from grub>?

<details>
<summary>Show hint</summary>

Four commands: select, load, load, start.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Select the boot filesystem, load the kernel, load the matching initramfs, then run `boot`.

**Explanation:** Use `ls` and tab completion to discover the actual devices and filenames. The example assumes a separate `/boot` on GPT partition 1 and Linux root on partition 2.

**Example:**

```text
set root=(hd0,gpt1)
linux /vmlinuz-VERSION root=/dev/sda2 ro
initrd /initrd.img-VERSION
boot
```

**Exam Tip:** Use actual image names and the correct kernel `root=` value.

</details>

### 102.2.31 — How can grub rescue> be returned to normal GRUB mode?

<details>
<summary>Show hint</summary>

Find the module directory and load normal mode.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Set `root` and `prefix` to the correct bootloader location, load `normal`, then execute it.

**Explanation:** Use `ls` to locate the GRUB directory. The example assumes `/boot` is part of the root filesystem. On a separate `/boot`, use `/grub` instead of `/boot/grub`. This only works if compatible modules can be read.

**Example:**

```text
set root=(hd0,gpt1)
set prefix=(hd0,gpt1)/boot/grub
insmod normal
normal
```

**Exam Tip:** `grub rescue>` indicates an early GRUB problem; permanent repair may require rescue media.

</details>

### 102.2.32 — Which command installs GRUB 2 on the first SATA disk of a BIOS-based x86 system?

<details>
<summary>Show hint</summary>

Target a disk, not a partition.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo grub-install /dev/sda`.

**Explanation:** With the BIOS GRUB platform installed, target the whole boot disk, not a filesystem partition. On BIOS/GPT, a BIOS Boot Partition is normally required.

**Example:** `sudo grub-install --target=i386-pc /dev/sda`.

**Exam Tip:** Verify the disk with `lsblk` first: this writes bootloader data.

</details>

### 102.2.33 — What does grub-install do, and does it generate the main boot menu?

<details>
<summary>Show answer</summary>

**Answer:** It installs GRUB boot code and supporting files; it does not generate the main `grub.cfg` menu.

**Explanation:** On BIOS it installs disk boot code and a core image. On UEFI it installs EFI files and normally registers a firmware boot entry. A separate configuration generation step is needed.

**Example:** `sudo grub-install /dev/sda` (BIOS), then `sudo update-grub` (Debian).

**Exam Tip:** Installation and configuration generation are different operations.

</details>

### 102.2.34 — How do you install BIOS GRUB using a target system's /boot mounted at /mnt/boot?

<details>
<summary>Show hint</summary>

Specify the target boot directory.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo grub-install --target=i386-pc --boot-directory=/mnt/boot /dev/sda`.

**Explanation:** The boot directory option directs GRUB's supporting files into the target boot filesystem. The target disk and mount arrangement must be verified; generate the target configuration separately, commonly from a chroot.

**Example:** `--boot-directory=/mnt/boot`.

**Exam Tip:** Do not accidentally install files into the rescue environment's `/boot`.

</details>

### 102.2.35 — What should you try first if a newly installed Linux kernel fails to boot?

<details>
<summary>Show answer</summary>

**Answer:** Select a previous working kernel or a recovery entry in the GRUB menu.

**Explanation:** Debian commonly places these entries in an Advanced options submenu. If no entry boots, use external rescue media and inspect or repair the installed system.

**Example:** Choose an older kernel with its matching initramfs.

**Exam Tip:** Retain a tested previous kernel as a fallback.

</details>

### 102.2.36 — Which operation changes GRUB's installation, permanent menu settings, or only the current boot?

<details>
<summary>Show answer</summary>

**Answer:** `grub-install` installs the loader; `update-grub` or `grub-mkconfig` regenerates permanent configuration; `e` makes temporary edits.

**Explanation:** Choose the operation according to what has failed or changed. A modified timeout does not require reinstalling the bootloader.

**Example:** Change `GRUB_TIMEOUT` → `sudo update-grub`.

**Exam Tip:** Install = where; generate = what; edit = this boot.

</details>

### 102.2.37 — How is GRUB 2 installed in x86-64 UEFI mode on a typical Debian-style system?

<details>
<summary>Show hint</summary>

Select the EFI platform and the mounted ESP.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo grub-install --target=x86_64-efi --efi-directory=/boot/efi --bootloader-id=debian`.

**Explanation:** This requires the correct EFI packages, a mounted ESP and appropriate firmware access for registering an NVRAM entry. Generate the menu separately. For Secure Boot use distribution-supported signed packages and procedures; RHEL UEFI repair generally uses package reinstallation rather than `grub2-install`.

**Example:** `findmnt /boot/efi` checks the ESP mount.

**Exam Tip:** Do not use the BIOS installation procedure as a universal UEFI repair command.

</details>

### 102.2.38 — Which Linux command displays UEFI boot entries and their order?

<details>
<summary>Show answer</summary>

**Answer:** `efibootmgr`, or `efibootmgr -v` for additional details.

**Explanation:** It displays firmware entries and `BootOrder` when EFI variables are accessible. `BootCurrent` identifies the entry used for the current boot.

**Example:** `sudo efibootmgr -v`.

**Exam Tip:** UEFI firmware boot order is different from the GRUB menu order.

</details>

### 102.2.39 — What alternative boot locations or backup boot options should an administrator prepare?

<details>
<summary>Show answer</summary>

**Answer:** A previous kernel, a recovery entry, bootable rescue media and, where appropriate, a separately bootable disk or an EFI fallback loader.

**Explanation:** A second disk is only useful as a boot fallback if its boot files and required system data remain accessible. Test recovery paths in advance.

**Example:** A bootable rescue USB plus a known-good older kernel.

**Exam Tip:** A backup bootloader alone does not replace data backups.

</details>

---

## GRUB Legacy and chainloading

### 102.2.40 — Which configuration files are associated with GRUB Legacy?

<details>
<summary>Show answer</summary>

**Answer:** `/boot/grub/menu.lst` or `/boot/grub/grub.conf` (historically common on Red Hat).

**Explanation:** Legacy configuration can be edited directly, although distribution tools may also maintain it. Red Hat often provided `menu.lst` as a symlink to `grub.conf`.

**Example:** `/boot/grub/menu.lst`.

**Exam Tip:** Legacy uses `menu.lst` or `grub.conf`; GRUB 2 uses `grub.cfg`.

</details>

### 102.2.41 — What does a typical GRUB Legacy Linux menu entry look like?

<details>
<summary>Show answer</summary>

**Answer:** It uses `title`, `root`, `kernel` and `initrd`; global settings include `default` and `timeout`.

**Explanation:** Legacy uses zero-based partition numbering and the `kernel` command rather than GRUB 2's `linux` command.

**Example:**

```text
default 0
timeout 5
title Linux
    root (hd0,0)
    kernel /vmlinuz-VERSION root=/dev/sda2 ro
    initrd /initrd.img-VERSION
```

**Exam Tip:** Legacy `kernel` ≠ GRUB 2 `linux`.

</details>

### 102.2.42 — Which GRUB Legacy shell commands install GRUB into the MBR of the first disk?

<details>
<summary>Show hint</summary>

Select the partition and install to the whole disk.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `root (hd0,0)` followed by `setup (hd0)` and `quit`, assuming the first partition contains the GRUB files.

**Explanation:** `root` selects the boot files; `setup` installs GRUB on the target disk. Legacy installations may also use `grub-install /dev/sda`.

**Example:**

```text
root (hd0,0)
setup (hd0)
quit
```

**Exam Tip:** The whole disk is `(hd0)`, not `(hd0,0)`.

</details>

### 102.2.43 — What does chainloader +1 do?

<details>
<summary>Show answer</summary>

**Answer:** In BIOS mode it loads the first sector of the selected partition to transfer control to another bootloader.

**Explanation:** This is a traditional way to boot Windows. In UEFI mode, chainloading instead targets an EFI executable.

**Example:** `chainloader +1` (BIOS); `chainloader /EFI/Microsoft/Boot/bootmgfw.efi` (UEFI, with the ESP selected).

**Exam Tip:** Chainloading starts another loader rather than loading a Linux kernel directly.

</details>

### 102.2.44 — What are stage1, stage1.5 and stage2 in GRUB Legacy?

<details>
<summary>Show answer</summary>

**Answer:** Stage 1 is the small initial loader; optional stage 1.5 adds filesystem access; stage 2 provides the full loader and menu.

**Explanation:** Stage 1 is commonly installed in the MBR, stage 1.5 may occupy the embedding area, and stage 2 resides in the GRUB directory.

**Example:** `/boot/grub/stage2`.

**Exam Tip:** Do not confuse Legacy stages with GRUB 2's `core.img` architecture.

</details>

### 102.2.45 — How do you manually boot Linux from the GRUB Legacy command line?

<details>
<summary>Show hint</summary>

The kernel-loading command differs from GRUB 2.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Use `root`, `kernel`, `initrd` and `boot` in that order.

**Explanation:** The example assumes a separate boot partition and a matching kernel/initrd pair. Unlike GRUB 2, the partition index starts at zero.

**Example:**

```text
root (hd0,0)
kernel /vmlinuz-VERSION root=/dev/sda2 ro
initrd /initrd.img-VERSION
boot
```

**Exam Tip:** Legacy uses `kernel`; GRUB 2 uses `linux`.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/102-2_Boot_Manager.md#1022--install-a-boot-manager)
