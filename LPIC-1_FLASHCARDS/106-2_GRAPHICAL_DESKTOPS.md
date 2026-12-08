# 106.2 — Graphical Desktops

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 1 | **Flashcards:** 15

## Contents

- [Major desktop environments](#major-desktop-environments)
- [Remote graphical sessions](#remote-graphical-sessions)

---

## Major desktop environments

### 106.2.01 — What is a desktop environment?

<details>
<summary>Show answer</summary>

**Answer:** An integrated collection of graphical components and applications that provides a user interface.

**Explanation:** Typical components include a window manager or compositor, desktop shell, panel, file manager, settings tools and session manager. X11 or Wayland provides the underlying display protocol.

</details>

### 106.2.02 — What is GNOME and which components are associated with it?

<details>
<summary>Show answer</summary>

**Answer:** GNOME is a desktop environment based on GTK and the GNOME platform.

**Explanation:** GNOME Shell provides the interface; Mutter handles window management and composition; Files (Nautilus) is the file manager. GDM is its associated display manager.

</details>

### 106.2.03 — What is KDE Plasma and which components are associated with it?

<details>
<summary>Show answer</summary>

**Answer:** KDE Plasma is a configurable desktop environment based on Qt and KDE Frameworks.

**Explanation:** KWin provides window management and composition, Dolphin is the file manager, and SDDM is commonly used for graphical login. KDE is the community; Plasma is its desktop product.

</details>

### 106.2.04 — What is Xfce and which components are associated with it?

<details>
<summary>Show answer</summary>

**Answer:** Xfce is a lightweight desktop environment built around GTK.

**Explanation:** Its traditional X11 window manager is Xfwm4 and its file manager is Thunar. It is often chosen for systems with limited resources. LightDM is commonly paired with Xfce but is not required.

</details>

### 106.2.05 — Which toolkits are commonly associated with GNOME, Xfce and KDE Plasma?

<details>
<summary>Show answer</summary>

**Answer:** GNOME and Xfce use GTK; KDE Plasma uses Qt.

**Explanation:** Applications using either toolkit can generally run under other desktop environments if their dependencies are installed. A toolkit is not a desktop environment or a display protocol.

</details>

### 106.2.06 — Can several desktop environments be installed on the same Linux system?

<details>
<summary>Show answer</summary>

**Answer:** Yes. A display manager can offer a choice of installed sessions at login.

**Explanation:** Common session descriptor directories are `/usr/share/xsessions/` for X11 and `/usr/share/wayland-sessions/` for Wayland. The available choices depend on installed packages.

</details>

### 106.2.07 — What is the relationship between X11, Wayland and desktop environments?

<details>
<summary>Show answer</summary>

**Answer:** X11 and Wayland are display protocols, while GNOME, KDE Plasma and Xfce provide the desktop interface.

**Explanation:** A desktop may support one or both protocols depending on its version. In a native Wayland session the compositor also provides display-server functions.

</details>

---

## Remote graphical sessions

### 106.2.08 — What is XDMCP and what does it provide?

<details>
<summary>Show answer</summary>

**Answer:** X Display Manager Control Protocol allows an X server to request a graphical login session from a remote display manager.

**Explanation:** The session applications execute on the remote host and use the local X display. XDMCP commonly uses UDP port 177 for control; the X11 traffic is separate. It does not provide an encrypted transport and is unsuitable for untrusted networks.

</details>

### 106.2.09 — What is VNC and which protocol does it use?

<details>
<summary>Show answer</summary>

**Answer:** Virtual Network Computing uses the Remote Framebuffer (RFB) protocol to transmit screen updates and keyboard or mouse input.

**Explanation:** A VNC viewer connects to a VNC server. It can share an existing desktop or provide a separate virtual desktop, depending on the server implementation.

</details>

### 106.2.10 — Which port is commonly associated with VNC?

<details>
<summary>Show answer</summary>

**Answer:** TCP 5900 plus the VNC display number in traditional configurations.

**Explanation:** Display `:1` typically uses TCP 5901. Actual ports can be configured independently. Do not confuse VNC ports with the X11 port range starting at 6000.

</details>

### 106.2.11 — What is RDP and which port is commonly used?

<details>
<summary>Show answer</summary>

**Answer:** Remote Desktop Protocol provides interactive remote graphical sessions, commonly on TCP and optionally UDP port 3389.

**Explanation:** It is strongly associated with Microsoft Remote Desktop but also works with Linux implementations. FreeRDP and Remmina are examples of clients; xrdp is a Linux server implementation.

</details>

### 106.2.12 — What is SPICE and where is it commonly used?

<details>
<summary>Show answer</summary>

**Answer:** SPICE (Simple Protocol for Independent Computing Environments) provides remote access to graphical desktops and virtual devices, especially QEMU/KVM virtual machines.

**Explanation:** It can transport display, input and audio, with optional clipboard and device integration. `virt-viewer` or `remote-viewer` can connect to a SPICE-enabled VM. There is no single mandatory SPICE port.

</details>

### 106.2.13 — How does SSH X11 forwarding differ from VNC or RDP?

<details>
<summary>Show answer</summary>

**Answer:** X11 forwarding displays remote X applications on a local X server; VNC and RDP typically deliver access to a complete remote graphical session.

**Explanation:** Use `ssh -X user@server` for an individual X application. For a full desktop, use a configured remote-desktop service. SSH forwarding does not itself provide a VNC or RDP server.

</details>

### 106.2.14 — Which remote display technology fits each scenario: remote X login, framebuffer sharing, Windows remote desktop and QEMU VM console?

<details>
<summary>Show answer</summary>

**Answer:** XDMCP for remote X login; VNC for framebuffer sharing; RDP for Windows-compatible remote desktop; SPICE for a QEMU VM console.

**Explanation:** These are typical use cases, not exclusive restrictions. VNC and RDP can also be used for virtual machine desktops.

</details>

### 106.2.15 — What security precautions apply to remote desktop services?

<details>
<summary>Show answer</summary>

**Answer:** Use authenticated and encrypted connections, restrict network exposure, and grant access only to authorized users.

**Explanation:** XDMCP and traditional VNC configurations may lack encryption; use a trusted network, VPN or suitable secure tunnel. RDP and SPICE support protected configurations, but security depends on deployment. Avoid exposing desktop services directly to the public Internet.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/106-2_GRAPHICAL_DESKTOPS.md#1062--graphical-desktops)
