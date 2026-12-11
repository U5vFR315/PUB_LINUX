# 103.5 — Create, monitor and kill processes

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 4 | **Flashcards:** 50

## Contents

- [Process fundamentals and states](#process-fundamentals-and-states)
- [Process listing and selection with ps](#process-listing-and-selection-with-ps)
- [Live monitoring and resource usage](#live-monitoring-and-resource-usage)
- [Signals and process termination](#signals-and-process-termination)
- [Finding and signaling processes by name](#finding-and-signaling-processes-by-name)
- [Shell job control](#shell-job-control)
- [Keeping processes running after logout](#keeping-processes-running-after-logout)
- [Terminal multiplexers: screen and tmux](#terminal-multiplexers-screen-and-tmux)

---

## Process fundamentals and states

### 103.5.01 — What is the difference between a program and a process?

<details>
<summary>Show answer</summary>

**Answer:** A program is executable code; a process is an executing instance with a PID and its own execution context.

**Explanation:** PID identifies the process; PPID identifies its current parent. Several processes may execute the same program.

</details>

### 103.5.02 — What is PID 1 and what does it do?

<details>
<summary>Show answer</summary>

**Answer:** PID 1 is the initial userspace process in a PID namespace, usually `systemd` or another init system.

**Explanation:** It starts services and reaps orphaned children that are reparented to it (unless a subreaper takes them). Kernel threads are not necessarily descendants of PID 1.

**Exam Tip:** `kill 1` targets PID 1, not job 1. Do not use it as a job-control command.

</details>

### 103.5.03 — What do process states `R`, `S` and `D` mean?

<details>
<summary>Show answer</summary>

**Answer:** `R`: running or runnable; `S`: interruptible sleep; `D`: uninterruptible sleep, commonly waiting for I/O.

**Explanation:** A task in truly uninterruptible sleep cannot complete signal handling until the wait ends. A persistent `D` state suggests investigating I/O or kernel waits.

</details>

### 103.5.04 — What do `T` and `Z` mean in `ps`?

<details>
<summary>Show answer</summary>

**Answer:** `T`: stopped; `Z`: zombie (terminated but not yet reaped by its parent).

**Explanation:** Resume a stopped job with `fg`, `bg` or `kill -CONT PID`. A zombie is already dead; its parent must reap it using `wait()` or an equivalent operation.

**Exam Tip:** SIGKILL cannot remove a zombie.

</details>

### 103.5.05 — What do the additional STAT flags `+`, `N`, `<` and `s` mean?

<details>
<summary>Show answer</summary>

**Answer:** `+`: foreground process group; `N`: low priority (positive nice); `<`: high priority; `s`: session leader.

**Explanation:** Example: `SN` is a sleeping process with low priority; `R+` is a runnable process in the foreground group.

</details>


---

## Process listing and selection with ps

### 103.5.06 — What does `ps` display without options?

<details>
<summary>Show answer</summary>

**Answer:** Processes with the same effective user ID and terminal as the caller, usually with `PID`, `TTY`, `TIME` and `CMD`.

**Explanation:** `TIME` is accumulated CPU time, not elapsed wall-clock time.

</details>

### 103.5.07 — How do `ps aux` and `ps -ef` differ?

<details>
<summary>Show answer</summary>

**Answer:** Both list all visible processes. `ps aux` uses BSD options and shows `%CPU`, `%MEM`, `VSZ`, `RSS` and `STAT`; `ps -ef` uses UNIX options and includes `PPID`.

**Explanation:** `a` extends selection to other users with terminals; `x` includes processes without terminals; `u` selects a user-oriented format. `-e` selects all processes and `-f` requests full format.

**Exam Tip:** Use `ps aux` (no hyphen) or `ps -ef`.

</details>

### 103.5.08 — How do you display only PID, PPID, state and command line for PID 1234?

<details>
<summary>Show answer</summary>

**Answer:** `ps -p 1234 -o pid,ppid,stat,cmd`

**Explanation:** `-p` selects PID(s); `-o` specifies columns. Separate multiple PIDs or column names with commas.

</details>

### 103.5.09 — How do you list processes by descending memory usage and show the first ten output lines?

<details>
<summary>Show answer</summary>

**Answer:** `ps aux --sort=-%mem | head`

**Explanation:** For CPU use `--sort=-%cpu`. The header counts as one line; use `head -n 11` for ten processes plus header.

</details>

### 103.5.10 — How do you display only processes belonging to user `bernd`?

<details>
<summary>Show answer</summary>

**Answer:** `ps -u bernd`

**Explanation:** `-u` selects effective user ID; `-U` selects real user ID. `ps -fu bernd` adds full-format columns.

</details>


---

## Live monitoring and resource usage

### 103.5.11 — How does `top` differ from `ps`, and how do you exit it?

<details>
<summary>Show answer</summary>

**Answer:** `ps` gives a snapshot; `top` repeatedly refreshes system and process statistics. Press `q` to quit.

**Explanation:** Common fields: `PID`, `USER`, `PR`, `NI`, `VIRT`, `RES`, `SHR`, `S`, `%CPU`, `%MEM`, `TIME+`, `COMMAND`. Default sorting is usually CPU usage but configuration may change it.

</details>

### 103.5.12 — Which interactive keys control sorting and processes in `top`?

<details>
<summary>Show answer</summary>

**Answer:** `P`: CPU; `M`: memory; `N`: PID; `T`: CPU time; `R`: reverse sort; `k`: signal; `r`: renice; `u`: filter user; `q`: quit.

**Explanation:** `h` or `?` opens help; `c` toggles command line display; `V` toggles forest view. `k` normally defaults to SIGTERM.

</details>

### 103.5.13 — How do you start `top` sorted by memory usage?

<details>
<summary>Show answer</summary>

**Answer:** `top -o %MEM`

**Explanation:** In an interactive session, press `M` instead.

</details>

### 103.5.14 — How do you capture a single non-interactive snapshot using `top`?

<details>
<summary>Show answer</summary>

**Answer:** `top -b -n 1`

**Explanation:** `-b` enables batch mode; `-n` limits refresh iterations. Example: `top -b -n 1 > top.log`.

</details>

### 103.5.15 — What do the CPU fields `us`, `sy`, `ni`, `id`, `wa`, `hi`, `si` and `st` mean?

<details>
<summary>Show answer</summary>

**Answer:** User, kernel, niced user CPU, idle, I/O wait, hardware interrupts, software interrupts and stolen virtual CPU time, respectively.

**Explanation:** High `wa` may indicate I/O pressure; high `st` can indicate hypervisor contention. Neither metric alone proves a bottleneck.

</details>

### 103.5.16 — What does `uptime` show, and what are the three load averages?

<details>
<summary>Show answer</summary>

**Answer:** Current time, time since boot, logged-in users and exponentially averaged load over 1, 5 and 15 minutes.

**Explanation:** Linux load includes runnable tasks and tasks in uninterruptible sleep. Compare CPU-bound load with logical CPU count (`nproc`); I/O waits also raise load.

**Exam Tip:** Load average is not CPU utilization or a percentage.

</details>

### 103.5.17 — How do you display RAM and swap usage?

<details>
<summary>Show answer</summary>

**Answer:** `free` or `free -h` for human-readable units.

**Explanation:** Default units are KiB. `free -m` uses MiB; `free -s 5` repeats every five seconds.

</details>

### 103.5.18 — Which `free` field best estimates RAM available for new applications?

<details>
<summary>Show answer</summary>

**Answer:** `available`, not `free`.

**Explanation:** `free` is unused RAM; `buff/cache` includes reclaimable caches; `available` estimates RAM usable without swapping. `used` depends on procps version; modern versions calculate it as total minus available. In common `top` layouts, `avail Mem` appears on the Swap summary line but still refers to RAM.

**Exam Tip:** Low free RAM alone is not a problem; check available RAM and actual swap activity.

</details>

### 103.5.19 — What does `watch` do and what is its default interval?

<details>
<summary>Show answer</summary>

**Answer:** It repeatedly runs a command and displays its latest output, every 2 seconds by default. Exit with Ctrl+C.

**Explanation:** `watch -d` highlights changes. Unlike `top`, it can run arbitrary commands.

</details>

### 103.5.20 — How do you run `free` every five seconds using `watch`?

<details>
<summary>Show answer</summary>

**Answer:** `watch -n 5 free`

**Explanation:** Quote a compound command so the monitored shell evaluates it: `watch -n 5 'ls | wc -l'`.

</details>

### 103.5.21 — Where does `top` show the number of zombie processes?

<details>
<summary>Show answer</summary>

**Answer:** In the `Tasks` summary (or `Threads` in thread mode).

**Explanation:** Find individual zombies using the state column `S` in `top` or `STAT` in `ps`.

</details>


---

## Signals and process termination

### 103.5.22 — What is a signal, and which two signals cannot be caught, blocked or ignored?

<details>
<summary>Show answer</summary>

**Answer:** A signal is a notification delivered to a process. `SIGKILL` and `SIGSTOP` cannot be caught, blocked or ignored.

**Explanation:** Other signals may have handlers, be blocked, or be ignored, depending on the signal. Shell scripts can register handlers with `trap`.

</details>

### 103.5.23 — What are the numbers and usual purposes of SIGHUP, SIGINT, SIGKILL and SIGTERM?

<details>
<summary>Show answer</summary>

**Answer:** `1` HUP (hangup; often reload for daemons), `2` INT (interrupt), `9` KILL (forced termination), `15` TERM (termination request).

**Explanation:** Ctrl+C normally sends SIGINT to the foreground process group. SIGHUP reloads configuration only if the program implements that behavior.

</details>

### 103.5.24 — Which signals stop and resume a process?

<details>
<summary>Show answer</summary>

**Answer:** `SIGSTOP` and `SIGTSTP` stop; `SIGCONT` resumes. Ctrl+Z normally sends SIGTSTP to the foreground process group.

**Explanation:** SIGTSTP can be handled or ignored; SIGSTOP cannot. SIGCONT resumes stopped processes even when blocked or ignored. On x86-64, CONT=18, STOP=19, TSTP=20; prefer names for portability.

</details>

### 103.5.25 — Why should SIGTERM precede SIGKILL?

<details>
<summary>Show answer</summary>

**Answer:** SIGTERM allows graceful cleanup; SIGKILL prevents application-level cleanup.

**Explanation:** Send `kill PID`, allow time, then verify the same process is still running before considering `kill -KILL PID`. PIDs can be reused. For managed services prefer their service manager.

**Exam Tip:** A successful signal send does not prove that the process has exited.

</details>

### 103.5.26 — How do you send SIGKILL to PID 4711 by signal name?

<details>
<summary>Show answer</summary>

**Answer:** `kill -KILL 4711`

**Explanation:** Also `kill -s KILL 4711`, `kill -SIGKILL 4711`, or `kill -9 4711`. Without a signal option, `kill` sends SIGTERM.

</details>

### 103.5.27 — How do you list signal names and numbers?

<details>
<summary>Show answer</summary>

**Answer:** `kill -l`

**Explanation:** Use signal names where possible because some numeric assignments differ by architecture.

</details>

### 103.5.28 — What does `kill -0 PID` do?

<details>
<summary>Show answer</summary>

**Answer:** It checks whether the process exists and whether you have permission to signal it, without delivering a signal.

**Explanation:** A nonzero status can mean no such PID or insufficient permission. A successful check does not guarantee that the PID will still refer to the same process later.

</details>


---

## Finding and signaling processes by name

### 103.5.29 — What does `pgrep sleep` match, and how do you require an exact name?

<details>
<summary>Show answer</summary>

**Answer:** `pgrep sleep` prints PIDs whose process names match the extended regular expression `sleep`, including `sleeper`. Use `pgrep -x sleep` for an exact match.

**Explanation:** `-l` adds the name; `-a` shows the full command line. `pgrep ssh` can match `ssh`, `sshd` and `ssh-agent`.

**Exam Tip:** Preview the selection before signaling with `pkill`.

</details>

### 103.5.30 — How do `pkill` and `killall` differ on Linux?

<details>
<summary>Show answer</summary>

**Answer:** `pkill` matches a regular expression; Linux `killall` normally matches a process name exactly. Both default to SIGTERM.

**Explanation:** `pkill -x sleep` requires an exact name. `killall -r` enables regex matching. `pidof` returns PIDs of named programs.

**Exam Tip:** On other Unix systems, `killall` may have very different semantics.

</details>

### 103.5.31 — How do you send SIGHUP to processes whose names match `sshd`?

<details>
<summary>Show answer</summary>

**Answer:** `pkill -HUP sshd`

**Explanation:** First inspect `pgrep -a sshd`; the pattern can match multiple processes. Prefer a service-specific reload for a managed SSH service.

</details>

### 103.5.32 — How do you send SIGKILL to all processes named `firefox`?

<details>
<summary>Show answer</summary>

**Answer:** `killall -9 firefox`

**Explanation:** Equivalent: `killall -KILL firefox`. This is a forceful termination of all matching processes you may signal; prefer SIGTERM first.

</details>

### 103.5.33 — How do you match full command lines or restrict `pgrep` to a user?

<details>
<summary>Show answer</summary>

**Answer:** `pgrep -af PATTERN` matches and displays full command lines; `pgrep -u alice -x bash` matches exact process names owned by effective user `alice`.

**Explanation:** By default, process-name matching is limited to 15 characters on Linux. `pkill` accepts equivalent selection options. Review full matches before using `pkill -f`.

</details>


---

## Shell job control

### 103.5.34 — How do you display the PID of the most recently started background command?

<details>
<summary>Show answer</summary>

**Answer:** `echo $!`

**Explanation:** `$$` is the PID of the invoking shell; `$!` is the PID associated with the latest asynchronous command (for a pipeline, its last command). Save it as `pid=$!` before starting another job.

</details>

### 103.5.35 — What is a shell job, and how do `kill %1` and `kill 1` differ?

<details>
<summary>Show answer</summary>

**Answer:** A job is one command or pipeline managed by the current shell. `kill %1` targets job 1; `kill 1` targets PID 1.

**Explanation:** Jobs may contain multiple processes. Job numbers are local to the shell; PIDs are unique among live processes in a PID namespace. `jobs` lists jobs; `ps` lists processes.

</details>

### 103.5.36 — How do you start `./backup.sh` in the background?

<details>
<summary>Show answer</summary>

**Answer:** `./backup.sh &`

**Explanation:** The shell immediately accepts more commands. It usually reports `[job number] PID`. Output is not automatically detached: `./backup.sh > backup.log 2>&1 &`.

</details>

### 103.5.37 — How do you move a running foreground job to the background?

<details>
<summary>Show answer</summary>

**Answer:** Press Ctrl+Z to suspend it, then run `bg` (or `bg %JOB`).

**Explanation:** Ctrl+Z sends SIGTSTP; `bg` resumes a stopped job in the background with SIGCONT.

</details>

### 103.5.38 — How do you bring job 2 into the foreground?

<details>
<summary>Show answer</summary>

**Answer:** `fg %2`

**Explanation:** `fg` without an argument selects the current job. Ctrl+C normally interrupts a foreground job.

</details>

### 103.5.39 — What do `+` and `-` mean in `jobs`, and how do you display job PIDs?

<details>
<summary>Show answer</summary>

**Answer:** `+` marks the current job (`%+` or `%%`); `-` marks the previous job (`%-`). `jobs -l` also displays PIDs.

**Explanation:** `bg` and `fg` default to the current job. `jobs -p` lists the process group leader PID of each selected job.

</details>

### 103.5.40 — How do you wait for a background job and obtain its exit status?

<details>
<summary>Show answer</summary>

**Answer:** `wait %1` or `wait "$pid"` (where `pid` is a saved child PID).

**Explanation:** `wait` without arguments waits for all running background jobs. For an individual job, `$?` after `wait` gives the returned status.

</details>


---

## Keeping processes running after logout

### 103.5.41 — Why can background jobs terminate when you disconnect from a terminal?

<details>
<summary>Show answer</summary>

**Answer:** A terminal hangup may deliver SIGHUP; interactive Bash forwards received SIGHUP to its jobs. Its default action is termination.

**Explanation:** A normal shell exit is not identical to a hangup; Bash behavior also depends on `huponexit` and session management. `&` alone does not ensure survival.

</details>

### 103.5.42 — What does `nohup` do, and where does it write output?

<details>
<summary>Show answer</summary>

**Answer:** It runs a command with SIGHUP ignored. If stdout is a terminal, GNU `nohup` appends to `nohup.out` (or `$HOME/nohup.out` if necessary).

**Explanation:** If stderr is a terminal, it is redirected as well; terminal stdin is redirected away. Add `&` yourself to run in the background.

**Exam Tip:** Explicit output redirection avoids the automatic `nohup.out` file.

</details>

### 103.5.43 — How do you start `./backup.sh` in the background, ignoring SIGHUP and logging both output streams?

<details>
<summary>Show answer</summary>

**Answer:** `nohup ./backup.sh > backup.log 2>&1 &`

**Explanation:** Use `>>` to append. `nohup` protects against hangup, not reboot, SIGKILL, or session-manager policies that terminate processes.

</details>

### 103.5.44 — How can Bash stop forwarding SIGHUP to an already running job?

<details>
<summary>Show answer</summary>

**Answer:** `disown -h %1` marks job 1 to be skipped when Bash forwards SIGHUP. `disown %1` removes it from the job table.

**Explanation:** This does not redirect existing terminal I/O or guarantee survival of every logout policy. Use `nohup`, `screen`, `tmux` or a managed service when planning long-running tasks.

</details>


---

## Terminal multiplexers: screen and tmux

### 103.5.45 — What do `screen` and `tmux` do, and how do you create or detach a session?

<details>
<summary>Show answer</summary>

**Answer:** They keep interactive terminal sessions running independently of a client terminal. Create: `screen -S work` or `tmux new -s work`. Detach: Ctrl+A then `d` (screen), Ctrl+B then `d` (tmux).

**Explanation:** Create another window with the same prefix followed by `c`. Unlike `nohup`, multiplexers let you return to an interactive session. They do not survive a host reboot by default.

</details>

### 103.5.46 — How do you list and reattach to a tmux session named `work`?

<details>
<summary>Show answer</summary>

**Answer:** `tmux ls` lists sessions; `tmux attach -t work` reattaches.

**Explanation:** Short form: `tmux a -t work`. `tmux attach` without a target selects a session automatically.

</details>

### 103.5.47 — How do you list and reattach to GNU Screen sessions?

<details>
<summary>Show answer</summary>

**Answer:** `screen -ls` lists sessions; `screen -r work` reattaches to the detached session named `work`.

**Explanation:** Sessions often appear as `PID.name`. If multiple match, specify the full identifier.

</details>

### 103.5.48 — Where are the user and system-wide tmux configuration files?

<details>
<summary>Show answer</summary>

**Answer:** `~/.tmux.conf` and `/etc/tmux.conf` (usual paths).

**Explanation:** Modern tmux also supports XDG configuration paths. Example user setting: `set -g prefix C-a`.

</details>

### 103.5.49 — Where are the user and system-wide GNU Screen configuration files?

<details>
<summary>Show answer</summary>

**Answer:** `~/.screenrc` and `/etc/screenrc` (usual paths).

**Explanation:** Example user setting: `escape ^Bb` changes the command prefix to Ctrl+B.

**Exam Tip:** tmux uses `.conf`; screen uses `rc`.

</details>

### 103.5.50 — In the tmux status line `[lpi] 0:start- 1:editor*`, which window is active?

<details>
<summary>Show answer</summary>

**Answer:** `1:editor`

**Explanation:** With default window flags, `*` means current and `-` means last window. `[lpi]` is the session name.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/103-5_Process_Management.md#1035--create-monitor-and-kill-processes)
