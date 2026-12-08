# 101.1 — Determine and Configure Hardware Settings

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 2 | **Flashcards:** 44
## Contents

- [Device activation and inspection](#device-activation-and-inspection)
- [Kernel information and hardware resources](#kernel-information-and-hardware-resources)
- [Kernel modules](#kernel-modules)
- [Device files and storage](#device-files-and-storage)
- [udev, USB and D-Bus](#udev-usb-and-d-bus)
- [References](#references)

---

## Device activation and inspection

### 101.1.03 — What are integrated peripherals, and where can they be enabled or disabled?

<details>
<summary>Show answer</summary>

**Answer:** In the BIOS/UEFI setup.

**Explanation:** Integrated peripherals are motherboard devices such as onboard audio, LAN and USB controllers.

**Example:** Example: set Onboard Audio to Disabled.

</details>

### 101.1.04 — How does disabling hardware in firmware differ from blacklisting a kernel module?

<details>
<summary>Show hint</summary>

Compare device detection with driver availability.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Firmware can hide or disable the device; a module blacklist suppresses automatic loading of that module.

**Explanation:** A PCI device may still appear in `lspci` without a working driver. Blacklisting is not a complete security block.

**Example:** Check `lspci -k`.

</details>

### 101.1.02 — What is the difference between `lspci`, `lsusb` and `lsmod`?

<details>
<summary>Show answer</summary>

**Answer:** `lspci`: PCI/PCIe devices; `lsusb`: USB devices; `lsmod`: loaded kernel modules.

**Explanation:** Hardware enumeration is not the same as driver loading. Not every module is a hardware driver.

</details>

### 101.1.11 — Which command shows PCI devices together with their kernel drivers?

<details>
<summary>Show hint</summary>

The option refers to the kernel.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `lspci -k`

**Explanation:** Distinguish `Kernel driver in use` (active driver) from `Kernel modules` (candidate modules).

**Example:** `lspci -s 00:03.0 -k`

</details>

### 101.1.29 — How do you inspect PCI addresses, IDs, resources and topology?

<details>
<summary>Show answer</summary>

**Answer:** `lspci -nn`, `lspci -v`, `lspci -t`

**Explanation:** `-nn` shows names and numeric IDs; `-v` shows details such as IRQs and memory regions; `-t` shows the bus tree. `-s` filters by PCI address; `-d` by vendor/device ID.

**Example:** `lspci -nn -d 8086:`; `lspci -s 00:03.0 -v`

</details>

### 101.1.30 — What does the PCI address `0000:00:03.0` identify?

<details>
<summary>Show answer</summary>

**Answer:** Domain `0000`, bus `00`, device `03`, function `0`.

**Explanation:** PCI addresses are hexadecimal. The domain is often omitted from normal output.

**Example:** `lspci -D`

</details>

### 101.1.12 — Which command displays the USB device tree, drivers and connection speeds?

<details>
<summary>Show hint</summary>

Think of a tree.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `lsusb -t`

**Explanation:** The tree shows hubs, ports, device classes, driver bindings and speeds.

</details>

### 101.1.31 — How do you inspect a specific USB device?

<details>
<summary>Show answer</summary>

**Answer:** `lsusb -s BUS:DEVICE` or `lsusb -d VENDOR:PRODUCT`.

**Explanation:** Bus/device numbers are normally decimal; vendor/product IDs are hexadecimal. `-v` requests detailed descriptors.

**Example:** `lsusb -s 002:003`; `lsusb -d 0781:5567`

</details>

---

## Kernel information and hardware resources

### 101.1.09 — What is the difference between `/proc`, `/sys` and `/dev`?

<details>
<summary>Show answer</summary>

**Answer:** `/proc` = kernel/process information; `/sys` = device model; `/dev` = device nodes.

**Explanation:** The first two are virtual kernel filesystems; `/dev` provides interfaces to devices.

**Example:** `cat /proc/cpuinfo`; `ls /sys/class/net`; `ls -l /dev`

</details>

### 101.1.05 — Which file contains CPU information?

<details>
<summary>Show answer</summary>

**Answer:** `/proc/cpuinfo`

**Explanation:** Shows logical processors and architecture-specific details such as model and CPU flags.

**Example:** `cat /proc/cpuinfo`

</details>

### 101.1.06 — Which file shows interrupt assignments and counters?

<details>
<summary>Show hint</summary>

Think of the full name of IRQ.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/proc/interrupts`

**Explanation:** An IRQ (Interrupt Request) allows hardware to request CPU attention. Counters are commonly shown per CPU.

**Example:** `cat /proc/interrupts`

</details>

### 101.1.07 — Which file lists allocated I/O port ranges?

<details>
<summary>Show hint</summary>

Hardware addresses, not network port numbers.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/proc/ioports`

**Explanation:** I/O ports are hardware access addresses, especially on x86; they are not TCP/UDP ports.

**Example:** `sudo cat /proc/ioports`

</details>

### 101.1.08 — Which file lists allocated legacy DMA channels?

<details>
<summary>Show hint</summary>

Think of the initials of Direct Memory Access.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/proc/dma`

**Explanation:** DMA (Direct Memory Access) lets hardware transfer data to or from memory with limited CPU involvement. The file may be absent on some architectures.

**Example:** `cat /proc/dma`

</details>

### 101.1.10 — Where is sysfs mounted, and what are its main directories?

<details>
<summary>Show answer</summary>

**Answer:** `/sys`

**Explanation:** `devices`: hierarchy; `bus`: bus types; `class`: device functions; `block`: storage; `module`: kernel modules.

**Example:** `ls /sys/class/net`; `ls /sys/block`

</details>

---

## Kernel modules

### 101.1.32 — What is a kernel module, and where are module files stored?

<details>
<summary>Show answer</summary>

**Answer:** Loadable kernel code, usually in `/lib/modules/$(uname -r)/`.

**Explanation:** Modules add functionality such as drivers or filesystems. Built-in drivers do not appear in `lsmod`. Module files typically end in `.ko` (possibly compressed).

**Example:** `modinfo -n dummy`

</details>

### 101.1.13 — What does the `Used by` column in `lsmod` mean?

<details>
<summary>Show hint</summary>

Which modules need this module, rather than which modules it needs?

</details>

<details>
<summary>Show answer</summary>

**Answer:** The module's reference count, followed by dependent module names when available.

**Explanation:** A positive count generally prevents normal unloading. `lsmod` formats information from `/proc/modules`.

**Example:** `lsmod`; `cat /proc/modules`

</details>

### 101.1.19 — Which command shows only the parameters of the `dummy` module?

<details>
<summary>Show answer</summary>

**Answer:** `modinfo -p dummy`

**Explanation:** `modinfo` also shows description, dependencies, license and filename; `-n` shows the filename.

**Example:** `modinfo dummy`

</details>

### 101.1.14 — What is the difference between `modprobe 8021q` and `modprobe -r 8021q`?

<details>
<summary>Show hint</summary>

The removal option is a single lowercase letter.

</details>

<details>
<summary>Show answer</summary>

**Answer:** The first loads the module and its dependencies; the second removes it and unused dependencies.

**Explanation:** Normal removal fails if the module is still in use. Modules that depend on the target are not automatically removed by ordinary `-r`.

**Example:** `modinfo -F depends 8021q`

</details>

### 101.1.33 — How do `insmod`, `rmmod` and `modprobe` differ?

<details>
<summary>Show answer</summary>

**Answer:** `insmod` inserts a module file; `rmmod` removes a named module; `modprobe` handles module dependencies.

**Explanation:** Prefer `modprobe` for normal administration. `insmod` does not automatically load dependencies.

**Example:** `sudo insmod ./example.ko`; `sudo rmmod dummy`

</details>

### 101.1.34 — Which command rebuilds the kernel module dependency database?

<details>
<summary>Show hint</summary>

The command name combines dependency and module.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `depmod -a`

**Explanation:** Generates dependency and alias information used by `modprobe` in the kernel's module directory.

**Example:** `sudo depmod -a`

</details>

### 101.1.15 — How do you unload the `usb_storage` module immediately?

<details>
<summary>Show answer</summary>

**Answer:** `sudo modprobe -r usb_storage`

**Explanation:** Unmount and safely remove affected storage first; the module must not be in use. It can be loaded again later.

**Example:** `lsmod`

</details>

### 101.1.16 — Where do persistent `modprobe` configuration files belong?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/modprobe.d/`

**Explanation:** Use files ending in `.conf` for options, aliases and blacklist directives. `/etc/modprobe.conf` is a legacy path, not the normal configuration file for modern kmod.

**Example:** `/etc/modprobe.d/local.conf`

</details>

### 101.1.17 — Which line suppresses automatic loading through aliases of `usb_storage`?

<details>
<summary>Show hint</summary>

A configuration directive rather than a shell command.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `blacklist usb_storage`

**Explanation:** A blacklist does not unload an existing module or reliably prevent explicit loading, dependency loading or built-in drivers.

**Example:** Place the line in `/etc/modprobe.d/local.conf`.

</details>

### 101.1.18 — How do you persistently set the `snd_hda_intel` parameter `power_save` to `1`?

<details>
<summary>Show hint</summary>

Use the module configuration directive for parameters.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `options snd_hda_intel power_save=1`

**Explanation:** Place the line in a `.conf` file under `/etc/modprobe.d/`. Parameters apply when the module is loaded.

**Example:** Check available parameters with `modinfo -p snd_hda_intel`.

</details>

### 101.1.35 — How do you load a module with a parameter for the current load?

<details>
<summary>Show answer</summary>

**Answer:** `sudo modprobe dummy numdummies=1`

**Explanation:** The parameter follows the module name. This example requests one dummy network interface when loading an unloaded module.

**Example:** `ls /sys/class/net`

</details>

### 101.1.36 — Where can an administrator configure modules to load at boot?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/modules-load.d/`

**Explanation:** On systemd systems, a `.conf` file contains module names, one per line. This is different from module options in `/etc/modprobe.d/`.

**Example:** File `/etc/modules-load.d/dummy.conf` containing `dummy`.

</details>

---

## Device files and storage

### 101.1.23 — What do `b` and `c` mean at the start of `ls -l` output for device nodes?

<details>
<summary>Show answer</summary>

**Answer:** `b` = block device; `c` = character device.

**Explanation:** Block devices support block-oriented access, often random access; character devices provide character-oriented interfaces.

**Example:** `ls -l /dev/sda /dev/null`

</details>

### 101.1.37 — What are major and minor device numbers?

<details>
<summary>Show hint</summary>

Two numbers replace the size field.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Major identifies a registered device driver/type; minor distinguishes instances within that numbering scheme.

**Explanation:** They are shown instead of file size for device nodes. Example: `8, 0` for a typical `/dev/sda`.

**Example:** `ls -l /dev/sda`

</details>

### 101.1.20 — How are common mass storage devices named in Linux?

<details>
<summary>Show answer</summary>

**Answer:** SATA/SCSI/USB: `/dev/sdX`; NVMe: `/dev/nvme0n1`; MMC/eMMC: `/dev/mmcblk0`; optical: `/dev/sr0`.

**Explanation:** Naming depends on the device interface/driver rather than whether storage is HDD or SSD. Virtio disks often use `/dev/vda`.

**Example:** `lsblk`

</details>

### 101.1.21 — What is the first partition of the first NVMe namespace?

<details>
<summary>Show hint</summary>

The disk name already ends in a digit.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/dev/nvme0n1p1`

**Explanation:** `nvme0`: controller; `n1`: namespace; `p1`: partition. MMC also uses `p`, e.g. `/dev/mmcblk0p1`.

**Example:** SATA example: `/dev/sda1` (no `p`).

</details>

### 101.1.22 — What do the legacy device names `/dev/hda`, `/dev/hdc` and `/dev/fd0` mean?

<details>
<summary>Show answer</summary>

**Answer:** First IDE drive, master on the second IDE channel, and first floppy drive, respectively.

**Explanation:** Modern Linux commonly exposes ATA drives as `sdX`. Master/slave terminology does not apply to `sda`/`sdb`.

</details>

### 101.1.38 — Which commands identify block devices, filesystem types, labels and UUIDs?

<details>
<summary>Show answer</summary>

**Answer:** `lsblk -f` and `blkid`.

**Explanation:** `lsblk` displays the device hierarchy; `blkid` probes filesystem/partition identifiers. Use root for direct probing if needed.

**Example:** `lsblk -f`; `sudo blkid /dev/sda1`

</details>

### 101.1.39 — Why are `/dev/disk/by-uuid/` and `/dev/disk/by-id/` useful?

<details>
<summary>Show answer</summary>

**Answer:** They provide persistent links to devices using filesystem UUIDs or hardware identifiers.

**Explanation:** Names such as `/dev/sda` may change with detection order. Cloned filesystems may share a UUID.

**Example:** `ls -l /dev/disk/by-uuid/`

</details>

### 101.1.40 — What is the difference between `/dev/null` and `/dev/zero`?

<details>
<summary>Show answer</summary>

**Answer:** `/dev/null` discards writes and returns EOF on read; `/dev/zero` returns an unlimited stream of zero bytes.

**Explanation:** Both are character devices. Use `/dev/null` to discard output and `/dev/zero` as a source of zero-filled data.

**Example:** `printf 'test' >/dev/null`; `head -c 8 /dev/zero`

</details>

---

## udev, USB and D-Bus

### 101.1.24 — What does udev do?

<details>
<summary>Show answer</summary>

**Answer:** It processes device events and applies rules for device permissions, ownership, persistent links and automatic module loading.

**Explanation:** On modern systems the kernel/devtmpfs creates device nodes; udev configures them. The daemon is commonly `systemd-udevd`.

**Example:** `ls -l /dev/disk/by-id/`

</details>

### 101.1.01 — What happens when a USB storage device is plugged in?

<details>
<summary>Show hint</summary>

Follow the path from the physical bus to user-space applications.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Kernel detects it → exposes it in sysfs → driver binds (module loaded if needed) → device node appears → udev applies rules → storage services may notify desktop apps through D-Bus.

**Explanation:** This is a typical simplified sequence; drivers may already be loaded. A USB stick is not necessarily `/dev/sdb`.

**Example:** Observe with `udevadm monitor`.

</details>

### 101.1.26 — What is the difference between hotplug and coldplug?

<details>
<summary>Show answer</summary>

**Answer:** Hotplug: connect/remove hardware while the system runs. Coldplug: discover hardware already present at boot.

**Explanation:** Boot-time device events can be replayed with `udevadm trigger`.

**Example:** USB stick inserted while running = hotplug.

</details>

### 101.1.25 — Where do custom udev rules belong?

<details>
<summary>Show hint</summary>

Administrator rules belong under `/etc`.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/etc/udev/rules.d/`

**Explanation:** Rules end in `.rules` and run in lexicographic filename order. For identical filenames, `/etc` overrides `/run` and `/usr/lib`.

**Example:** `/etc/udev/rules.d/99-local.rules`

</details>

### 101.1.41 — Which commands monitor device events and inspect udev attributes?

<details>
<summary>Show answer</summary>

**Answer:** `udevadm monitor` and `udevadm info --attribute-walk --name=/dev/sdb`.

**Explanation:** Monitoring shows kernel and udev events; the attribute walk exposes values usable in rules.

**Example:** `udevadm monitor --property --subsystem-match=block`

</details>

### 101.1.42 — How do you reload udev rules and reprocess device events?

<details>
<summary>Show hint</summary>

First reload the configuration, then replay events.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo udevadm control --reload-rules`, then `sudo udevadm trigger`.

**Explanation:** Reloading alone does not apply changes to existing devices. Triggering replays events; use a test VM or target a specific device.

</details>

### 101.1.27 — What is D-Bus, and how do its two common buses differ?

<details>
<summary>Show hint</summary>

Think of communication between processes.

</details>

<details>
<summary>Show answer</summary>

**Answer:** D-Bus is an IPC (inter-process communication) message system. The system bus connects system services; the session/user bus connects user applications.

**Explanation:** A storage service such as UDisks can notify a file manager. D-Bus does not load drivers or create device nodes.

**Example:** `busctl list`; `dbus-monitor --session`

</details>

### 101.1.28 — How can automatic USB storage driver loading be discouraged without disabling USB keyboards and mice?

<details>
<summary>Show answer</summary>

**Answer:** Blacklist `usb_storage` and `uas` in `/etc/modprobe.d/`; keyboards and mice normally use HID drivers such as `usbhid`.

**Explanation:** This is not a complete USB security policy. Already loaded modules, built-in drivers and explicit loading require separate handling. Never unload a driver from active storage.

**Example:** Two configuration lines: `blacklist usb_storage` and `blacklist uas`.

</details>

### 101.1.44 — How do you safely remove a USB storage device?

<details>
<summary>Show answer</summary>

**Answer:** Unmount its mounted filesystems before unplugging it.

**Explanation:** Unmounting completes filesystem writes and detaches the filesystem. Identify the correct device first; never assume that a USB drive is `sdb`.

**Example:** `lsblk -o NAME,TRAN,MOUNTPOINTS`; `sudo umount /dev/sdb1` (example only).

</details>

### 101.1.43 — A device appears in `lspci`, but does not work. What should you check next?

<details>
<summary>Show hint</summary>

Detection has already succeeded. What is the next layer?

</details>

<details>
<summary>Show answer</summary>

**Answer:** Check the active driver using `lspci -k`, the module with `lsmod` or `modinfo`, and kernel messages with `dmesg`.

**Explanation:** The hardware is enumerated, but its driver or configuration may be missing or faulty. If the device is absent entirely, check firmware, connection and bus detection first.

**Example:** `lspci -k`; `sudo dmesg | tail -n 30`

</details>

---

[Back to top](#1011--determine-and-configure-hardware-settings)
