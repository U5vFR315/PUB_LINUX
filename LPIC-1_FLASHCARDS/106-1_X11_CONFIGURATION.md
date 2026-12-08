# 106.1 — Install and configure X11

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 2 | **Flashcards:** 33

## Contents

- [X11 architecture and session components](#x11-architecture-and-session-components)
- [Xorg configuration and diagnostics](#xorg-configuration-and-diagnostics)
- [Display addressing and access control](#display-addressing-and-access-control)
- [Wayland and compatibility](#wayland-and-compatibility)

---

## X11 architecture and session components

### 106.1.01 — What are X11 and Xorg?

<details>
<summary>Show answer</summary>

**Answer:** X11 is version 11 of the X Window System protocol. Xorg is a widely used implementation of its display server.

**Explanation:** The X server provides graphical input and output services; applications use the protocol to request them. `X` is a conventional command for starting an X server, often linked to Xorg.

</details>

### 106.1.02 — Which machine runs the X server and which runs the X client?

<details>
<summary>Show answer</summary>

**Answer:** The X server runs where the display and input devices are available; an X client is the graphical application, whether local or remote.

**Explanation:** A graphical application running on a remote Linux host can display its windows on your workstation. The workstation is the X server in this arrangement.

**Exam Tip:** The X server is on the display side, not necessarily the remote application host.

</details>

### 106.1.03 — What does a window manager do?

<details>
<summary>Show answer</summary>

**Answer:** It controls the placement, resizing, focus and appearance of application windows.

**Explanation:** Examples include KWin, Mutter and Xfwm. A window manager is not the same thing as a login manager or an X server.

</details>

### 106.1.04 — What is a display manager?

<details>
<summary>Show answer</summary>

**Answer:** A graphical login and session manager that authenticates users and starts their chosen graphical session.

**Explanation:** Examples: GDM, SDDM, LightDM and XDM. KDM is an older KDE display manager. Display managers may support X11, Wayland or both.

</details>

### 106.1.05 — How does a desktop environment differ from a window manager?

<details>
<summary>Show answer</summary>

**Answer:** A desktop environment combines the window-management component with a shell or panel, settings tools, file manager and other applications.

**Explanation:** GNOME, KDE Plasma and Xfce are desktop environments. A standalone window manager can provide a graphical session without a complete desktop suite.

</details>

### 106.1.06 — How can Xorg be installed on a Debian-based system?

<details>
<summary>Show answer</summary>

**Answer:** `sudo apt install xserver-xorg`

**Explanation:** This installs the Xorg server package set. A usable graphical desktop also requires appropriate drivers, clients and session components. On RPM-based distributions the server package is commonly `xorg-x11-server-Xorg`, where available. Package availability varies by distribution and release.

</details>

### 106.1.07 — How can an X session be started without a display manager?

<details>
<summary>Show answer</summary>

**Answer:** `startx`

**Explanation:** This front end to `xinit` starts an X server and client session, if the necessary packages and permissions are available. `~/.xinitrc` can specify the client or session to start. Do not start a second server blindly from an existing graphical session.

</details>

### 106.1.08 — Which systemd target normally starts a graphical login?

<details>
<summary>Show answer</summary>

**Answer:** `graphical.target`

**Explanation:** Use `systemctl get-default` to check the default target and `systemctl status display-manager.service` to inspect the login service. `multi-user.target` normally provides non-graphical multi-user operation. A display manager must be installed and configured.

</details>

---

## Xorg configuration and diagnostics

### 106.1.09 — Where is the traditional system-wide Xorg configuration file?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/X11/xorg.conf`

**Explanation:** Modern Xorg usually detects hardware automatically; this file may not exist. See `man 5 xorg.conf` for supported sections and options.

</details>

### 106.1.10 — Where should local Xorg configuration snippets be placed?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/X11/xorg.conf.d/`

**Explanation:** Use files ending in `.conf`, for example `90-custom-keyboard.conf`. Vendor defaults are commonly stored in `/usr/share/X11/xorg.conf.d/`. Prefer local overrides instead of editing package-owned files.

</details>

### 106.1.11 — What are the main sections of an Xorg configuration?

<details>
<summary>Show answer</summary>

**Answer:** `Device` configures graphics hardware and its driver; `Monitor` describes display settings; `Screen` associates a device and monitor; `ServerLayout` combines screens and input configuration.

**Explanation:** `InputClass` matches classes of input devices; `InputDevice` describes individual devices in traditional configurations. `Files` and `Module` configure search paths and modules; `ServerFlags` sets server-wide options.

</details>

### 106.1.12 — How is an Xorg configuration section structured?

<details>
<summary>Show answer</summary>

**Answer:** It begins with `Section "name"` and ends with `EndSection`.

**Explanation:** For example:

```conf
Section "Device"
    Identifier "GPU0"
    Driver "modesetting"
EndSection
```

`Identifier` names the section for references elsewhere. Driver choice depends on the hardware and installed driver stack.

</details>

### 106.1.13 — How can you permanently set the Xorg keyboard layout to German using a configuration snippet?

<details>
<summary>Show answer</summary>

**Answer:** Create `/etc/X11/xorg.conf.d/90-custom-keyboard.conf` with an `InputClass` section that matches keyboards and sets `XkbLayout` to `de`.

**Explanation:** Example:

```conf
Section "InputClass"
    Identifier "Local keyboard layout"
    MatchIsKeyboard "on"
    Option "XkbLayout" "de"
EndSection
```

The new settings are used when Xorg starts or configures matching devices. Desktop session settings may override them.

</details>

### 106.1.14 — How do you query and temporarily change the keyboard layout in an X11 session?

<details>
<summary>Show answer</summary>

**Answer:** `setxkbmap -query` displays the current XKB settings; `setxkbmap de` selects German.

**Explanation:** This applies to the running X display, not necessarily future sessions or the text console. It is not the normal method for configuring a native Wayland session.

</details>

### 106.1.15 — Which systemd utility can configure a persistent X11 keyboard layout?

<details>
<summary>Show answer</summary>

**Answer:** `localectl set-x11-keymap de`

**Explanation:** Run with administrative privileges on supported systems. `localectl status` displays available current locale and keyboard settings. `localectl set-keymap` configures the console keymap; conversion between console and X11 layouts may occur unless `--no-convert` is used.

</details>

### 106.1.16 — How can you inspect available X11 display outputs and change resolution?

<details>
<summary>Show answer</summary>

**Answer:** `xrandr` lists outputs and modes. For example, `xrandr --output HDMI-1 --mode 1920x1080` selects an advertised mode.

**Explanation:** Use the actual output name and a supported mode. `xrandr` operates on the running X display; native Wayland output settings use compositor-specific tools.

</details>

### 106.1.17 — Where can Xorg startup errors be found?

<details>
<summary>Show answer</summary>

**Answer:** Common locations are `/var/log/Xorg.0.log` and, for rootless sessions, `~/.local/share/xorg/Xorg.0.log`.

**Explanation:** The log number corresponds to the display number. Search for error markers `(EE)` and warnings `(WW)`, for example `grep -F "(EE)" /var/log/Xorg.0.log`. Some sessions log to the system journal instead.

</details>

### 106.1.18 — What is `~/.xsession-errors` used for?

<details>
<summary>Show answer</summary>

**Answer:** It is a traditional per-user log for output and errors from graphical X sessions.

**Explanation:** Its existence depends on the display manager and session startup scripts. Modern desktops may send messages to the journal instead, so the file is not guaranteed to exist.

</details>

### 106.1.19 — How can you inspect graphical session failures on a systemd system?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl -b -u display-manager.service` and `journalctl --user -b` are useful starting points.

**Explanation:** If the alias does not identify the relevant unit in the journal, query the actual display-manager service, such as `gdm.service`, `sddm.service` or `lightdm.service`. Also check Xorg logs and the session type.

</details>

---

## Display addressing and access control

### 106.1.20 — What is the format of the DISPLAY environment variable?

<details>
<summary>Show answer</summary>

**Answer:** `hostname:display.screen`

**Explanation:** Example: `workstation:0.1` refers to display 0, screen 1 on workstation. `:0` omits the host and uses the default screen of local display 0. A display number is not necessarily a physical monitor number.

</details>

### 106.1.21 — How do you inspect and select an X display for a client?

<details>
<summary>Show answer</summary>

**Answer:** `echo "$DISPLAY"` shows the current value; `DISPLAY=:0 xterm` selects local display 0 for that invocation.

**Explanation:** The X server must exist and the client must be authorized. `export DISPLAY=:0` affects subsequently launched processes. Changing DISPLAY alone does not grant access.

</details>

### 106.1.22 — Which TCP port does an X server use when TCP listening is enabled?

<details>
<summary>Show answer</summary>

**Answer:** TCP port `6000 + display_number`; display `:0` uses 6000, display `:1` uses 6001.

**Explanation:** Local clients commonly connect through a Unix-domain socket such as `/tmp/.X11-unix/X0`. Modern Xorg setups often disable direct TCP listening.

**Exam Tip:** Do not assume the X server is listening on a network port.

</details>

### 106.1.23 — What does xhost manage?

<details>
<summary>Show answer</summary>

**Answer:** The X server access-control list, including authorized hosts and supported server-interpreted identities.

**Explanation:** `xhost` alone displays access-control status and entries. `xhost +hostname` adds a host; `xhost -hostname` removes it. Host-wide permission is broad and should not be used as a substitute for secure authentication.

</details>

### 106.1.24 — Why is `xhost +` unsafe, and what does `xhost -` do?

<details>
<summary>Show answer</summary>

**Answer:** `xhost +` disables access control. `xhost -` enables it again.

**Explanation:** Unrestricted X access can allow other reachable clients to inspect windows or input and inject events. Re-enabling access control does not necessarily disconnect existing clients or remove previously allowed entries.

**Exam Tip:** Do not disable access control as a routine fix for display errors.

</details>

### 106.1.25 — How can a specific local user be granted and then denied X server access?

<details>
<summary>Show answer</summary>

**Answer:** `xhost +SI:localuser:alice` grants access; `xhost -SI:localuser:alice` removes the entry.

**Explanation:** Run these commands from an authorized X session. This is narrower than host-wide access but still grants significant access to the display; use only for trusted local users.

</details>

### 106.1.26 — What does xauth manage and where are X authorization records stored?

<details>
<summary>Show answer</summary>

**Answer:** `xauth` manages X authorization records, commonly MIT-MAGIC-COOKIE-1 secrets.

**Explanation:** The authority file is normally selected by `$XAUTHORITY`, falling back to `~/.Xauthority` if unset. Display managers may use another location. A cookie is a bearer secret; it is not encryption for the X traffic.

</details>

### 106.1.27 — Which xauth commands inspect, extract and import authorization records?

<details>
<summary>Show answer</summary>

**Answer:** `xauth list` lists records; `xauth extract FILE DISPLAY` exports matching records; `xauth merge FILE` imports them.

**Explanation:** For example, `xauth extract /path/to/private/cookie "$DISPLAY"` writes a record to a protected file. `xauth remove DISPLAY` removes matching records from the authority file. Do not publish cookie values or assume removing a record immediately revokes server-side access.

</details>

### 106.1.28 — How can a remote X application be displayed securely over SSH?

<details>
<summary>Show answer</summary>

**Answer:** `ssh -X user@server`, then launch an installed X client such as `xclock` on the remote host.

**Explanation:** The workstation needs a usable X server or Xwayland. The SSH server must allow X11 forwarding (`X11Forwarding yes` in its configuration) and normally needs xauth. SSH sets the remote DISPLAY and forwards X traffic through its encrypted connection. Do not manually overwrite the forwarded DISPLAY.

</details>

### 106.1.29 — How do `ssh -X` and `ssh -Y` differ?

<details>
<summary>Show answer</summary>

**Answer:** `-X` requests X11 forwarding with untrusted-client restrictions by default in upstream OpenSSH; `-Y` requests trusted X11 forwarding.

**Explanation:** Trusted X clients can have extensive access to the local display. Client configuration and distribution defaults can affect the actual trust mode. Use trusted forwarding only when needed and only with a trusted remote host.

</details>

### 106.1.30 — How do you troubleshoot "Cannot open display"?

<details>
<summary>Show answer</summary>

**Answer:** Check that DISPLAY is correct, the X server is running and accessible, and the client has valid authorization.

**Explanation:** Inspect `echo "$DISPLAY"`, `echo "$XAUTHORITY"` and `xauth info`. For SSH, inspect forwarding configuration and `ssh -v -X user@server`. Avoid `xhost +` as a workaround.

</details>

---

## Wayland and compatibility

### 106.1.31 — What is Wayland and how does its architecture differ from X11?

<details>
<summary>Show answer</summary>

**Answer:** Wayland is a display protocol in which the compositor also serves as the display server and clients submit rendered buffers.

**Explanation:** Native Wayland clients do not use the traditional X11 server protocol. The compositor controls input routing and window composition, normally isolating clients more strictly than traditional X11.

</details>

### 106.1.32 — What is Xwayland?

<details>
<summary>Show answer</summary>

**Answer:** An X server that runs as a Wayland client so that legacy X11 applications can work in a Wayland session.

**Explanation:** It provides compatibility without requiring the entire desktop session to use Xorg.

</details>

### 106.1.33 — How can you distinguish an X11 session from a Wayland session?

<details>
<summary>Show answer</summary>

**Answer:** `echo "$XDG_SESSION_TYPE"` commonly returns `x11` or `wayland`.

**Explanation:** Also inspect `WAYLAND_DISPLAY` and DISPLAY. DISPLAY may be set in a Wayland session because of Xwayland, so its presence alone is not proof of an X11 session. `loginctl show-session "$XDG_SESSION_ID" -p Type` can help when the session is registered with logind.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/106-1_X11_CONFIGURATION.md#1061--install-and-configure-x11)
