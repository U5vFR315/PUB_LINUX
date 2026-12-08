# 103.6 — Modify process execution priorities

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 2 | **Flashcards:** 27

## Contents

- [Scheduling and nice values](#scheduling-and-nice-values)
- [Starting commands with nice](#starting-commands-with-nice)
- [Changing running processes with renice](#changing-running-processes-with-renice)
- [Inspecting and adjusting priorities with ps and top](#inspecting-and-adjusting-priorities-with-ps-and-top)

---

## Scheduling and nice values

### 103.6.01 — What is the nice value, its range and its usual default?

<details>
<summary>Show answer</summary>

**Answer:** The nice value influences CPU scheduling for ordinary time-sharing tasks. Range: `-20` to `19` (40 levels); usual initial value: `0`.

**Explanation:** A child inherits its parent’s nice value. Normal kernel static priorities range from 100 to 139 (`120 + NI`).

**Exam Tip:** The upper limit is 19, not 20.

</details>

### 103.6.02 — Does a higher CPU scheduling priority require a higher or lower nice value?

<details>
<summary>Show answer</summary>

**Answer:** A lower nice value. `-20` is the most favored and `19` the least favored within normal nice-based scheduling.

</details>

### 103.6.03 — Why can a task with nice value 19 still use 100% CPU?

<details>
<summary>Show answer</summary>

**Answer:** Niceness affects relative CPU allocation under contention; it is not a CPU usage limit.

**Explanation:** A runnable task can use an otherwise idle core. CPU affinity, scheduling groups and cgroups can also affect allocation.

</details>

### 103.6.31 — How do normal and real-time scheduling differ, and what is preemption?

<details>
<summary>Show answer</summary>

**Answer:** Normal time-sharing tasks use nice-based scheduling weights; runnable `SCHED_FIFO` and `SCHED_RR` tasks have precedence over ordinary tasks.

**Explanation:** Real-time scheduling priorities use a user-facing range of 1–99 (higher means higher priority). Kernel internal priority numbers use the opposite direction. Preemption allows the scheduler to interrupt a running task to schedule another.

**Exam Tip:** Nice is not a real-time priority setting.

</details>

---

## Starting commands with nice

### 103.6.04 — How do you start ./backup.sh with the lowest normal scheduling priority, assuming current nice is 0?

<details>
<summary>Show answer</summary>

**Answer:** `nice -n 19 ./backup.sh`

**Explanation:** Legacy GNU syntax: `nice -19 ./backup.sh`.

</details>

### 103.6.05 — What does nice COMMAND do without an explicit adjustment?

<details>
<summary>Show answer</summary>

**Answer:** It adds 10 to the inherited nice value, subject to the allowed range.

**Explanation:** If the shell has nice value 0, the new command starts at 10.

</details>

### 103.6.06 — What is the difference between nice -5 COMMAND and nice --5 COMMAND?

<details>
<summary>Show answer</summary>

**Answer:** In legacy GNU syntax, `nice -5 COMMAND` adds 5; `nice --5 COMMAND` subtracts 5.

**Explanation:** Prefer `nice -n 5 COMMAND` and `nice -n -5 COMMAND`. Decreasing niceness requires appropriate privileges or limits.

</details>

### 103.6.07 — What does nice display when called without a command?

<details>
<summary>Show answer</summary>

**Answer:** Its current (inherited) nice value, normally 0.

**Explanation:** `nice -n 5 nice` prints 5 if the initial nice value is 0.

</details>

### 103.6.08 — What happens if GNU nice cannot apply a negative adjustment due to insufficient privileges?

<details>
<summary>Show answer</summary>

**Answer:** It reports a warning but still attempts to run the command with unchanged niceness.

**Explanation:** For example, `nice -n -5 ./script.sh` may start the script at its inherited nice value.

**Exam Tip:** Do not assume the command failed to start just because priority adjustment failed.

</details>

### 103.6.09 — A shell at nice 0 starts nice -n 10 ./backup.sh. What nice value do its child processes inherit?

<details>
<summary>Show answer</summary>

**Answer:** 10, unless a child or another authorized process changes it.

**Explanation:** This lets backup and compression commands inherit the same scheduling preference.

</details>

### 103.6.17 — How do you start ./service at nice -20 from a shell at nice 0 with sufficient privileges?

<details>
<summary>Show answer</summary>

**Answer:** `nice -n -20 ./service`

**Explanation:** For example, run as root. `sudo nice -n -20 ./service` may also work but runs the command with elevated privileges.

**Exam Tip:** This is the highest normal nice-based priority, not the highest real-time priority.

</details>

---

## Changing running processes with renice

### 103.6.10 — How do you set the nice value of PID 2345 to 10?

<details>
<summary>Show answer</summary>

**Answer:** `renice -n 10 -p 2345` (normal Linux util-linux behavior).

**Explanation:** Short form: `renice 10 2345`. Output reports `old priority` and `new priority`; these refer to nice values.

</details>

### 103.6.11 — A process has nice 5. What is its new value after renice -n 12 -p PID?

<details>
<summary>Show answer</summary>

**Answer:** 12 under the usual Linux util-linux behavior.

**Explanation:** On current util-linux, `-n` is absolute unless `POSIXLY_CORRECT` is set; in that case it is relative. Versions supporting `--priority` and `--relative` let you select the behavior explicitly.

**Exam Tip:** For standard Linux exam examples, renice sets a value rather than adding an adjustment.

</details>

### 103.6.12 — How do you set all processes owned by user bernd to nice 5?

<details>
<summary>Show answer</summary>

**Answer:** `sudo renice -n 5 -u bernd`

**Explanation:** `-u` selects a username or UID. Elevated privileges are needed for another user’s processes.

</details>

### 103.6.13 — How do you set the nice value of process group 900 to 15?

<details>
<summary>Show answer</summary>

**Answer:** `renice -n 15 -g 900`

**Explanation:** `-g` selects a process group ID, not a UNIX user group. Appropriate permissions are required.

</details>

### 103.6.14 — Why does renice -n 10 -p %1 fail?

<details>
<summary>Show answer</summary>

**Answer:** `renice` expects a PID, not a shell job specification.

**Explanation:** Use `jobs -l` to find the PID, or `renice -n 10 -p "$!"` for the last background job’s PID.

</details>

### 103.6.15 — What nice changes can an ordinary user make?

<details>
<summary>Show answer</summary>

**Answer:** Normally, an unprivileged user can only increase niceness on their own tasks (lower priority).

**Explanation:** Reducing niceness, even from 15 back to 0, requires sufficient permission. Linux permits exceptions through `RLIMIT_NICE` or `CAP_SYS_NICE`. Changing another user’s tasks requires appropriate privileges.

**Exam Tip:** Increasing niceness is normally a one-way change for unprivileged users.

</details>

### 103.6.23 — What is the difference between nice and renice?

<details>
<summary>Show answer</summary>

**Answer:** `nice` starts a new command with a relative nice adjustment; `renice` changes existing tasks, normally to an absolute nice value on Linux.

**Explanation:** From nice 5, `nice -n 3 COMMAND` starts at 8. `renice 3 -p PID` requests nice 3 for an existing task, if permitted.

</details>

---

## Inspecting and adjusting priorities with ps and top

### 103.6.18 — In top, what do NI and PR represent?

<details>
<summary>Show answer</summary>

**Answer:** `NI` is the nice value; `PR` is the displayed scheduling priority.

**Explanation:** For ordinary tasks, procps `top` commonly displays `PR = 20 + NI`. For example, NI 7 gives PR 27. This formula does not apply to real-time policies.

</details>

### 103.6.19 — How do you display only the PID and nice value of process 1234?

<details>
<summary>Show answer</summary>

**Answer:** `ps -o pid,ni -p 1234`

**Explanation:** For the long format, use `ps -l -p 1234`.

</details>

### 103.6.20 — What do N and < mean in the STAT column of ps?

<details>
<summary>Show answer</summary>

**Answer:** `N` indicates lowered scheduling priority; `<` indicates elevated scheduling priority.

**Explanation:** For ordinary nice-based tasks these generally correspond to positive and negative nice values, respectively.

</details>

### 103.6.21 — Which key changes a task’s nice value in interactive top?

<details>
<summary>Show answer</summary>

**Answer:** `r` (renice).

**Explanation:** Enter the PID and the requested nice value. The usual permission restrictions apply.

</details>

### 103.6.26 — In the standard procps UNIX long format (ps -l), what PRI corresponds to NI 15?

<details>
<summary>Show answer</summary>

**Answer:** Normally `95` for an ordinary task (`80 + NI`).

**Explanation:** Priority display conventions differ by tool and output format. For example, `ps -o pri` may use a different scale. Use `NI` to read niceness directly.

</details>

### 103.6.27 — How do you list all processes using the long ps format, including PRI and NI?

<details>
<summary>Show answer</summary>

**Answer:** `ps -el` or `ps -Al`.

**Explanation:** `-e` or `-A` selects all processes; `-l` requests the long format.

</details>

### 103.6.28 — What is the difference between ni in the CPU summary of top and NI in the process list?

<details>
<summary>Show answer</summary>

**Answer:** Summary `ni` is the percentage of CPU time spent executing niced user tasks; column `NI` is a particular task’s nice value.

</details>

### 103.6.29 — What does rt in the PR column of top mean?

<details>
<summary>Show answer</summary>

**Answer:** A real-time scheduling priority indicator.

**Explanation:** Other real-time tasks may show negative PR values in procps top. Nice values do not determine their real-time scheduling priority.

</details>

### 103.6.22 — How do you inspect and lower the scheduling priority of a CPU-heavy running process?

<details>
<summary>Show answer</summary>

**Answer:** Identify its PID in `top`, inspect it with `ps -o pid,ni,comm -p PID`, then use `renice -n 10 -p PID` if its current nice value is below 10.

**Explanation:** Recheck the nice value with `ps` or `top`. Use `nice` instead if launching a new command.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/103-6_Process_Priorities.md#1036--modify-process-execution-priorities)
