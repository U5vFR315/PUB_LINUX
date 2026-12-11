# 103.1 — Work on the command line

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 4 | **Flashcards:** 51

## Contents

- [Shell basics and command execution](#shell-basics-and-command-execution)
- [Variables and shell environment](#variables-and-shell-environment)
- [PATH and command resolution](#path-and-command-resolution)
- [Quoting and expansions](#quoting-and-expansions)
- [Command history and line editing](#command-history-and-line-editing)
- [Manuals and help](#manuals-and-help)
- [Command sequences and exit status](#command-sequences-and-exit-status)

---

## Shell basics and command execution

### 103.1.01 — What is the difference between a shell and a terminal?

<details>
<summary>Show hint</summary>

Command interpreter versus interface.

</details>

<details>
<summary>Show answer</summary>

**Answer:** The shell interprets commands; the terminal provides text input and output. Bash is a common Linux shell.

**Exam Tip:** Bash = Bourne Again Shell.

</details>

### 103.1.02 — What do `$` and `#` normally indicate at the end of a prompt?

<details>
<summary>Show hint</summary>

User privileges.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `$` normally indicates an ordinary user; `#` normally indicates root.

**Exam Tip:** Prompts are configurable; use `id -u` to verify your effective UID (0 = root).

</details>

### 103.1.03 — How is a typical command line structured?

<details>
<summary>Show hint</summary>

Command, switches, operands.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `command [options] [arguments]`. Many single-letter options can be combined; long options cannot normally be grouped.

**Exam Tip:** `uname -s -r` = `uname -sr`; options that take arguments may require special handling.

</details>

### 103.1.04 — How do you print text without a trailing newline?

<details>
<summary>Show hint</summary>

Think no newline.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `echo -n "Status:"`

**Exam Tip:** Bash `echo` normally appends a newline.

</details>

### 103.1.05 — How do you interpret escape sequences such as `\n` and `\t` with Bash echo?

<details>
<summary>Show hint</summary>

Enable escape interpretation.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `echo -e "Line1\nLine2"`

**Exam Tip:** `\n` = newline; `\t` = tab. `echo` behavior varies by implementation; `printf` is more predictable.

**Example:** `printf '%s\n' "Line1" "Line2"`

</details>

### 103.1.06 — Which command prints the current working directory?

<details>
<summary>Show hint</summary>

Print working directory.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `pwd`

**Exam Tip:** `pwd -L` uses the logical path; `pwd -P` resolves symbolic links to the physical path.

</details>

### 103.1.07 — Which uname options identify the kernel and machine?

<details>
<summary>Show hint</summary>

Release, machine, all.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `uname -r` = kernel release; `-s` = kernel name; `-m` = machine architecture; `-n` = node name; `-o` = OS; `-a` = all available information.

**Exam Tip:** Without options, `uname` prints the kernel name. `-v` reports the kernel version/build information, not the release.

</details>

### 103.1.08 — How do you identify the Linux distribution rather than its kernel release?

<details>
<summary>Show hint</summary>

OS identification file.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `cat /etc/os-release`

**Exam Tip:** `uname -r` identifies the running kernel release, not the distribution version.

</details>

### 103.1.09 — What happens when Bash processes a command line?

<details>
<summary>Show hint</summary>

Parsing comes before execution.

</details>

<details>
<summary>Show answer</summary>

**Answer:** History expansion (when enabled), parsing, shell expansions, redirections, command resolution, execution and exit status.

**Exam Tip:** Aliases are expanded during parsing; quoted words affect expansions. The program receives processed arguments, not the original typed line.

</details>

### 103.1.10 — What distinguishes a shell builtin from an external command?

<details>
<summary>Show hint</summary>

Current shell versus separate execution environment.

</details>

<details>
<summary>Show answer</summary>

**Answer:** A builtin is implemented by Bash; an external command is an executable file.

**Exam Tip:** Builtins such as `cd` and `export` can modify the current shell. Use `type` to identify a command. Builtins may run in a subshell in pipelines or other contexts.

</details>

### 103.1.11 — How do you start Bash or run one command in a new Bash process?

<details>
<summary>Show hint</summary>

A command string option.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `bash` starts another shell; `bash -c 'command'` executes a command string.

**Exam Tip:** `exit` leaves the current shell. `bash script.sh` runs a readable Bash script without requiring its executable bit.

**Example:** `bash -c 'echo "$HOME"'`

</details>


---

## Variables and shell environment

### 103.1.12 — How do shell variables differ from environment variables?

<details>
<summary>Show hint</summary>

Inheritance.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Shell variables exist in the shell; exported variables are passed to child processes.

**Exam Tip:** Changes made in a child do not propagate back to its parent.

</details>

### 103.1.13 — What is the correct syntax for assigning and reading a variable?

<details>
<summary>Show hint</summary>

No spaces around the assignment operator.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `name=Linux` assigns; `echo "$name"` reads the value.

**Exam Tip:** Use `${name}` to delimit the variable name, especially before adjacent letters. `name = Linux` attempts to run a command named `name`.

</details>

### 103.1.14 — How do you export a variable or list exported variables?

<details>
<summary>Show hint</summary>

Make it available to child processes.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `export course` or `export course=LPIC1`; `export -p` lists exported variables.

**Exam Tip:** Exporting a variable affects future child processes, not processes already running.

</details>

### 103.1.15 — How do you run a command with a temporary environment variable?

<details>
<summary>Show hint</summary>

Assignment before the command.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `env LANG=C ./script.sh` or `LANG=C ./script.sh`

**Exam Tip:** For an external command, the assignment affects only that invocation.

</details>

### 103.1.16 — What does `env -i` do?

<details>
<summary>Show hint</summary>

Ignore the inherited environment.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Runs a command with an initially empty environment.

**Exam Tip:** The command may create its own variables; use an absolute path when needed.

**Example:** `env -i /usr/bin/env`

</details>

### 103.1.17 — What is the difference between `set`, `env` and `export -p`?

<details>
<summary>Show hint</summary>

All shell variables versus exported variables.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `set` without arguments lists shell variables and functions; `env` prints the environment; `export -p` lists exported variables in shell syntax.

**Exam Tip:** `printenv HOME` prints the value of an exported variable.

</details>

### 103.1.18 — How do you remove a shell variable?

<details>
<summary>Show hint</summary>

Pass its name, not its value.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `unset course` (or `unset -v course`).

**Exam Tip:** `unset $course` expands the value and tries to unset a variable with that name instead.

</details>

### 103.1.19 — How do you remove a shell function named greet?

<details>
<summary>Show hint</summary>

Function-specific option.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `unset -f greet`

**Exam Tip:** `-f` targets functions; `-v` targets variables.

</details>

### 103.1.20 — What do HOME, USER, SHELL, PATH, PWD and OLDPWD represent?

<details>
<summary>Show hint</summary>

Identity, paths and shell.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `HOME`: home directory; `USER`: username; `SHELL`: configured login shell; `PATH`: command search path; `PWD`: current directory; `OLDPWD`: previous directory.

**Exam Tip:** `SHELL` does not necessarily identify the currently running shell. `LANG` sets the default locale, subject to locale overrides.

</details>

### 103.1.21 — What do `set -x`, `set +x`, `set -u` and `set -e` do?

<details>
<summary>Show hint</summary>

Shell options, not variable listings.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `-x`: trace expanded commands; `+x`: disable tracing; `-u`: error on unset variables in most expansions; `-e`: exit on unhandled command failure in applicable contexts.

**Exam Tip:** `set -e` has exceptions, including many conditional tests; it is not universal error handling.

</details>


---

## PATH and command resolution

### 103.1.22 — How does Bash search PATH for external commands?

<details>
<summary>Show hint</summary>

Colon-separated directories.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `PATH` contains directories separated by `:`; Bash normally uses the first matching executable, subject to command hashing.

**Exam Tip:** A name containing `/` uses that path rather than searching PATH.

</details>

### 103.1.23 — Why can a script in the current directory produce command not found?

<details>
<summary>Show hint</summary>

Current directory is not automatically searched.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Invoke an executable script using `./hello` or an absolute path.

**Exam Tip:** The file must be executable for direct invocation. Avoid adding `.` to PATH, especially for privileged shells.

</details>

### 103.1.24 — How do you give your home bin directory priority without losing PATH?

<details>
<summary>Show hint</summary>

Prepend, do not replace.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `export PATH="$HOME/bin:$PATH"`

**Exam Tip:** Appending uses `export PATH="$PATH:$HOME/bin"`. Earlier directories take precedence for external commands.

</details>

### 103.1.25 — What do `type -t` and `type -a` display?

<details>
<summary>Show hint</summary>

Type versus all matches.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `type -t echo` prints the command category; `type -a echo` lists all known matches.

**Exam Tip:** Typical categories: alias, keyword, function, builtin, file.

</details>

### 103.1.26 — Why can `which cd` fail even though cd works?

<details>
<summary>Show hint</summary>

Builtins are not executable files in PATH.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `cd` is a shell builtin; typical `which` implementations search PATH for executable files.

**Exam Tip:** `type cd` or `command -v cd` is preferable for shell-aware lookup.

</details>

### 103.1.27 — How do you list every executable named uname in PATH?

<details>
<summary>Show hint</summary>

All matches.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `which -a uname`

**Exam Tip:** `type -a uname` is shell-aware and can also report non-file matches. Merged `/usr` layouts may produce equivalent paths.

</details>

### 103.1.28 — What does hashed mean in type output, and how do you clear the cache?

<details>
<summary>Show hint</summary>

Remembered executable paths.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Bash caches executable locations; `hash` lists cached commands and `hash -r` clears them.

**Exam Tip:** Assigning PATH also clears Bash's remembered locations.

</details>

### 103.1.29 — What is the normal Bash command resolution order?

<details>
<summary>Show hint</summary>

Shell-defined names before external commands.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Alias expansion during parsing; then functions, builtins and external commands via hash/PATH for ordinary command names.

**Exam Tip:** `command name` bypasses shell functions; `builtin name` explicitly calls a builtin. A command containing `/` bypasses PATH.

</details>


---

## Quoting and expansions

### 103.1.30 — How do single quotes, double quotes and backslashes differ?

<details>
<summary>Show hint</summary>

Literal versus expandable text.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Single quotes preserve literal characters. Double quotes allow parameter and command substitution while protecting spaces and glob characters. An unquoted backslash escapes the next character.

**Exam Tip:** With `price=5`, `echo '$price'` prints `$price`; `echo "$price"` prints `5`; `echo \$price` prints `$price`.

</details>

### 103.1.31 — How do you pass a filename containing spaces as one argument?

<details>
<summary>Show hint</summary>

Protect word boundaries.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rm -- "My Notes.txt"` or `rm -- My\ Notes.txt`

**Exam Tip:** Unquoted spaces separate words; unquoted variable expansions may undergo word splitting and globbing. `--` ends option parsing for commands that support it.

</details>

### 103.1.32 — What does an unquoted backslash immediately before a newline do?

<details>
<summary>Show hint</summary>

Continue the command.

</details>

<details>
<summary>Show answer</summary>

**Answer:** It removes the backslash-newline pair, continuing the same logical command line.

**Exam Tip:** Bash normally displays the secondary prompt `>` (PS2); do not type it.

</details>

### 103.1.33 — How do you substitute the output of a command into another command?

<details>
<summary>Show hint</summary>

Dollar sign and parentheses.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `$(command)`; legacy syntax uses backticks.

**Exam Tip:** Quote the substitution to prevent unwanted word splitting and globbing. Trailing newlines are removed.

**Example:** `release=$(uname -r); echo "$release"`

</details>

### 103.1.34 — What is the difference between tilde, glob and arithmetic expansion?

<details>
<summary>Show hint</summary>

Home directory, filenames, integer calculation.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `~` expands to the home directory in ordinary unquoted use; `*.txt` expands to matching filenames; `$((2+3))` expands to `5`.

**Exam Tip:** Quoted `"*.txt"` is literal. Use `"$HOME"` instead of `"~"` when a quoted home path is needed.

</details>


---

## Command history and line editing

### 103.1.35 — What do HISTSIZE, HISTFILESIZE and HISTFILE control?

<details>
<summary>Show hint</summary>

Memory versus disk.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `HISTSIZE`: number of commands retained in memory; `HISTFILESIZE`: maximum history-file lines; `HISTFILE`: history-file path, usually `~/.bash_history`.

**Exam Tip:** Defaults vary by system and configuration.

</details>

### 103.1.36 — How do you display and repeat a numbered history entry?

<details>
<summary>Show hint</summary>

History list and exclamation mark.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `history` lists entries; `history 10` shows the last ten; `!42` repeats entry 42.

**Exam Tip:** History expansion is normally enabled in interactive Bash. Inspect old commands before repeating them.

</details>

### 103.1.37 — When does Bash save its command history?

<details>
<summary>Show hint</summary>

Session memory versus persistent file.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Normally, interactive Bash writes history on exit to `$HISTFILE`.

**Exam Tip:** A crash can lose unsaved entries. `histappend` controls appending instead of overwriting; explicit history commands can save earlier.

</details>

### 103.1.38 — How do you repeat the previous command or a command by prefix?

<details>
<summary>Show hint</summary>

History event designators.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `!!` repeats the previous command; `!uname` repeats the most recent command beginning with `uname`.

**Exam Tip:** `!$` expands to the last argument of the previous command. `!!:p` prints the expansion without executing it.

</details>

### 103.1.39 — How do you search and edit the command line interactively?

<details>
<summary>Show hint</summary>

Readline shortcuts.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `Ctrl+R`: reverse history search; Up/Down: browse history; `Ctrl+A`/`Ctrl+E`: start/end of line; `Ctrl+U`/`Ctrl+K`: delete to start/end.

**Exam Tip:** These are the usual Bash Emacs-mode bindings. `Ctrl+G` cancels reverse search.

</details>

### 103.1.40 — How do you manage Bash history explicitly?

<details>
<summary>Show hint</summary>

Append, read, write, clear.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `history -a` appends new entries; `history -n` reads new file entries; `history -w` writes the current list; `history -c` clears the in-memory list.

**Exam Tip:** `history -d 42` deletes entry 42; `fc` opens a previous command for editing and execution. Clearing memory alone does not reliably erase disk history.

</details>


---

## Manuals and help

### 103.1.41 — What are the main man page section numbers?

<details>
<summary>Show hint</summary>

Commands, formats, administration.

</details>

<details>
<summary>Show answer</summary>

**Answer:** 1 user commands; 2 system calls; 3 library functions; 4 special/device files; 5 file formats; 6 games; 7 miscellaneous; 8 system administration.

**Exam Tip:** Most exam questions distinguish sections 1, 5 and 8.

</details>

### 103.1.42 — How do you open the manual for the passwd file format?

<details>
<summary>Show hint</summary>

Section before name.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `man 5 passwd`

**Exam Tip:** `man 1 passwd` describes the password-changing command. `man -a passwd` opens matching pages in sequence.

</details>

### 103.1.43 — How do you find a command using a keyword or obtain its short description?

<details>
<summary>Show hint</summary>

Search versus exact-name description.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `apropos keyword` = `man -k keyword`; `whatis name` = `man -f name`.

**Exam Tip:** Both use the manual-page database; `mandb` rebuilds it when required.

</details>

### 103.1.44 — How do you navigate a man page using the usual less pager?

<details>
<summary>Show hint</summary>

Quit, search, repeat.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `q` quits; `/word` searches forward; `n` repeats the search; `N` reverses it.

**Exam Tip:** The pager may be configured differently.

</details>

### 103.1.45 — What do NAME, SYNOPSIS, DESCRIPTION and SEE ALSO mean in a man page?

<details>
<summary>Show hint</summary>

Manual structure.

</details>

<details>
<summary>Show answer</summary>

**Answer:** NAME: short description; SYNOPSIS: invocation syntax; DESCRIPTION: behavior/options; SEE ALSO: related documentation.

**Exam Tip:** In a synopsis, `[ ]` usually marks optional items; `...` indicates repetition; `|` indicates alternatives.

</details>

### 103.1.46 — Which help tools are useful besides man?

<details>
<summary>Show hint</summary>

Builtins, GNU manuals, quick options.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `help cd` explains a Bash builtin; `info coreutils` opens GNU Info documentation; `uname --help` displays short usage help.

**Exam Tip:** In Info, `q` quits and `n`/`p` navigate next/previous nodes. Info is supplementary to the explicit 103.1 command list.

</details>


---

## Command sequences and exit status

### 103.1.47 — How do `;`, `&&` and `||` differ between commands?

<details>
<summary>Show hint</summary>

Unconditional, success, failure.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `a; b`: run b after a regardless of status; `a && b`: run b only if a succeeds; `a || b`: run b only if a returns nonzero.

**Exam Tip:** Success convention: exit status 0.

**Example:** `uname -r && echo done`

</details>

### 103.1.48 — What does `$?` contain, and when must you read it?

<details>
<summary>Show hint</summary>

Previous exit status.

</details>

<details>
<summary>Show answer</summary>

**Answer:** The exit status of the most recently completed foreground pipeline. Read it immediately using `echo $?` or save it using `status=$?`.

**Exam Tip:** A second `echo $?` usually reports 0 because the first echo succeeded. Nonzero may indicate failure or a false/no-match condition.

</details>

### 103.1.49 — How do you print an error message only if a script returns nonzero?

<details>
<summary>Show hint</summary>

Conditional OR.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `./script || echo "Error"`

**Exam Tip:** The echo is skipped if the script returns 0.

</details>

### 103.1.50 — What do exit statuses 126 and 127 normally mean in Bash?

<details>
<summary>Show hint</summary>

Found but unusable versus not found.

</details>

<details>
<summary>Show answer</summary>

**Answer:** 126: command found but cannot be executed; 127: command not found.

**Exam Tip:** A command terminated by signal N is commonly reported as 128 + N in Bash.

</details>

### 103.1.51 — How do you group commands in the current shell versus a subshell?

<details>
<summary>Show hint</summary>

Braces versus parentheses.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `{ command1; command2; }` groups in the current shell; `(command1; command2)` runs in a subshell.

**Exam Tip:** Changes such as `cd` or variable assignments in a subshell do not affect its parent.

**Example:** `(cd /tmp; pwd); pwd`

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/103-1_Command_Line.md#1031--work-on-the-command-line)
