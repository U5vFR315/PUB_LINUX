# 107.2 — Automate system administration tasks by scheduling jobs

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 4 | **Flashcards:** 40

## Contents

- [Scheduling fundamentals and cron expressions](#scheduling-fundamentals-and-cron-expressions)
- [Managing cron tables and job execution](#managing-cron-tables-and-job-execution)
- [One-time jobs with at and batch](#one-time-jobs-with-at-and-batch)
- [Controlling scheduler access](#controlling-scheduler-access)
- [Systemd timers and services](#systemd-timers-and-services)

---

## Scheduling fundamentals and cron expressions

### 107.2.01 — When should you use cron, at or a systemd timer?

<details>
<summary>Show answer</summary>

**Answer:** Cron schedules recurring jobs; `at` schedules one-time jobs; systemd timers support recurring and one-time activation.

**Explanation:** Cron and at traditionally mail job output if mail delivery is configured; systemd services normally send output to the journal.

</details>

### 107.2.02 — What is the difference between cron and crontab?

<details>
<summary>Show answer</summary>

**Answer:** `cron` (or `crond`) is the daemon; `crontab` is the command and job table used to manage scheduled jobs.

**Explanation:** The daemon checks schedules and starts due jobs. `atd` executes queued at jobs.

</details>

### 107.2.03 — What are the five time fields in a cron expression?

<details>
<summary>Show answer</summary>

**Answer:** Minute 0-59, hour 0-23, day of month 1-31, month 1-12, day of week 0-7 (0 and 7 are Sunday).

**Explanation:** Then comes the command in a user crontab; system crontabs also specify a user before the command.

</details>

### 107.2.04 — What do `*`, `,`, `-` and `/` mean in cron fields?

<details>
<summary>Show answer</summary>

**Answer:** Any value, list, range and step, respectively.

**Explanation:** `*/15` in the minute field means 0, 15, 30, 45. `1,15` selects two values; `1-5` selects a range. Month/day names are supported by common implementations; name ranges/lists depend on implementation.

</details>

### 107.2.05 — Which cron expression runs daily at 02:30?

<details>
<summary>Show answer</summary>

**Answer:** `30 2 * * *`

**Explanation:** Minute comes before hour.

</details>

### 107.2.06 — Which cron expression runs every ten minutes on weekdays from 08:00 through 17:50?

<details>
<summary>Show answer</summary>

**Answer:** `*/10 8-17 * * 1-5`

**Explanation:** The step is evaluated within each hour, not as an interval since the last run.

</details>

### 107.2.07 — When does `0 9 1 * 1` run?

<details>
<summary>Show answer</summary>

**Answer:** At 09:00 on the first of every month and on every Monday.

**Explanation:** In traditional cron, when both day-of-month and day-of-week fields are restricted, either can match; the other fields must match. This does not mean the first Monday of each month.

</details>

### 107.2.08 — What are the common cron schedule shortcuts?

<details>
<summary>Show answer</summary>

**Answer:** `@reboot`, `@hourly`, `@daily`/`@midnight`, `@weekly`, `@monthly`, `@yearly`/`@annually`.

**Explanation:** `@daily` = `0 0 * * *`; `@weekly` = Sunday at midnight. `@reboot` runs at daemon startup (typically boot), not necessarily when networking is ready. Shortcuts are implementation extensions.

</details>

---

## Managing cron tables and job execution

### 107.2.09 — How do you edit your own crontab?

<details>
<summary>Show answer</summary>

**Answer:** `crontab -e`

**Explanation:** Uses the configured editor (typically VISUAL or EDITOR); installs the edited table after validation. Do not edit the spool files directly.

</details>

### 107.2.10 — How do you list a user's crontab?

<details>
<summary>Show answer</summary>

**Answer:** `crontab -l` for your own; `sudo crontab -u lena -l` for Lena.

**Explanation:** Root can also edit another user's table with `crontab -u lena -e`.

</details>

### 107.2.11 — What does `crontab -r` do and how do you back up a table?

<details>
<summary>Show answer</summary>

**Answer:** Deletes the entire selected crontab, normally without confirmation.

**Explanation:** `crontab -l > cron-backup.txt` saves a copy; `crontab cron-backup.txt` restores/replaces the table. `crontab -i -r` prompts on implementations supporting `-i`.

</details>

### 107.2.12 — Where are personal cron tables stored?

<details>
<summary>Show answer</summary>

**Answer:** Under `/var/spool/cron/`.

**Explanation:** Debian commonly uses `/var/spool/cron/crontabs/USER`; Red Hat-family systems commonly use `/var/spool/cron/USER`. Use `crontab` to manage them.

</details>

### 107.2.13 — How does a system crontab differ from a user crontab?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/crontab` and `/etc/cron.d/` include a username after the five schedule fields; personal tables do not.

**Explanation:** System example: `30 2 * * * root /usr/local/sbin/backup`. In a user table, `root` would instead be interpreted as the command name.

</details>

### 107.2.14 — Where can packages install separate system-format cron tables?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/cron.d/`

**Explanation:** Each file contains cron entries with an execution-user field. Follow the distribution's file naming, ownership and permission requirements.

</details>

### 107.2.15 — How do `/etc/cron.hourly/`, `/etc/cron.daily/`, `/etc/cron.weekly/` and `/etc/cron.monthly/` work?

<details>
<summary>Show answer</summary>

**Answer:** They contain executable scripts invoked on the corresponding schedule by the distribution's scheduling infrastructure.

**Explanation:** Cron, anacron or timers may invoke `run-parts`. On Debian's default run-parts rules, use names such as `backup` rather than `backup.sh`; `run-parts --test /etc/cron.daily` lists selected scripts without running them.

</details>

### 107.2.16 — How do you disable cron's mail notifications?

<details>
<summary>Show answer</summary>

**Answer:** Add `MAILTO=""` to the crontab.

**Explanation:** Normally, cron mails captured output to the account owner or `MAILTO` recipient if mail delivery is available. `SHELL`, `PATH` and `HOME` can also be set. Redirect or monitor output explicitly to avoid silent failures.

</details>

### 107.2.17 — Why can a command work interactively but fail in cron?

<details>
<summary>Show answer</summary>

**Answer:** Cron usually runs commands with `/bin/sh`, a limited environment and no interactive Bash startup files.

**Explanation:** PATH defaults vary. Use absolute paths, set PATH explicitly and redirect output: `>> /path/to/job.log 2>&1`. Use a trusted script with a valid shebang and permissions; do not assume the interactive working directory.

</details>

### 107.2.18 — Why must a literal `%` be escaped in many cron command fields?

<details>
<summary>Show answer</summary>

**Answer:** An unescaped `%` splits the command at the first occurrence; subsequent text becomes standard input with percent signs converted to newlines.

**Explanation:** Example: `0 0 * * * /usr/bin/date +\%F >> /var/log/date-job.log`. Shell quotes alone do not prevent cron from interpreting `%`; moving the command into a script avoids this trap.

</details>

### 107.2.19 — How do you diagnose a failed or missing cron job?

<details>
<summary>Show answer</summary>

**Answer:** Check the correct crontab, daemon status, schedule, environment, output and logs.

**Explanation:** `systemctl status cron` (Debian) or `systemctl status crond` (Red Hat); `journalctl -u cron` or `journalctl -u crond`. Traditional logs may be in `/var/log/syslog` or `/var/log/cron`. Run a safe test under the same account and environment.

</details>

### 107.2.20 — What is anacron and what problem does it solve?

<details>
<summary>Show answer</summary>

**Answer:** Anacron runs periodic jobs that were missed while the machine was off.

**Explanation:** `/etc/anacrontab` commonly defines period in days, delay in minutes, job ID and command, e.g. `1 5 daily-backup /usr/local/sbin/backup`. It is not a precise minute-by-minute scheduler.

</details>

---

## One-time jobs with at and batch

### 107.2.21 — How do you schedule a command once at 23:00?

<details>
<summary>Show answer</summary>

**Answer:** Run `at 23:00`, enter commands at the `at>` prompt, then press Ctrl+D.

**Explanation:** If the time has passed, common at implementations schedule it for the next day. `atd` must be running; verify the returned job ID.

</details>

### 107.2.22 — Which time specifications does `at` accept?

<details>
<summary>Show answer</summary>

**Answer:** `now + 5 minutes`, `noon`, `midnight`, `teatime` (16:00), and `9:00 tomorrow`.

**Explanation:** For a specific date, e.g. `at 23:00 2027-01-15` on implementations accepting ISO dates. `at -t 202701152300` is an alternative numeric timestamp format.

</details>

### 107.2.23 — How do you list pending at jobs?

<details>
<summary>Show answer</summary>

**Answer:** `atq` or `at -l`.

**Explanation:** Shows job IDs, scheduled times, queues and users; ordinary users see their jobs, root sees all.

</details>

### 107.2.24 — How do you remove pending at job 1?

<details>
<summary>Show answer</summary>

**Answer:** `atrm 1` or `at -d 1`.

**Explanation:** Several IDs can be specified. Removing a queued job does not terminate a command that has already started.

</details>

### 107.2.25 — What is `batch`?

<details>
<summary>Show answer</summary>

**Answer:** Queues a job to execute when the system load permits, rather than at an exact time.

**Explanation:** The load threshold is configurable via atd. It is not a guarantee of idle CPU or a particular start time.

</details>

### 107.2.26 — How do you submit and inspect an at job noninteractively?

<details>
<summary>Show answer</summary>

**Answer:** `at -f job.sh now + 5 minutes` reads commands from a file; `at -c JOB_ID` displays the queued job.

**Explanation:** `echo '/usr/local/bin/report' | at 23:00` also works. `at -m` requests mail even without output. At generally captures the submission environment and working directory, subject to implementation rules.

</details>

---

## Controlling scheduler access

### 107.2.27 — How do cron and at allow/deny files control user access?

<details>
<summary>Show answer</summary>

**Answer:** If an allow file exists, only listed users may submit jobs (apart from root). Otherwise a deny file excludes its listed users.

**Explanation:** Cron: `/etc/cron.allow`, `/etc/cron.deny`. At: `/etc/at.allow`, `/etc/at.deny`. One username per line; an empty deny file permits all users. The allow file takes precedence.

</details>

### 107.2.28 — What happens when neither allow nor deny file exists?

<details>
<summary>Show answer</summary>

**Answer:** At normally allows only root; cron behavior depends on implementation and distribution.

**Explanation:** Debian cron commonly permits all users by default, while Cronie may restrict access to root. Check the installed manual rather than assuming a universal default.

</details>

### 107.2.29 — Does denying a user access to `crontab` automatically cancel existing scheduled jobs?

<details>
<summary>Show answer</summary>

**Answer:** No. Access control restricts use of the management command; existing jobs may still execute.

**Explanation:** Review and remove unwanted user crontabs, at jobs and timers separately when offboarding. Do not assume password locking removes scheduled work.

</details>

---

## Systemd timers and services

### 107.2.30 — What two units normally make up a systemd timer?

<details>
<summary>Show answer</summary>

**Answer:** `NAME.timer` defines when to activate `NAME.service`, which defines what runs.

**Explanation:** Custom system units belong in `/etc/systemd/system/`. `Unit=` can override the default matching service name.

</details>

### 107.2.31 — Which timer setting schedules a daily run at 02:30?

<details>
<summary>Show answer</summary>

**Answer:** `OnCalendar=*-*-* 02:30:00` (or `OnCalendar=02:30`).

**Explanation:** Calendar expressions combine matching constraints; `Mon *-*-01..07 09:00:00` means first Monday of the month at 09:00. Unlike cron's day-field OR rule, these constraints must match together.

</details>

### 107.2.32 — What does `Persistent=true` do in a timer?

<details>
<summary>Show answer</summary>

**Answer:** For an `OnCalendar=` timer, it triggers a catch-up run if at least one activation was missed while the timer was inactive.

**Explanation:** It does not replay every missed occurrence. This setting does not apply to monotonic timers; normal cron does not itself catch up missed jobs.

</details>

### 107.2.33 — How do you enable and immediately start a system timer?

<details>
<summary>Show answer</summary>

**Answer:** `sudo systemctl enable --now backup.timer`

**Explanation:** After creating or changing units, first run `sudo systemctl daemon-reload`. Enable the timer, not its associated oneshot service, for scheduled activation. `disable --now` disables and stops the timer; it does not necessarily stop an already running service.

</details>

### 107.2.34 — How do you list systemd timers and see their last/next activation?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl list-timers`

**Explanation:** `--all` includes inactive loaded timers; inspect unit files with `systemctl list-unit-files --type=timer`. Output includes NEXT, LAST, UNIT and ACTIVATES.

</details>

### 107.2.35 — How do you schedule a one-time command in two minutes without writing unit files?

<details>
<summary>Show answer</summary>

**Answer:** `sudo systemd-run --on-active=2m /usr/local/bin/backup.sh`

**Explanation:** Creates transient timer and service units. `--on-calendar='2027-01-15 18:00'` schedules calendar time. Stop the generated timer to cancel a pending activation.

</details>

### 107.2.36 — Why is `daemon-reload` needed after editing systemd units but not after `crontab -e`?

<details>
<summary>Show answer</summary>

**Answer:** It reloads systemd unit definitions and reruns generators; cron normally detects installed crontab changes automatically.

**Explanation:** `daemon-reload` is not a service restart. Verify the timer's next activation and restart it if necessary after changing its schedule.

</details>

### 107.2.37 — How do you manage user-specific systemd timers?

<details>
<summary>Show answer</summary>

**Answer:** `systemctl --user list-timers`; `systemd-run --user --on-active=5m /path/to/job`.

**Explanation:** User unit files can live under `~/.config/systemd/user/`. User managers normally depend on session lifecycle; administrator-enabled lingering allows a user manager to run without an active login.

</details>

### 107.2.38 — What is the difference between calendar and monotonic timer settings?

<details>
<summary>Show answer</summary>

**Answer:** `OnCalendar=` uses wall-clock time; `OnBootSec=`, `OnActiveSec=`, `OnUnitActiveSec=` and `OnUnitInactiveSec=` use elapsed time relative to an event.

**Explanation:** Example: `OnBootSec=5min` plus `OnUnitActiveSec=1h` schedules a first run after boot and repeated activation relative to the service's last activation. Multiple timer expressions can independently trigger the service.

</details>

### 107.2.39 — What minimal service and timer files implement a daily backup?

<details>
<summary>Show answer</summary>

**Answer:** Create `/etc/systemd/system/backup.service` and `/etc/systemd/system/backup.timer`.

**Explanation:** Service:

```ini
[Unit]
Description=Backup job

[Service]
Type=oneshot
ExecStart=/usr/local/sbin/backup
```

Timer:

```ini
[Unit]
Description=Daily backup timer

[Timer]
OnCalendar=*-*-* 02:30:00
Persistent=true

[Install]
WantedBy=timers.target
```

Reload and enable the timer. `ExecStart=` does not invoke a shell by default; ensure the script and its parent directories are trusted and writable only by authorized administrators.

</details>

### 107.2.40 — How do you validate timer syntax and inspect job output?

<details>
<summary>Show answer</summary>

**Answer:** `systemd-analyze calendar 'Mon *-*-01..07 09:00:00'` and `journalctl -u backup.service`.

**Explanation:** Use `systemctl status backup.timer` and `systemctl status backup.service`; `systemd-analyze verify` checks unit files. Timer accuracy and randomized delays can affect actual start time; an already active service is not started again by a timer.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/107-2_JOB_SCHEDULING.md#1072--automate-system-administration-tasks-by-scheduling-jobs)
