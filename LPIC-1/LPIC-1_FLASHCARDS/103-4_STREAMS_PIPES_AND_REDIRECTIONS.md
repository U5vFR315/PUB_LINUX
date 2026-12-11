# 103.4 — Use streams, pipes and redirects

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 4 | **Flashcards:** 41

## Contents

- [Standard streams and file redirection](#standard-streams-and-file-redirection)
- [Descriptor duplication and overwrite protection](#descriptor-duplication-and-overwrite-protection)
- [Here-documents and here-strings](#here-documents-and-here-strings)
- [Pipelines and tee](#pipelines-and-tee)
- [Command substitution](#command-substitution)
- [Building arguments with xargs](#building-arguments-with-xargs)

---

## Standard streams and file redirection

### 103.4.01 — Which file descriptors represent stdin, stdout and stderr?

<details>
<summary>Show answer</summary>

**Answer:** `0` = stdin, `1` = stdout, `2` = stderr.

**Explanation:** In a typical interactive session, stdin comes from the terminal and both output streams go to the terminal.

</details>

### 103.4.02 — Why are stdout and stderr separate, and why does `ls missing.txt > result.txt` still display an error?

<details>
<summary>Show answer</summary>

**Answer:** Normal output can be processed independently of diagnostics. `>` redirects only stdout; stderr retains its original destination.

**Explanation:** `ls missing.txt 2> errors.txt` redirects only stderr. Standard output is unaffected.

</details>

### 103.4.03 — What is the difference between `>` and `>>`?

<details>
<summary>Show answer</summary>

**Answer:** `>` truncates an existing file; `>>` appends. Both create a missing file if permissions allow.

**Explanation:** `>` is shorthand for `1>`; `>>` is shorthand for `1>>`. Example: `ls 1> list.txt`.

**Exam Tip:** The shell opens the output file before executing the command. Never use `sort file > file`.

</details>

### 103.4.04 — How do you append the output of `ls -l /etc` to `contents.txt`?

<details>
<summary>Show answer</summary>

**Answer:** `ls -l /etc >> contents.txt`

**Explanation:** Equivalent: `ls -l /etc 1>> contents.txt`. Existing content is preserved.

</details>

### 103.4.05 — How do you search for files named `passwd` under `/` while discarding stderr?

<details>
<summary>Show answer</summary>

**Answer:** `find / -name passwd 2>/dev/null`

**Explanation:** Matches remain on stdout. All diagnostics are hidden, including errors other than permission failures.

</details>

### 103.4.06 — What is `/dev/null`?

<details>
<summary>Show answer</summary>

**Answer:** A character device that discards writes and returns EOF when read.

**Explanation:** `cmd > /dev/null` discards stdout; `cmd 2>/dev/null` discards stderr. `/dev/zero`, in contrast, supplies zero bytes when read.

</details>

### 103.4.07 — Why is `ls missing.txt 2 > errors.txt` not a stderr redirection?

<details>
<summary>Show answer</summary>

**Answer:** The space makes `2` a command argument. Only stdout is redirected.

**Explanation:** Use `ls missing.txt 2> errors.txt`. Spaces after `>` are allowed, but not between the descriptor number and operator.

</details>

### 103.4.08 — Why does `wc -l < fruit.txt` omit the filename?

<details>
<summary>Show answer</summary>

**Answer:** The shell opens the file and connects it to stdin. `wc` reads the stream without a filename argument.

**Explanation:** `wc -l 0< fruit.txt` is equivalent. `wc -l fruit.txt` prints the count and filename. Use `lines=$(wc -l < fruit.txt)` to capture the count.

</details>

### 103.4.09 — How do you convert the ASCII lowercase letters in `fruit.txt` to uppercase using `tr` without a pipe?

<details>
<summary>Show answer</summary>

**Answer:** `tr 'a-z' 'A-Z' < fruit.txt`

**Explanation:** `tr` reads stdin, not a filename operand. `<` is shorthand for `0<`. For predictable ASCII ranges, use `LC_ALL=C` if needed.

</details>

### 103.4.10 — How do you append only stderr from `./backup.sh` to `errors.log`?

<details>
<summary>Show answer</summary>

**Answer:** `./backup.sh 2>> errors.log`

**Explanation:** `2>` truncates; `2>>` appends. Stdout keeps its original destination.

</details>

### 103.4.11 — How do you save stdout and stderr to different files?

<details>
<summary>Show answer</summary>

**Answer:** `./backup.sh > output.log 2> errors.log`

**Explanation:** The two descriptors are redirected independently. This is useful when stdout contains machine-readable data and stderr contains diagnostics.

</details>


---

## Descriptor duplication and overwrite protection

### 103.4.12 — What exactly does `2>&1` do?

<details>
<summary>Show answer</summary>

**Answer:** Duplicates the current destination of file descriptor 1 onto descriptor 2.

**Explanation:** `&1` refers to a file descriptor, not a filename. `2>1` instead opens a file named `1`. Later changes to stdout do not automatically change stderr.

</details>

### 103.4.13 — Why do `cmd > result.log 2>&1` and `cmd 2>&1 > result.log` behave differently?

<details>
<summary>Show answer</summary>

**Answer:** Redirections are evaluated from left to right. The first sends both streams to the file; the second sends stdout to the file and stderr to the original stdout destination.

**Explanation:** If stdout originally pointed to a terminal, stderr remains there in the second command.

**Exam Tip:** Set the destination first, then duplicate the descriptor.

</details>

### 103.4.14 — How do you redirect both output streams of `./backup.sh` to `backup.log` using POSIX shell syntax?

<details>
<summary>Show answer</summary>

**Answer:** `./backup.sh > backup.log 2>&1`

**Explanation:** The file is truncated first; stderr then shares the same open destination as stdout.

</details>

### 103.4.15 — What is the Bash shorthand for redirecting stdout and stderr to one file?

<details>
<summary>Show answer</summary>

**Answer:** `./backup.sh &> backup.log`

**Explanation:** Bash also accepts `>& backup.log`, but `&>` is preferred. Use `> backup.log 2>&1` for POSIX shell portability.

</details>

### 103.4.16 — How do you append both stdout and stderr to `backup.log`?

<details>
<summary>Show answer</summary>

**Answer:** `./backup.sh >> backup.log 2>&1`

**Explanation:** Bash shorthand: `./backup.sh &>> backup.log`. Both streams share the append destination.

</details>

### 103.4.17 — How do you suppress both stdout and stderr using POSIX shell syntax?

<details>
<summary>Show answer</summary>

**Answer:** `./backup.sh > /dev/null 2>&1`

**Explanation:** Bash shorthand: `./backup.sh &> /dev/null`. The exit status is still available through `$?`.

**Exam Tip:** Do not discard diagnostics when troubleshooting or when an audit trail is required.

</details>

### 103.4.18 — How do you print `File missing` to stderr from a shell script?

<details>
<summary>Show answer</summary>

**Answer:** `echo "File missing" >&2`

**Explanation:** `>&2` is shorthand for `1>&2`. It redirects normal output from this command to the current stderr destination.

</details>

### 103.4.19 — How do you enable and disable noclobber in Bash?

<details>
<summary>Show answer</summary>

**Answer:** Enable: `set -o noclobber` or `set -C`. Disable: `set +o noclobber` or `set +C`.

**Explanation:** Noclobber prevents `>` from overwriting an existing regular file. It still permits creating files and appending with `>>`.

**Exam Tip:** Minus enables shell options; plus disables them.

</details>

### 103.4.20 — How do you intentionally overwrite a file while noclobber is enabled?

<details>
<summary>Show answer</summary>

**Answer:** `echo new >| existing.txt`

**Explanation:** `>|` explicitly overrides noclobber for this redirection without disabling the shell option globally.

</details>


---

## Here-documents and here-strings

### 103.4.21 — How do you use a here-document to write several lines into `greeting.txt`?

<details>
<summary>Show answer</summary>

**Answer:** Use `<<` with a delimiter and terminate the input with that delimiter on a line by itself.

```bash
cat > greeting.txt <<EOF
First line
Second line
EOF
```

**Explanation:** The delimiter is arbitrary. With `<<`, the closing delimiter must have no leading or trailing whitespace. An interactive `>` prompt is not part of the command.

</details>

### 103.4.22 — How do you count words in the variable `sentence` without a pipe or temporary file?

<details>
<summary>Show answer</summary>

**Answer:** `wc -w <<< "$sentence"`

**Explanation:** A Bash here-string (`<<<`) sends the expanded string followed by a newline to stdin. `<` reads a file; `<<` begins a here-document.

</details>

### 103.4.23 — How do you prevent variable and command expansion in a here-document?

<details>
<summary>Show answer</summary>

**Answer:** Quote the opening delimiter, for example `<<'EOF'`. The closing delimiter remains `EOF`.

```bash
cat <<'EOF'
$HOME
$(date)
EOF
```

**Explanation:** The example prints both lines literally. With an unquoted delimiter, parameter, command and arithmetic expansions occur. `<<-` allows leading tabs (not spaces) to be stripped, including from the closing delimiter.

</details>


---

## Pipelines and tee

### 103.4.24 — What does a pipe connect?

<details>
<summary>Show answer</summary>

**Answer:** The stdout of the left command to the stdin of the right command.

**Explanation:** `ls | wc -l` counts stdout lines. Stderr is not piped unless explicitly redirected. Pipeline stages normally execute concurrently.

</details>

### 103.4.25 — How do you view both stdout and stderr from `./build.sh` in `less`?

<details>
<summary>Show answer</summary>

**Answer:** `./build.sh 2>&1 | less`

**Explanation:** Bash shorthand: `./build.sh |& less`. Place `2>&1` before the pipe because it belongs to the left command.

</details>

### 103.4.26 — Why does `echo hello | file.txt` usually fail?

<details>
<summary>Show answer</summary>

**Answer:** The shell treats `file.txt` as a command, not an output file.

**Explanation:** Use `echo hello > file.txt` to save the text, or `echo hello | tee file.txt` to save and display it.

</details>

### 103.4.27 — What does `tee` do?

<details>
<summary>Show answer</summary>

**Answer:** Reads stdin and copies the data to stdout and one or more files.

**Explanation:** `tee` overwrites by default; `tee -a` appends. It can read from a pipe, redirected file or terminal. Example: `sort names.txt | tee sorted.txt | uniq -c`.

</details>

### 103.4.28 — How do you display the output of `ls -l` and also save it to `list.txt`?

<details>
<summary>Show answer</summary>

**Answer:** `ls -l | tee list.txt`

**Explanation:** For multiple files: `ls -l | tee list.txt copy.txt`. To capture errors too: `ls -l 2>&1 | tee list.txt`.

</details>

### 103.4.29 — How do you display the current date and append it to `activity.log`?

<details>
<summary>Show answer</summary>

**Answer:** `date | tee -a activity.log`

**Explanation:** `-a` means append. For a privileged destination, `printf "%s\n" value | sudo tee -a /path/to/file` performs the write as root; `sudo echo value >> file` does not elevate the shell redirection.

</details>

### 103.4.30 — In `ls 2>&1 | wc -l`, why does stderr enter the pipe?

<details>
<summary>Show answer</summary>

**Answer:** The shell establishes the pipeline connection before applying the explicit redirections of the left command.

**Explanation:** After stdout points to the pipe, `2>&1` duplicates that destination. An explicit stdout redirection can override a pipe: `cmd > out.txt | wc -l` sends stdout to the file, not to `wc`.

</details>

### 103.4.31 — What is the exit status of a Bash pipeline, and how can earlier failures be detected?

<details>
<summary>Show answer</summary>

**Answer:** By default, the status is that of the last command. `set -o pipefail` returns the status of the rightmost failing command, or zero if all succeed.

**Explanation:** Example: `false | true` normally returns 0; with `pipefail`, it returns 1. `${PIPESTATUS[@]}` contains the statuses of all commands in the most recent foreground pipeline; inspect it immediately.

</details>


---

## Command substitution

### 103.4.32 — What is command substitution, and which two syntaxes are supported?

<details>
<summary>Show answer</summary>

**Answer:** The shell executes a command and substitutes its stdout: `$(command)` or legacy `` `command` ``.

**Explanation:** Trailing newlines are removed. Double quotes allow substitution while preventing word splitting and globbing of its result; single quotes prevent substitution.

**Exam Tip:** Prefer `$(...)` for readability and nesting.

</details>

### 103.4.33 — How do you store the current date in YYYY-MM-DD format in `today`?

<details>
<summary>Show answer</summary>

**Answer:** `today=$(date +%F)`

**Explanation:** Then use `echo "$today"`. A variable assignment has no spaces around `=`.

</details>

### 103.4.34 — How do command substitution and `xargs` differ?

<details>
<summary>Show answer</summary>

**Answer:** `$(...)` substitutes command output into a shell expression before the outer command runs. `xargs` reads input and constructs one or more command invocations.

**Explanation:** Quoted substitution can produce one argument: `mkdir "backup-$(date +%F)"`. For lists of filenames, prefer NUL-delimited input to `xargs` instead of unquoted substitution.

</details>


---

## Building arguments with xargs

### 103.4.35 — Why use `xargs` instead of a plain pipe?

<details>
<summary>Show answer</summary>

**Answer:** `xargs` converts stdin into command-line arguments and executes a command.

**Explanation:** `touch`, `mkdir` and `rm` expect path arguments, not a stream of filenames on stdin. Example: `xargs touch < names.txt` for simple whitespace-free names. The default command is `echo` if none is supplied.

</details>

### 103.4.36 — What do `xargs -n 2` and `xargs -I {}` do?

<details>
<summary>Show answer</summary>

**Answer:** `-n 2` passes at most two input arguments per invocation. `-I {}` substitutes the input line for `{}` in the command arguments.

**Explanation:** Examples: `printf "%s\n" a b c | xargs -n 2 echo`; `printf "%s\n" one two | xargs -I {} cp {}.txt {}.bak`. `-I` uses newline-separated input and normally runs once per nonblank input line.

</details>

### 103.4.37 — How do you remove files listed in `files.txt` using `xargs` and input redirection?

<details>
<summary>Show answer</summary>

**Answer:** `xargs -r rm -- < files.txt`

**Explanation:** This form is suitable only for simple names without whitespace, quotes or backslashes. For literal newline-separated names, use `xargs -r -d '\n' rm -- < files.txt` (GNU). Preview the list first.

</details>

### 103.4.38 — Why can `find . -name "*.log" | xargs ls -l` fail for filenames containing spaces?

<details>
<summary>Show answer</summary>

**Answer:** Default `xargs` splits on whitespace and treats quotes and backslashes specially.

**Explanation:** Use `find . -name "*.log" -print0 | xargs -0 -r ls -l --`. NUL cannot occur in a Linux filename, so this preserves arbitrary filenames.

</details>

### 103.4.39 — How do you delete regular `.log` files under the current directory using `find` and `xargs`, safely handling filename spaces?

<details>
<summary>Show answer</summary>

**Answer:** Preview: `find . -type f -name "*.log" -print`

Then: `find . -type f -name "*.log" -print0 | xargs -0 -r rm --`

**Explanation:** Alternative: `find . -type f -name "*.log" -exec rm -- {} +`. `-type f` excludes directories; `--` ends option parsing. NUL separation handles filenames, but deletion remains irreversible and races are possible in untrusted writable trees.

</details>

### 103.4.40 — How do you prevent GNU `xargs` from running a command when its input is empty?

<details>
<summary>Show answer</summary>

**Answer:** `xargs -r command` or `xargs --no-run-if-empty command`.

**Explanation:** GNU `xargs` normally invokes the command at least once even with empty input. `-r` avoids that invocation. Example: `find . -type f -name "*.log" -print0 | xargs -0 -r ls -l --`.

</details>

### 103.4.41 — How do you tell GNU `xargs` to use newlines instead of whitespace as delimiters?

<details>
<summary>Show answer</summary>

**Answer:** `xargs -d '\n' command`

**Explanation:** This treats each line literally, preserving spaces, quotes and backslashes. It is not safe for filenames containing newlines; use `find -print0 | xargs -0` for arbitrary filenames.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/103-4_Streams_Pipes_and_Redirections.md#1034--use-streams-pipes-and-redirects)
