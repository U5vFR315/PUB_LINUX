# 105.2 — Customize or write simple scripts

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 4 | **Flashcards:** 42

## Contents

- [Script execution and permissions](#script-execution-and-permissions)
- [Arguments, substitution and input](#arguments-substitution-and-input)
- [Exit status and conditional execution](#exit-status-and-conditional-execution)
- [Tests and branching](#tests-and-branching)
- [Loops and arithmetic](#loops-and-arithmetic)
- [Debugging scripts](#debugging-scripts)

---

## Script execution and permissions

### 105.2.01 — What happens when you run `./script.sh`?

<details>
<summary>Show answer</summary>

**Answer:** The calling shell normally creates a child process, which executes the script through its specified interpreter. The interpreter processes the commands and returns an exit status to the caller.

**Explanation:** Linux checks execution permission and reads the shebang. `bash script.sh` invokes Bash explicitly; `source` runs commands in the current shell; `exec` replaces the current process.

</details>

### 105.2.02 — What is a shebang and where must it appear?

<details>
<summary>Show answer</summary>

**Answer:** `#!` followed by the interpreter path, at the very beginning of the first line.

**Explanation:** For example, `#!/bin/bash`. Without a valid shebang, direct kernel execution may fail with an executable-format error; Bash can fall back to interpreting a shell script. When invoked with `bash script.sh`, the shebang is treated as a comment.

</details>

### 105.2.03 — Which shebang selects Bash, and which selects a POSIX shell?

<details>
<summary>Show answer</summary>

**Answer:** `#!/bin/bash` selects Bash; `#!/bin/sh` selects the system sh interpreter.

**Explanation:** On Debian, `/bin/sh` commonly points to dash. On Red Hat-family systems it commonly points to Bash in sh mode. Bash arrays and here-strings are not portable sh syntax. `#!/usr/bin/env bash` selects Bash through PATH.

**Exam Tip:** Use an explicit trusted interpreter path for privileged scripts.

</details>

### 105.2.04 — Why does `./hello.sh` report Permission denied while `bash hello.sh` works?

<details>
<summary>Show answer</summary>

**Answer:** Direct execution requires execute permission. An explicit Bash invocation needs to read the script, not execute the script file itself.

**Explanation:** `chmod +x hello.sh` adds execute bits subject to the umask when no class is specified. `chmod u+x hello.sh` explicitly enables owner execution; `chmod 755 hello.sh` sets all ordinary permission bits. Directory traversal and mount/security restrictions may also affect execution.

</details>

### 105.2.06 — Why does `hello.sh` fail while `./hello.sh` works?

<details>
<summary>Show answer</summary>

**Answer:** A command without a slash is resolved through shell command lookup, including PATH. `./hello.sh` explicitly selects the file in the current directory.

**Explanation:** Avoid adding `.` to PATH, especially for privileged accounts.

</details>

### 105.2.07 — Where should locally written scripts be installed?

<details>
<summary>Show answer</summary>

**Answer:** `~/bin` for personal scripts, `/usr/local/bin` for general commands, `/usr/local/sbin` for local administrative commands.

**Explanation:** Ensure the relevant directory is in PATH. The sbin location does not itself enforce root-only access.

</details>

### 105.2.08 — How should a script executed by root through cron be protected?

<details>
<summary>Show answer</summary>

**Answer:** Use administrator-controlled ownership and permissions, for example root:root and mode 755 or 700. Untrusted users must not be able to modify the script or replace it through a writable parent directory.

**Explanation:**

```bash
sudo install -o root -g root -m 700 backup.sh /usr/local/sbin/backup
```
Use trusted command paths and protect sourced files as well.

</details>

### 105.2.09 — Does setting SUID on a shell script grant the file owner’s privileges on Linux?

<details>
<summary>Show answer</summary>

**Answer:** No. Linux ignores set-user-ID and set-group-ID bits on interpreter scripts.

**Explanation:** `chmod u+s script.sh` may display the SUID bit but does not elevate the script. Use properly configured sudo for authorized privileged operations. Root-run scripts writable by other users remain dangerous.

</details>

### 105.2.38 — What does `exec command` do?

<details>
<summary>Show answer</summary>

**Answer:** On success, it replaces the current shell process with the specified program, retaining the PID. Subsequent script lines do not execute.

**Explanation:** `exec >output.log 2>&1` without a command changes the current shell’s redirections instead. A failed exec does not replace the process.

</details>

### 105.2.39 — How do you execute a file in the current shell so its assignments persist?

<details>
<summary>Show answer</summary>

**Answer:** `source ./settings.sh` or `. ./settings.sh`.

**Explanation:** The dot form is POSIX-compatible. Executing a separate Bash process cannot normally change the parent shell’s variables. Source only trusted files.

</details>


---

## Arguments, substitution and input

### 105.2.10 — What do `$0`, `$1`, `$#` and `"$@"` contain?

<details>
<summary>Show answer</summary>

**Answer:** `$0`: script invocation name; `$1`: first argument; `$#`: number of positional arguments; `"$@"`: all arguments as separate words.

**Explanation:** For `./args.sh "red apple" pear`, `$#` is 2 and `$1` is `red apple`. `$0` is not counted. Validate argument counts, e.g. `[ "$#" -ge 1 ] || exit 1`.

</details>

### 105.2.11 — How do you reference the tenth positional argument?

<details>
<summary>Show answer</summary>

**Answer:** `${10}`. `$10` expands `$1` followed by a literal `0`.

</details>

### 105.2.40 — What is the difference between `"$@"` and `"$*"`?

<details>
<summary>Show answer</summary>

**Answer:** `"$@"` preserves each argument separately; `"$*"` combines all arguments into one word, separated by the first character of IFS (normally a space).

**Explanation:** Use `"$@"` when forwarding arguments, e.g. `some_command "$@"`. Unquoted expansions can undergo word splitting and globbing.

</details>

### 105.2.41 — What does `shift` do to script arguments?

<details>
<summary>Show answer</summary>

**Answer:** `shift` discards `$1`, renumbers the remaining arguments, and decreases `$#`. `shift 2` removes the first two arguments.

**Explanation:** `$0` stays unchanged. Check that enough arguments remain before shifting.

</details>

### 105.2.13 — How does command substitution work, and what are its two forms?

<details>
<summary>Show answer</summary>

**Answer:** `$(command)` or legacy backticks capture standard output, removing trailing newline characters.

**Explanation:** Example: `KERNEL=$(uname -r)`. Prefer `$(...)` for nesting. Quote the expansion when passing it as one argument; standard error is not captured unless redirected.

**Exam Tip:** Do not confuse `$(...)` with arithmetic expansion `$((...))`.

</details>

### 105.2.15 — What does `read A B` do with input `Anna Maria Smith`?

<details>
<summary>Show answer</summary>

**Answer:** `A` receives `Anna`; `B` receives `Maria Smith`, assuming default IFS.

**Explanation:** The final variable receives the remaining fields. Without `-r`, backslashes can be interpreted. `IFS= read -r line` preserves whitespace and backslashes.

</details>

### 105.2.16 — How do you prompt for a name and store it in `NAME` in Bash?

<details>
<summary>Show answer</summary>

**Answer:** `read -r -p "Name: " NAME`.

**Explanation:** The prompt is displayed when input comes from a terminal. A portable alternative is `printf "Name: "; IFS= read -r NAME`.

</details>

### 105.2.17 — Where does Bash store input when `read` is called without a variable name?

<details>
<summary>Show answer</summary>

**Answer:** `REPLY`.

**Explanation:** Example: `read -r <<< "a whole line"; printf "%s\n" "$REPLY"`. Here-strings and implicit REPLY are Bash features, not portable sh syntax.

</details>

### 105.2.42 — How do you supply a default value when a variable is unset or empty?

<details>
<summary>Show answer</summary>

**Answer:** `${NAME:-default}` expands to `default` when NAME is unset or empty; otherwise it expands to NAME.

**Explanation:** `${NAME:=default}` additionally assigns the default to NAME. Without the colon, the default is used only if the variable is unset.

</details>


---

## Exit status and conditional execution

### 105.2.18 — How does a script set its exit status, and how does the caller read it?

<details>
<summary>Show answer</summary>

**Answer:** `exit N` terminates the script with status N. Without an explicit exit, the last command’s status is normally returned. `$?` contains the last command’s status.

**Explanation:** Zero indicates success or true; nonzero indicates failure or another command-specific condition. Capture it immediately: `rc=$?`. A bare `exit` uses the last command’s status. In a sourced file, `return N` returns without exiting the caller.

**Exam Tip:** Status 126 means found but not executable, 127 means command not found, and Bash uses 128 + signal number for fatal signals.

</details>

### 105.2.36 — What do `command1 && command2` and `command1 || command2` mean?

<details>
<summary>Show answer</summary>

**Answer:** `&&` runs the second command only if the first succeeds; `||` runs it only if the first returns nonzero.

**Explanation:** `mkdir -p output && cp report.txt output/` runs the copy only after successful directory creation. `;` runs the next command regardless of the previous status. `! command` negates the status.

**Exam Tip:** `a && b || c` is not a reliable if/else replacement: c also runs if b fails.

</details>

### 105.2.37 — How can a backup script mail root on failure while preserving the original failure status?

<details>
<summary>Show answer</summary>

**Answer:**

```bash
if tar -czf /backup/etc.tar.gz /etc; then
    exit 0
else
    rc=$?
    printf '%s\n' 'Backup failed' | mail -s 'Error' root
    exit "$rc"
fi
```

**Explanation:** The short exam form is `tar -czf /backup/etc.tar.gz /etc || echo "Backup failed" | mail -s "Error" root`. `mail -s` sets the subject; the message comes from stdin. A mail client and configured delivery mechanism are required. The short form returns the mail pipeline status if it runs, not necessarily tar’s status.

</details>

### 105.2.43 — How can a Bash script detect a failure in any command of a pipeline?

<details>
<summary>Show answer</summary>

**Answer:** `set -o pipefail` makes the pipeline return the status of its rightmost failing command, or zero when all succeed.

**Explanation:** Normally a pipeline returns only its final command’s status. Bash’s `PIPESTATUS` array contains individual statuses; inspect it immediately. `pipefail` is not universally supported by older POSIX shells.

</details>


---

## Tests and branching

### 105.2.20 — What is the relationship between `test` and `[ ... ]`?

<details>
<summary>Show answer</summary>

**Answer:** `[ expression ]` is the bracket form of `test`. Valid tests return 0 for true and 1 for false; invalid expressions can return a higher status.

**Explanation:** Spaces are required around the bracket tokens: `[ -d /etc ]`. `[-d /etc ]` tries to execute a command called `[-d`. Tests normally produce no output except diagnostics.

</details>

### 105.2.21 — Which file test operators should you know?

<details>
<summary>Show answer</summary>

**Answer:** `-e` exists, `-f` regular file, `-d` directory, `-r` readable, `-w` writable, `-x` executable/searchable, `-s` nonzero size, `-L` symbolic link.

**Explanation:** `-nt` compares modification time (newer than). Most file tests follow symbolic links; `-L` tests the link itself. A dangling symlink may satisfy `-L` but not `-e`.

</details>

### 105.2.22 — How do you test whether `/var/backup` is a directory?

<details>
<summary>Show answer</summary>

**Answer:** `[ -d /var/backup ]` or `test -d /var/backup`.

</details>

### 105.2.23 — How do you test whether NAME is empty or nonempty?

<details>
<summary>Show answer</summary>

**Answer:** `[ -z "$NAME" ]` for empty; `[ -n "$NAME" ]` for nonempty.

**Explanation:** Always quote ordinary variable expansions inside single-bracket tests. Without quotes, an empty expansion can disappear and change the meaning of the test; it does not always produce an error.

</details>

### 105.2.24 — Why do `[ "12" = "012" ]` and `[ 12 -eq 012 ]` differ?

<details>
<summary>Show answer</summary>

**Answer:** `=` compares strings (false here); `-eq` compares integers (true here).

**Explanation:** Integer comparisons: `-eq`, `-ne`, `-lt`, `-le`, `-gt`, `-ge`. Use `!=` for string inequality. Bash arithmetic expansion has different rules for leading-zero numbers.

</details>

### 105.2.25 — How do you test whether COUNT is greater than 10?

<details>
<summary>Show answer</summary>

**Answer:** `[ "$COUNT" -gt 10 ]`.

**Explanation:** COUNT must contain a valid integer. Validate untrusted input before using it as a number.

</details>

### 105.2.26 — What is wrong with `[ 3 > 7 ]`?

<details>
<summary>Show answer</summary>

**Answer:** The shell interprets `>` as output redirection, creating or truncating a file called `7`; the remaining test `[ 3 ]` is true.

**Explanation:** Use `[ 3 -gt 7 ]` for numeric comparison. Inside Bash `[[ ... ]]`, `>` instead performs lexicographic comparison.

</details>

### 105.2.28 — What is the syntax of an if / elif / else block?

<details>
<summary>Show answer</summary>

**Answer:**

```bash
if [ -d /backup ]; then
    echo 'Directory exists'
elif [ -e /backup ]; then
    echo 'Exists but is not a directory'
else
    echo 'Missing'
fi
```

**Explanation:** `if` evaluates command exit statuses, not printed output. It can test any command or pipeline, not just `test`.

</details>

### 105.2.29 — How does a `case` statement select a branch?

<details>
<summary>Show answer</summary>

**Answer:**

```bash
case "$1" in
    start|restart) echo 'Start requested' ;;
    stop) echo 'Stop requested' ;;
    *) echo 'Unknown action' ;;
esac
```

**Explanation:** Patterns use shell glob syntax rather than regular expressions. `|` separates alternatives; `;;` finishes a normal branch. `*)` is the catch-all and should usually be last.

</details>

### 105.2.44 — How do you combine or negate tests portably?

<details>
<summary>Show answer</summary>

**Answer:** `[ -f "$file" ] && [ -r "$file" ]` requires both conditions; `||` requires either; `! [ -e "$file" ]` negates the existence test.

**Explanation:** Prefer separate tests combined with shell operators rather than ambiguous legacy `test -a` and `test -o` expressions.

</details>

### 105.2.45 — How does Bash `[[ ... ]]` differ from POSIX `[ ... ]`?

<details>
<summary>Show answer</summary>

**Answer:** `[[ ... ]]` is a Bash conditional construct. It avoids ordinary word splitting and filename expansion within the test and supports pattern matching and regex matching.

**Explanation:** `[[ $name == *.log ]]` matches a glob; `[[ $name =~ ^[0-9]+$ ]]` matches a regex. Quote a pattern when literal matching is intended. Use `[ ... ]` for portable sh scripts.

</details>


---

## Loops and arithmetic

### 105.2.30 — How do you loop over each script argument without splitting spaces?

<details>
<summary>Show answer</summary>

**Answer:**

```bash
for arg in "$@"; do
    printf '%s\n' "$arg"
done
```

**Explanation:** The list may also contain fixed words or a glob such as `*.sh`. Quoting `"$@"` preserves argument boundaries.

</details>

### 105.2.31 — What do `seq 4 6`, `seq 0 5 15` and `seq 3` output?

<details>
<summary>Show answer</summary>

**Answer:** `4, 5, 6`; `0, 5, 10, 15`; and `1, 2, 3`, respectively, one number per line.

**Explanation:** Syntax: `seq [FIRST [INCREMENT]] LAST`. The default increment is 1.

</details>

### 105.2.32 — How do you loop through the numbers 1 to 5 using seq?

<details>
<summary>Show answer</summary>

**Answer:**

```bash
for n in $(seq 1 5); do
    echo "$n"
done
```

**Explanation:** Word splitting is intentional for the numeric output here. Do not use this pattern for arbitrary filenames or text lines. Bash also supports `for ((n=1; n<=5; n++))`.

</details>

### 105.2.33 — What is the difference between `while` and `until`?

<details>
<summary>Show answer</summary>

**Answer:** `while` repeats while its condition returns zero; `until` repeats while its condition returns nonzero.

**Explanation:**

```bash
i=1
while [ "$i" -le 3 ]; do
    echo "$i"
    i=$((i + 1))
done
```
Both loops test before executing the body.

</details>

### 105.2.34 — How do you read a file line by line without losing whitespace or backslashes?

<details>
<summary>Show answer</summary>

**Answer:**

```bash
while IFS= read -r line || [ -n "$line" ]; do
    printf '%s\n' "$line"
done < courses.txt
```

**Explanation:** `read` returns nonzero at EOF. The additional test handles a final nonempty line without a newline. The redirection supplies the file as stdin for the loop. Avoid `for line in $(cat file)` for arbitrary lines.

</details>

### 105.2.35 — How do you perform integer arithmetic in shell scripts?

<details>
<summary>Show answer</summary>

**Answer:** `$((expression))` expands the arithmetic result. Increment a counter with `i=$((i + 1))`.

**Explanation:** `$((7 * 6))` gives 42; `$((17 / 5))` gives 3; `$((17 % 5))` gives 2. Legacy `expr 7 + 6` gives 13. Bash `((expression))` also evaluates arithmetic and returns success if the result is nonzero.

**Exam Tip:** A leading zero in Bash arithmetic indicates octal; `08` is invalid. Arithmetic expansion is different from command substitution.

</details>

### 105.2.46 — How do `break` and `continue` affect a loop?

<details>
<summary>Show answer</summary>

**Answer:** `break` exits the loop; `continue` skips the remainder of the current iteration and proceeds to the next iteration.

**Explanation:** With nested loops, `break 2` exits two enclosing loops. Both work with for, while and until.

</details>


---

## Debugging scripts

### 105.2.47 — How do you check a Bash script’s syntax or trace its execution?

<details>
<summary>Show answer</summary>

**Answer:** `bash -n script.sh` checks syntax without executing commands. `bash -x script.sh` executes commands and prints an expanded execution trace, normally to stderr.

**Explanation:** `set -x` enables tracing within a script; `set +x` disables it. Syntax checks do not prove runtime correctness. Traces can expose secrets, so avoid tracing sensitive values.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/105-2_SHELL_SCRIPTING.md#1052--customize-or-write-simple-scripts)
