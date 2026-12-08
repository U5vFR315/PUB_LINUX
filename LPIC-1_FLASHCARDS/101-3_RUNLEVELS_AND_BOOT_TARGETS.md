# 101.3 — Change Runlevels / Boot Targets and Shutdown or Reboot System

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 3 | **Flashcards:** 48

## Contents

- [SysVinit and runlevels](#sysvinit-and-runlevels)
- [Systemd units and targets](#systemd-units-and-targets)
- [Service management and configuration](#service-management-and-configuration)
- [Upstart and compatibility](#upstart-and-compatibility)
- [Shutdown reboot and user notification](#shutdown-reboot-and-user-notification)
- [ACPI and power management](#acpi-and-power-management)

---

## SysVinit and runlevels

### 101.3.03 — What do SysVinit runlevels 0–6 mean?

<details>
<summary>Show hint</summary>

0 and 6 are shutdown states; 1 is maintenance.

</details>

<details>
<summary>Show answer</summary>

**Answer:** 0 = halt/power off; 1 = single-user; 2–4 = distribution-defined multi-user modes; 5 = usually graphical multi-user; 6 = reboot.

**Explanation:** On traditional Red Hat systems, 3 is text-mode multi-user and 5 is graphical. Debian traditionally uses 2–5 for equivalent multi-user modes.

**Exam Tip:** Runlevels 2–5 are not universally defined.

</details>

### 101.3.04 — Which file defines the default SysVinit runlevel?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/inittab`.

**Explanation:** SysVinit reads this configuration to determine the default runlevel and actions for various events.

**Example:** `grep initdefault /etc/inittab`

**Exam Tip:** This file is not the systemd default-target configuration.

</details>

### 101.3.05 — Which inittab entry sets runlevel 3 as the default?

<details>
<summary>Show hint</summary>

The action is initdefault.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `id:3:initdefault:`

**Explanation:** The second field selects the runlevel; the process field is empty.

**Exam Tip:** Keep the final colon.

</details>

### 101.3.06 — Why must runlevel 0 or 6 not be the default?

<details>
<summary>Show answer</summary>

**Answer:** 0 shuts the system down; 6 reboots it repeatedly.

**Explanation:** The machine may become unusable during normal startup.

**Exam Tip:** Never set poweroff.target or reboot.target as the normal systemd default either.

</details>

### 101.3.07 — What is the four-field syntax of an inittab entry?

<details>
<summary>Show answer</summary>

**Answer:** `id:runlevels:action:process`.

**Explanation:** The fields identify the entry, applicable runlevels, action and command.

**Example:** `1:2345:respawn:/sbin/getty 38400 tty1`

**Exam Tip:** The action is the third field.

</details>

### 101.3.08 — What do the inittab actions sysinit, wait, respawn and ctrlaltdel do?

<details>
<summary>Show hint</summary>

Early initialization, blocking, restarting, keyboard event.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sysinit`: early boot; `wait`: run once and wait; `respawn`: restart the process when it exits; `ctrlaltdel`: react to Ctrl+Alt+Del.

**Explanation:** For example, respawn keeps a terminal login process available.

**Exam Tip:** respawn is not a one-time action.

</details>

### 101.3.09 — How do you make SysVinit reread /etc/inittab?

<details>
<summary>Show answer</summary>

**Answer:** `telinit q` (or `telinit Q`).

**Explanation:** Reloads the init configuration without requiring a reboot.

**Example:** `sudo telinit q`

**Exam Tip:** q is a letter, not a runlevel.

</details>

### 101.3.10 — How do you switch a running SysVinit system to runlevel 3?

<details>
<summary>Show answer</summary>

**Answer:** `telinit 3` or `init 3`.

**Explanation:** The request changes the running system rather than the configured default.

**Example:** `sudo telinit 3`

**Exam Tip:** Changing runlevels can terminate services and user sessions.

</details>

### 101.3.11 — Which command shows the previous and current runlevel?

<details>
<summary>Show hint</summary>

The command is named after the state it reports.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `runlevel`.

**Explanation:** Output `N 5` means no recorded previous runlevel and current runlevel 5. Output `5 3` means a transition from 5 to 3.

**Exam Tip:** First field = previous; second = current. On systemd the result may be unknown.

</details>

### 101.3.12 — How do SysVinit scripts and runlevel directories work together?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/init.d/` contains scripts; `/etc/rcN.d/` contains runlevel-specific links.

**Explanation:** Names such as S20cron and K80cron indicate start or stop actions; the number determines ordering within the action group.

**Example:** `ls -l /etc/rc3.d/`

**Exam Tip:** S = start; K = stop (kill).

</details>

### 101.3.13 — Where are traditional service scripts stored?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/init.d/` (Debian); historically `/etc/rc.d/init.d/` on Red Hat.

**Explanation:** Runlevel directories contain links to these scripts, not separate copies of the service implementation.

**Exam Tip:** Do not confuse /etc/init.d/ with Upstart /etc/init/.

</details>

### 101.3.36 — Which other command can display the recorded current runlevel?

<details>
<summary>Show answer</summary>

**Answer:** `who -r`.

**Explanation:** It reads runlevel information from the system login records, where available.

**Exam Tip:** On modern systems the compatibility information may be incomplete.

</details>

### 101.3.37 — How do you manage a service with a traditional SysVinit script?

<details>
<summary>Show answer</summary>

**Answer:** `service cron restart` or `/etc/init.d/cron restart`.

**Explanation:** Common script actions include start, stop, restart and status. Service names vary by distribution.

**Example:** `sudo service cron restart`

**Exam Tip:** Changing runtime state is distinct from configuring startup links.

</details>

---

## Systemd units and targets

### 101.3.14 — What is a systemd unit and what is a target?

<details>
<summary>Show answer</summary>

**Answer:** A unit is a resource managed by systemd; a target groups and synchronizes units.

**Explanation:** Examples: .service, .socket, .device, .mount, .automount, .timer and .target. Targets represent system states or synchronization points.

**Exam Tip:** Every target is a unit, but not every unit is a target.

</details>

### 101.3.15 — Which systemd targets correspond to traditional runlevels?

<details>
<summary>Show hint</summary>

0 = off; 1 = rescue; 3 = text; 5 = GUI; 6 = reboot.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Use this compatibility mapping:

**Explanation:** Runlevel aliases such as runlevel3.target resolve to the corresponding target.

| Runlevel | Target |
|---|---|
| 0 | `poweroff.target` |
| 1 | `rescue.target` |
| 2, 3, 4 | `multi-user.target` |
| 5 | `graphical.target` |
| 6 | `reboot.target` |

**Exam Tip:** shutdown.target is not the runlevel 0 alias.

</details>

### 101.3.16 — How do you display the configured default boot target?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl get-default`.

**Explanation:** Common results are multi-user.target and graphical.target.

**Exam Tip:** The default target is not necessarily the currently active target.

</details>

### 101.3.17 — How do you configure future boots to use non-graphical multi-user mode?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl set-default multi-user.target`.

**Explanation:** This changes the default-target alias, not the current runtime state.

**Example:** `sudo systemctl set-default multi-user.target`

**Exam Tip:** set-default affects future boots.

</details>

### 101.3.18 — Which symlink normally stores the administrator-selected default target?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/systemd/system/default.target`.

**Explanation:** It points to the chosen target unit and overrides the vendor default when present.

**Example:** `readlink -f /etc/systemd/system/default.target`

**Exam Tip:** default.target is an alias, not an additional runlevel.

</details>

### 101.3.02 — What is the difference between systemctl set-default and systemctl isolate?

<details>
<summary>Show hint</summary>

Persistent configuration versus immediate runtime change.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `set-default` changes the default boot target; `isolate` changes the active target now.

**Explanation:** Isolation stops units not required by the chosen target, except units excluded from isolation.

**Exam Tip:** Default = future; isolate = now.

</details>

### 101.3.19 — How do you immediately switch to text-mode multi-user operation?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl isolate multi-user.target`.

**Explanation:** Equivalent compatibility target: runlevel3.target. To return to a graphical target, isolate graphical.target.

**Example:** `sudo systemctl isolate multi-user.target`

**Exam Tip:** This may terminate the desktop session; warn users first.

</details>

### 101.3.20 — How do you enter single-user mode at boot or during runtime?

<details>
<summary>Show answer</summary>

**Answer:** Boot: `single`, `1`, `S` or `systemd.unit=rescue.target`. Runtime: `telinit 1` (SysVinit) or `systemctl rescue` (systemd).

**Explanation:** This maintenance state starts a limited environment; authentication and available services depend on configuration.

**Exam Tip:** Boot parameters are temporary unless saved in bootloader configuration.

</details>

### 101.3.21 — Which systemd command switches to rescue mode and warns users?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl rescue`.

**Explanation:** It isolates rescue.target and normally broadcasts a warning. A plain isolate command does not provide that same warning.

**Example:** `sudo systemctl rescue`

**Exam Tip:** Rescue mode may disconnect remote sessions.

</details>

### 101.3.38 — How does rescue.target differ from emergency.target?

<details>
<summary>Show answer</summary>

**Answer:** `rescue.target` provides basic system initialization and a rescue shell; `emergency.target` provides a more minimal shell.

**Explanation:** Emergency mode does not normally pull in other services or mounts; root may be read-only. Rescue mode normally includes basic mounts and services.

**Example:** `sudo systemctl emergency`

**Exam Tip:** Do not assume networking or a writable root in either mode.

</details>

### 101.3.35 — How do you list loaded systemd targets?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl list-units --type=target`.

**Explanation:** By default this lists active, pending and failed loaded units. Add --all to include inactive loaded targets.

**Example:** `systemctl list-units --type=target --all`

**Exam Tip:** `list-unit-files --type=target` lists installed target files instead.

</details>

### 101.3.39 — How do you boot into a different systemd target for one boot only?

<details>
<summary>Show hint</summary>

Use a kernel command-line parameter.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Append `systemd.unit=multi-user.target` (or another target) to the kernel command line in GRUB.

**Explanation:** This overrides the normal boot target for that invocation.

**Exam Tip:** It does not rewrite default.target.

</details>

---

## Service management and configuration

### 101.3.22 — What is the difference between systemctl enable and systemctl start?

<details>
<summary>Show hint</summary>

Current state versus startup configuration.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `start` activates a unit now; `enable` configures automatic activation through its installation links.

**Explanation:** Enabling does not normally start a service immediately. Starting does not configure future activation.

**Exam Tip:** A disabled service may still start through a dependency or another trigger.

</details>

### 101.3.23 — How do you configure cron to start automatically?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl enable cron.service`.

**Explanation:** The .service suffix can usually be omitted. On Red Hat systems the service is commonly named crond.

**Example:** `sudo systemctl enable cron`

**Exam Tip:** Enable alone does not start the service now.

</details>

### 101.3.24 — Where are vendor and administrator systemd unit files stored?

<details>
<summary>Show answer</summary>

**Answer:** Vendor: `/usr/lib/systemd/system/` (also `/lib/systemd/system/` on some systems). Administrator: `/etc/systemd/system/`.

**Explanation:** Local unit definitions override same-named vendor units. Runtime overrides may also be placed in /run/systemd/system/.

**Exam Tip:** Avoid editing package-owned unit files directly.

</details>

### 101.3.40 — How do you start and enable a service with one command?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl enable --now cron.service`.

**Explanation:** Creates startup links and starts the service. Conversely, disable --now removes startup links and stops it.

**Example:** `sudo systemctl enable --now cron.service`

**Exam Tip:** --now combines persistent configuration and immediate action.

</details>

### 101.3.41 — How do you check whether a service is running or enabled?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl is-active cron` checks runtime state; `systemctl is-enabled cron` checks startup configuration.

**Explanation:** `systemctl status cron` provides detailed status and recent log entries.

**Example:**

```bash
systemctl is-active cron
systemctl is-enabled cron
systemctl status cron
```

**Exam Tip:** Active and enabled are independent states.

</details>

### 101.3.42 — How do you stop, restart or reload a systemd service?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl stop UNIT`, `systemctl restart UNIT`, `systemctl reload UNIT`.

**Explanation:** Restart stops and starts the service. Reload asks the running service to reread its own configuration when supported.

**Example:** `sudo systemctl restart cron.service`

**Exam Tip:** reload is not the same as restart or daemon-reload.

</details>

### 101.3.43 — What should you run after manually editing a systemd unit file?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl daemon-reload`.

**Explanation:** This reloads unit definitions and rebuilds the manager dependency information. Restart the affected service if required to apply changes.

**Example:**

```bash
sudo systemctl daemon-reload
sudo systemctl restart cron.service
```

**Exam Tip:** daemon-reload does not restart services.

</details>

### 101.3.44 — What is the difference between disabling and masking a unit?

<details>
<summary>Show answer</summary>

**Answer:** `disable` removes enablement links; `mask` prevents normal activation of the unit.

**Explanation:** Masking normally links the unit to /dev/null. Use unmask to remove the mask. Neither operation alone guarantees that an already running service stops.

**Example:** `sudo systemctl mask --now example.service`

**Exam Tip:** A disabled unit may still be started manually; a masked one cannot normally be started.

</details>

### 101.3.45 — Which commands list failed units and show unit dependencies?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl --failed` and `systemctl list-dependencies UNIT`.

**Explanation:** The first identifies failed units; the second shows a dependency tree.

**Example:**

```bash
systemctl --failed
systemctl list-dependencies multi-user.target
```

**Exam Tip:** Use these before changing unrelated services during troubleshooting.

</details>

---

## Upstart and compatibility

### 101.3.46 — What is Upstart and where are its system job files stored?

<details>
<summary>Show hint</summary>

An alternative init system used on older Ubuntu releases.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Upstart is an older event-driven init system; job definitions are in `/etc/init/*.conf`.

**Explanation:** Jobs can start or stop in response to events. Use `initctl list` to inspect jobs and `initctl status JOB` to check a job.

**Exam Tip:** Upstart uses /etc/init/, SysVinit uses /etc/init.d/, systemd uses unit files.

</details>

### 101.3.32 — Why can traditional commands still work on a systemd system?

<details>
<summary>Show answer</summary>

**Answer:** systemd provides compatibility commands and runlevel aliases.

**Explanation:** On many distributions, telinit, reboot, halt, poweroff and shutdown are links to systemctl or compatible wrappers. Exact packaging and runlevel reporting vary.

**Example:** `ls -l /sbin/init /sbin/telinit /sbin/reboot`

**Exam Tip:** Do not assume the legacy and systemd shutdown defaults are identical.

</details>

---

## Shutdown reboot and user notification

### 101.3.01 — What is the correct sequence for a planned shutdown?

<details>
<summary>Show answer</summary>

**Answer:** Warn users → stop services and processes gracefully → flush writes and unmount filesystems → halt, power off or reboot.

**Explanation:** The init system coordinates orderly shutdown. Switching targets during normal operation is a separate action.

**Exam Tip:** Warn users before a disruptive target change or shutdown.

</details>

### 101.3.25 — How do you schedule a poweroff in 15 minutes with a maintenance message?

<details>
<summary>Show answer</summary>

**Answer:** `shutdown -h +15 "Maintenance"` on systemd.

**Explanation:** Time formats include now, +minutes and HH:MM. A scheduled shutdown broadcasts a warning to logged-in users.

**Example:** `sudo shutdown -h +15 "Maintenance"`

**Exam Tip:** The + sign indicates a relative delay.

</details>

### 101.3.26 — How do you cancel a scheduled shutdown?

<details>
<summary>Show answer</summary>

**Answer:** `shutdown -c`.

**Explanation:** Cancels a pending scheduled shutdown; it cannot undo a shutdown that is already underway.

**Example:** `sudo shutdown -c`

**Exam Tip:** -c = cancel.

</details>

### 101.3.27 — What is the difference between halt, poweroff and reboot?

<details>
<summary>Show answer</summary>

**Answer:** `halt` stops the system without requesting poweroff; `poweroff` shuts it down and powers it off; `reboot` restarts it.

**Explanation:** Modern systemd equivalents are systemctl halt, systemctl poweroff and systemctl reboot. Historical behavior may vary.

**Exam Tip:** Halt and poweroff are distinct actions.

</details>

### 101.3.28 — What happens when shutdown is invoked without -h or -r?

<details>
<summary>Show answer</summary>

**Answer:** Traditional SysVinit: enter single-user mode. systemd: power off by default.

**Explanation:** With systemd, omitting the time normally schedules shutdown for one minute later.

**Exam Tip:** The default action depends on the init implementation.

</details>

### 101.3.29 — Which command broadcasts a message to logged-in users without shutting down?

<details>
<summary>Show answer</summary>

**Answer:** `wall`.

**Explanation:** It writes a broadcast message to user terminals. Delivery can depend on terminal permissions.

**Example:** `wall "Reboot at 18:00"`

**Exam Tip:** wall warns; it does not change runlevels.

</details>

### 101.3.30 — Which signals should normally be used to terminate processes gracefully?

<details>
<summary>Show answer</summary>

**Answer:** `SIGTERM` (15) first; `SIGKILL` (9) only if necessary.

**Explanation:** SIGTERM allows applications to clean up. SIGKILL cannot be caught or ignored. Service managers normally handle the stop sequence.

**Example:**

```bash
kill -TERM PID
# Only if the process does not terminate:
kill -KILL PID
```

**Exam Tip:** Use systemctl stop for a managed service rather than killing it directly.

</details>

### 101.3.33 — When should shutdown be preferred over poweroff?

<details>
<summary>Show answer</summary>

**Answer:** When you need to schedule the action, include a custom warning or cancel it before it begins.

**Explanation:** Both can initiate orderly poweroff; plain poweroff normally requests immediate shutdown.

**Exam Tip:** Planned maintenance: use shutdown with time and message.

</details>

### 101.3.34 — What do shutdown -h, -H and -P mean on systemd?

<details>
<summary>Show answer</summary>

**Answer:** `-h` normally powers off; `-H` halts; `-P` explicitly powers off.

**Explanation:** The capital H and P select different end states. Legacy implementations may differ.

**Example:** `sudo shutdown -P now`

**Exam Tip:** Options are case-sensitive.

</details>

### 101.3.47 — How do you schedule a reboot at 22:00 and notify users?

<details>
<summary>Show answer</summary>

**Answer:** `shutdown -r 22:00 "Scheduled reboot"`.

**Explanation:** `-r` selects reboot rather than poweroff. To reboot immediately, use shutdown -r now.

**Example:** `sudo shutdown -r 22:00 "Scheduled reboot"`

**Exam Tip:** HH:MM is an absolute local clock time.

</details>

### 101.3.48 — Which shutdown option sends warnings without actually shutting down?

<details>
<summary>Show answer</summary>

**Answer:** `shutdown -k`.

**Explanation:** It sends the warning without performing halt, reboot or poweroff.

**Example:** `sudo shutdown -k +10 "Maintenance test"`

**Exam Tip:** Lowercase -k is a warning-only operation.

</details>

---

## ACPI and power management

### 101.3.31 — What is acpid and which component often handles its role on systemd?

<details>
<summary>Show answer</summary>

**Answer:** `acpid` handles ACPI events; systemd-logind often handles power-button and lid events on systemd systems.

**Explanation:** ACPI means Advanced Configuration and Power Interface. Typical configuration: /etc/acpi/events/ for acpid and /etc/systemd/logind.conf for logind.

**Exam Tip:** acpid is a daemon for power and hardware events, not an init system.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/101-3_Runlevels_and_Boot_Targets.md#1013--change-runlevels--boot-targets-and-shutdown-or-reboot-system)
