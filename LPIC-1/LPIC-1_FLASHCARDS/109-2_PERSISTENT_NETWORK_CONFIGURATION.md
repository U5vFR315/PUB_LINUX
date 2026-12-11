# 109.2 — Persistent network configuration

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 4 | **Flashcards:** 45

## Contents

- [Network configuration fundamentals](#network-configuration-fundamentals)
- [Traditional interface configuration](#traditional-interface-configuration)
- [Hostname and name resolution](#hostname-and-name-resolution)
- [NetworkManager profiles and Wi-Fi](#networkmanager-profiles-and-wi-fi)
- [Systemd network configuration](#systemd-network-configuration)

---

## Network configuration fundamentals

### 109.2.01 — How does Linux establish persistent network connectivity at boot?

<details>
<summary>Show answer</summary>

**Answer:** The kernel detects and names interfaces; a network manager applies addresses, routes and DNS settings from persistent configuration or DHCP. Hostname and name resolution are configured separately.

**Explanation:** Typical managers: ifupdown, NetworkManager and systemd-networkd. NSS and resolver configuration determine how applications resolve names.

</details>

### 109.2.02 — Which settings are normally needed for a fully configured network client?

<details>
<summary>Show answer</summary>

**Answer:** IP address and prefix, routes (usually a default gateway), DNS servers and a hostname.

**Explanation:** Static configuration or DHCP supplies most settings. A hostname is useful but not required for IP connectivity; DNS is needed for name resolution, not raw IP communication.

</details>

### 109.2.03 — What do the interface-name prefixes `en`, `wl` and `ww` mean?

<details>
<summary>Show answer</summary>

**Answer:** Ethernet, wireless LAN and wireless WAN respectively.

**Explanation:** Legacy names include `eth0` and `wlan0`.

</details>

### 109.2.04 — What do `eno1`, `ens1`, `enp3s5` and `enx...` represent?

<details>
<summary>Show answer</summary>

**Answer:** Onboard firmware index, slot index, physical PCI path and MAC-based name respectively.

**Explanation:** Actual selection depends on udev naming policy and hardware metadata; MAC naming is not always an automatic fallback. Legacy kernel names may remain.

</details>

### 109.2.05 — Why does an address configured with `ip address add` disappear after reboot?

<details>
<summary>Show answer</summary>

**Answer:** It changes the running kernel configuration, not persistent network settings.

**Explanation:** Modify the responsible network manager's configuration or profile for persistence.

</details>

### 109.2.06 — Which three network managers commonly provide persistent configuration?

<details>
<summary>Show answer</summary>

**Answer:** ifupdown (`/etc/network/interfaces`), NetworkManager (`nmcli` profiles), and systemd-networkd (`.network` files).

**Explanation:** Avoid competing managers changing the same interface unless deliberately configured to cooperate.

</details>

### 109.2.07 — How can you identify which network manager controls an interface?

<details>
<summary>Show answer</summary>

**Answer:** Inspect `nmcli device status`, `networkctl status enp0s3`, and `/etc/network/interfaces` plus `ifquery` where available.

**Explanation:** Check `systemctl status NetworkManager`, `systemd-networkd` or `networking`. An unmanaged device need not have another manager.

</details>

### 109.2.08 — On a Debian desktop with only loopback in `/etc/network/interfaces`, where should you configure Ethernet?

<details>
<summary>Show answer</summary>

**Answer:** Usually in NetworkManager, if it manages the device.

**Explanation:** Verify with `nmcli device status`; desktop/server installation choices and local configuration can differ.

</details>

---

## Traditional interface configuration

### 109.2.09 — Where does Debian ifupdown store interface configuration?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/network/interfaces`, potentially including files from `/etc/network/interfaces.d/`.

**Explanation:** `ifup` and `ifdown` read this configuration.

</details>

### 109.2.10 — How do you mark `enp0s3` for startup with ifupdown?

<details>
<summary>Show answer</summary>

**Answer:** `auto enp0s3`.

**Explanation:** `ifup -a` processes auto interfaces; `allow-hotplug enp0s3` instead allows activation on device detection, not necessarily cable insertion.

</details>

### 109.2.11 — Which ifupdown stanza enables IPv4 DHCP?

<details>
<summary>Show answer</summary>

**Answer:** `iface enp0s3 inet dhcp`.

**Explanation:** `inet` means IPv4; `inet6` means IPv6. Add `auto enp0s3` for boot activation.

</details>

### 109.2.12 — How do you configure a static IPv4 address with ifupdown?

<details>
<summary>Show answer</summary>

**Answer:** 

```ini
auto enp0s3
iface enp0s3 inet static
    address 192.168.1.30/24
    gateway 192.168.1.1
```

**Explanation:** Older configurations use a separate `netmask` directive. DNS integration may require resolvconf or another resolver manager.

</details>

### 109.2.13 — What do `ifup` and `ifdown` do?

<details>
<summary>Show answer</summary>

**Answer:** Activate or deactivate an interface according to its ifupdown configuration, e.g. `sudo ifup enp0s3` and `sudo ifdown enp0s3`.

**Explanation:** An already configured interface may require reconfiguration or a down/up cycle. Avoid disconnecting a remote administration session.

</details>

### 109.2.14 — Where are Red Hat network profiles stored?

<details>
<summary>Show answer</summary>

**Answer:** Modern NetworkManager keyfiles: `/etc/NetworkManager/system-connections/`. Legacy ifcfg files: `/etc/sysconfig/network-scripts/ifcfg-NAME`.

**Explanation:** RHEL 9 defaults to keyfiles; legacy ifcfg support depends on version. These are not Debian ifupdown files.

</details>

---

## Hostname and name resolution

### 109.2.15 — Which file contains the static hostname?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/hostname`.

</details>

### 109.2.16 — Set the hostname to `server1` immediately and persistently.

<details>
<summary>Show answer</summary>

**Answer:** `sudo hostnamectl set-hostname server1`.

**Explanation:** Writes the static hostname and updates the running hostname on systemd systems.

</details>

### 109.2.17 — What hostname types does hostnamectl distinguish?

<details>
<summary>Show answer</summary>

**Answer:** Static: persistent, `/etc/hostname`; transient: runtime fallback (e.g. DHCP); pretty: human-readable label, typically `/etc/machine-info`.

**Explanation:** A configured static hostname normally takes precedence over a transient one.

</details>

### 109.2.18 — Set only the pretty hostname to `Anna's Laptop`.

<details>
<summary>Show answer</summary>

**Answer:** `sudo hostnamectl --pretty set-hostname "Anna's Laptop"`.

**Explanation:** Use `--static` or `--transient` to select the corresponding type.

</details>

### 109.2.19 — How do you inspect hostname and basic system identity information?

<details>
<summary>Show answer</summary>

**Answer:** `hostnamectl` or `hostnamectl status`.

**Explanation:** Output may include OS, kernel, architecture, machine ID and boot ID.

</details>

### 109.2.20 — How does `hostname NAME` differ from `hostnamectl set-hostname NAME`?

<details>
<summary>Show answer</summary>

**Answer:** `hostname NAME` changes the runtime hostname; `hostnamectl set-hostname NAME` also persists it on systemd systems.

**Explanation:** Both require appropriate privileges to set the hostname.

</details>

### 109.2.21 — Where can you define a static name-to-address mapping without DNS?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/hosts`.

**Explanation:** Example: `192.168.1.30 nas.example.test nas`.

</details>

### 109.2.22 — What is the format of an `/etc/hosts` entry?

<details>
<summary>Show answer</summary>

**Answer:** IP address, canonical hostname, optional aliases, separated by whitespace. `#` introduces a comment.

**Explanation:** Example: `::1 localhost`.

</details>

### 109.2.23 — Which file controls hostname lookup source order?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/nsswitch.conf`, e.g. `hosts: files dns`.

**Explanation:** See objective 109.4 for NSS action modifiers.

</details>

### 109.2.24 — Where does a traditional resolver obtain its DNS server addresses?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/resolv.conf`, e.g. `nameserver 192.168.1.1`.

**Explanation:** Often generated by a network or resolver service. The glibc resolver supports up to three nameserver entries.

</details>

### 109.2.25 — What does `search example.test` in `/etc/resolv.conf` do?

<details>
<summary>Show answer</summary>

**Answer:** Provides a DNS suffix search list so a short name such as `nas` may be tried as `nas.example.test`.

**Explanation:** Multiple domains are permitted. `ndots` controls when the original name is tried first.

</details>

---

## NetworkManager profiles and Wi-Fi

### 109.2.26 — What does NetworkManager manage?

<details>
<summary>Show answer</summary>

**Answer:** Network interfaces, connection profiles, addresses, DHCP, routing, DNS integration and automatic reconnection.

**Explanation:** Tools: `nmcli`, `nmtui`, desktop applets. Interface ownership and route preference depend on configuration.

</details>

### 109.2.27 — Which command opens the NetworkManager text user interface?

<details>
<summary>Show answer</summary>

**Answer:** `nmtui`.

**Explanation:** `nmcli` is more suitable for scripted operations.

</details>

### 109.2.28 — What is the basic nmcli command structure?

<details>
<summary>Show answer</summary>

**Answer:** `nmcli OBJECT COMMAND [ARGUMENTS]`.

**Explanation:** Objects include `general`, `networking`, `radio`, `connection`, `device`, `agent`, `monitor`; e.g. `nmcli general status`.

</details>

### 109.2.29 — What does `portal` mean in NetworkManager's connectivity status?

<details>
<summary>Show answer</summary>

**Answer:** A captive portal was detected, typically requiring web authentication.

**Explanation:** Other states: `none`, `limited`, `full`, `unknown`. A connectivity check does not prove that every internet service works.

</details>

### 109.2.30 — How do device status and connection profiles differ?

<details>
<summary>Show answer</summary>

**Answer:** `nmcli device status` lists interfaces and their active connections; `nmcli connection show` lists stored profiles.

**Explanation:** `nmcli connection show --active` limits output to active profiles.

</details>

### 109.2.31 — How do you discover available Wi-Fi networks?

<details>
<summary>Show answer</summary>

**Answer:** `nmcli device wifi list`.

**Explanation:** `nmcli device wifi rescan` requests a new scan. Inspect SSID, signal and security.

</details>

### 109.2.32 — How do you connect to a protected Wi-Fi network named `Office` using nmcli?

<details>
<summary>Show answer</summary>

**Answer:** `nmcli --ask device wifi connect Office`.

**Explanation:** Exam syntax also supports `nmcli device wifi connect Office password PASSWORD`; interactive entry avoids exposing the secret in shell history or command arguments. Optional `ifname wlp2s0` selects an interface.

</details>

### 109.2.33 — How do you disable and re-enable Wi-Fi radio using nmcli?

<details>
<summary>Show answer</summary>

**Answer:** `nmcli radio wifi off` and `nmcli radio wifi on`.

</details>

### 109.2.34 — How do you activate and deactivate an existing profile?

<details>
<summary>Show answer</summary>

**Answer:** `nmcli connection up HomeWiFi` and `nmcli connection down HomeWiFi`.

**Explanation:** For devices: `nmcli device connect wlp2s0` or `nmcli device disconnect wlp2s0`. Deactivation does not delete the profile.

</details>

### 109.2.35 — Does a NetworkManager profile UUID change when reactivated?

<details>
<summary>Show answer</summary>

**Answer:** No. The UUID identifies the stored profile; runtime active-connection identifiers may change.

**Explanation:** Use `nmcli connection up uuid UUID` if profile names are ambiguous.

</details>

### 109.2.36 — How do you change an existing Ethernet profile to a static IPv4 configuration?

<details>
<summary>Show answer</summary>

**Answer:** 

```bash
nmcli connection modify "Wired connection 1" \\
  ipv4.method manual ipv4.addresses 192.168.1.20/24 \\
  ipv4.gateway 192.168.1.1 ipv4.dns 192.168.1.1
nmcli connection up "Wired connection 1"
```

**Explanation:** Modification saves the profile; activation applies it. Check current remote access before reactivating a connection.

</details>

### 109.2.37 — How do you delete the saved profile `Hotel-Guest`?

<details>
<summary>Show answer</summary>

**Answer:** `nmcli connection delete Hotel-Guest`.

**Explanation:** Deletes the configuration, not the physical device.

</details>

### 109.2.38 — How do you create a new DHCP Ethernet profile?

<details>
<summary>Show answer</summary>

**Answer:** `nmcli connection add type ethernet ifname enp0s3 con-name Office ipv4.method auto`.

**Explanation:** Activate it using `nmcli connection up Office`.

</details>

### 109.2.39 — How do you return an existing static IPv4 profile to DHCP?

<details>
<summary>Show answer</summary>

**Answer:** `nmcli connection modify Office ipv4.method auto ipv4.addresses "" ipv4.gateway "" ipv4.dns "" ipv4.ignore-auto-dns no`, then `nmcli connection up Office`.

**Explanation:** Clear manual overrides if you want DHCP-provided settings exclusively; other manually configured routes may also need clearing.

</details>

### 109.2.40 — How do you override DHCP-provided IPv4 DNS servers persistently?

<details>
<summary>Show answer</summary>

**Answer:** `nmcli connection modify Office ipv4.ignore-auto-dns yes ipv4.dns "192.168.1.53"` and reactivate the profile.

**Explanation:** IPv6 has corresponding `ipv6.ignore-auto-dns` and `ipv6.dns` properties. Check both families if applicable.

</details>

### 109.2.41 — How do you inspect one NetworkManager profile and control autoconnect?

<details>
<summary>Show answer</summary>

**Answer:** `nmcli connection show Office`; `nmcli connection modify Office connection.autoconnect yes` (or `no`).

**Explanation:** `nmcli device show enp0s3` shows active IP, gateway and DNS settings.

</details>

---

## Systemd network configuration

### 109.2.42 — What is systemd-networkd?

<details>
<summary>Show answer</summary>

**Answer:** A systemd service for configuring network links using declarative files.

**Explanation:** `systemd-resolved` is a separate, optional name-resolution service. `networkctl` reports networkd-managed links.

</details>

### 109.2.43 — Where are administrator-defined systemd-networkd files placed?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/systemd/network/`.

**Explanation:** Other locations include `/run/systemd/network/` and `/usr/lib/systemd/network/`. Identical filenames in higher-priority directories override lower-priority copies; the first matching `.network` file in lexical order wins.

</details>

### 109.2.44 — Write a systemd-networkd configuration enabling DHCP on `enp0s3`.

<details>
<summary>Show answer</summary>

**Answer:** 

```ini
[Match]
Name=enp0s3

[Network]
DHCP=yes
```

**Explanation:** Save as e.g. `/etc/systemd/network/20-wired.network`. Static configuration uses `Address=`, `Gateway=` and optionally `DNS=` in `[Network]`.

</details>

### 109.2.45 — How do you apply and inspect changed systemd-networkd configuration?

<details>
<summary>Show answer</summary>

**Answer:** `sudo networkctl reload` followed by `sudo networkctl reconfigure enp0s3`; inspect `networkctl status enp0s3`.

**Explanation:** Requires systemd-networkd to be running. Reconfiguration can interrupt connectivity. DNS settings are commonly consumed by systemd-resolved.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/109-2_PERSISTENT_NETWORK_CONFIGURATION.md#1092--persistent-network-configuration)
