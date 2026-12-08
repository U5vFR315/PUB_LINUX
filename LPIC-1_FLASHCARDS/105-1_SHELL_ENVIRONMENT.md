# 105.1 — Customize and use the shell environment

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 4 | **Flashcards:** 42

## Contents

- [Bash startup files and shell types](#bash-startup-files-and-shell-types)
- [Configuration files and sourcing](#configuration-files-and-sourcing)
- [Environment variables and command search path](#environment-variables-and-command-search-path)
- [Aliases](#aliases)
- [Shell functions](#shell-functions)
- [Skeleton directories and new users](#skeleton-directories-and-new-users)

---

## Bash startup files and shell types

### 105.1.01 — What distinguishes a login shell from a non-login shell?

<details>
<summary>Show answer</summary>

**Answer:** A login shell is invoked with a leading `-` in its argument zero or with `--login` (`-l`). A non-login shell is not.

**Explanation:** Login and interactive are independent properties. A shell may be a non-interactive login shell, such as `bash -lc command`.

</details>

### 105.1.02 — Which startup files does a Bash login shell read, and in what order?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/profile`, then the first existing **readable** file among `~/.bash_profile`, `~/.bash_login`, `~/.profile`, in that order.

**Explanation:** The selected profile may source `~/.bashrc`. `/etc/profile` commonly sources `/etc/profile.d/*.sh`. `--noprofile` skips login startup files.

**Exam Tip:** Only one personal login profile is automatically selected.

</details>

### 105.1.04 — Why can creating `~/.bash_profile` make settings in `~/.profile` disappear?

<details>
<summary>Show answer</summary>

**Answer:** Bash selects `~/.bash_profile` first and no longer automatically reads `~/.profile`.

**Explanation:** Explicitly source the old profile using `. ~/.profile` if appropriate. Ensure `~/.bashrc` is still sourced for interactive login sessions; avoid sourcing the same file twice.

</details>

### 105.1.05 — Which files does an interactive non-login Bash read?

<details>
<summary>Show answer</summary>

**Answer:** `~/.bashrc`; on Debian-based systems, `/etc/bash.bashrc` is also normally read first. Red Hat-family configurations commonly source `/etc/bashrc` from `~/.bashrc`.

**Explanation:** Typical login chains: Debian: `~/.profile` sources `~/.bashrc`; Red Hat: `~/.bash_profile` sources `~/.bashrc`, which sources `/etc/bashrc`. These are distribution conventions, not universal Bash rules.

**Exam Tip:** `--norc` skips the normal interactive rc files; `--rcfile FILE` selects an alternative personal rc file.

</details>

### 105.1.09 — Which startup files does an ordinary non-interactive Bash script read?

<details>
<summary>Show answer</summary>

**Answer:** Normally none of the interactive rc or login profile files. If exported `BASH_ENV` names a file, Bash reads that file.

**Explanation:** Exceptions include non-interactive login shells and certain remote-shell invocations. Bash does not search `PATH` for the `BASH_ENV` file.

**Exam Tip:** Do not assume scripts inherit interactive aliases or read `~/.bashrc`.

</details>

### 105.1.10 — When does Bash execute `~/.bash_logout`?

<details>
<summary>Show answer</summary>

**Answer:** When an interactive login shell exits, or a non-interactive login shell executes the `exit` builtin.

**Explanation:** A regular non-login terminal shell does not read it. Typical use: logout cleanup.

</details>

### 105.1.34 — What does `echo "$0"` reveal about a login shell?

<details>
<summary>Show answer</summary>

**Answer:** A value such as `-bash` indicates a conventional login-shell invocation.

**Explanation:** A shell launched with `bash -l` may still report `bash`, and scripts can report their own names. `$0` is not a definitive shell-mode test.

</details>

### 105.1.43 — How can you reliably check whether Bash is a login or interactive shell?

<details>
<summary>Show answer</summary>

**Answer:** `shopt -q login_shell` tests login status; check whether `$-` contains `i` for interactivity.

**Example:**

```bash
shopt -q login_shell && echo "Login shell"
[[ $- == *i* ]] && echo "Interactive shell"
```

</details>

### 105.1.35 — How do `su - ben`, `su ben`, `sudo -i` and `sudo -s` differ?

<details>
<summary>Show answer</summary>

**Answer:** `su - ben` and `sudo -i` request login-style environments for the target account; `su ben` and `sudo -s` normally start non-login shells.

**Explanation:** The exact inherited environment depends on PAM, sudo policy and shell configuration. `sudo -i command` runs the command through the target login shell without an interactive prompt.

</details>

### 105.1.40 — Which shell types are typical for console logins, SSH and graphical terminals?

<details>
<summary>Show answer</summary>

**Answer:** A console login or interactive SSH login normally starts a login shell. A graphical terminal usually starts an interactive non-login shell.

**Explanation:** A graphical display manager is not itself a shell. Terminal settings can request a login shell, and `ssh host command` normally uses a non-interactive shell.

</details>

### 105.1.41 — Whose password is normally requested by `su -` and `sudo -i`?

<details>
<summary>Show answer</summary>

**Answer:** `su -` normally authenticates against the target account; `sudo -i` normally authenticates the invoking user and checks authorization.

**Explanation:** PAM and sudoers rules can change authentication behavior. A locked root password may prevent password-based `su -` without preventing authorized sudo use.

</details>


---

## Configuration files and sourcing

### 105.1.12 — Where should persistent environment variables, aliases and functions be configured?

<details>
<summary>Show answer</summary>

**Answer:** Export session variables in the active login profile; put interactive aliases, functions and prompt settings in `~/.bashrc`.

**Explanation:** A login shell must source its rc file if it needs these settings. Exported variables pass to child processes; aliases do not. Functions are not inherited unless explicitly exported to compatible Bash children.

</details>

### 105.1.13 — What is `/etc/profile.d/` used for?

<details>
<summary>Show answer</summary>

**Answer:** System-wide shell configuration snippets, commonly `*.sh`, sourced by `/etc/profile`.

**Explanation:** Use a root-controlled file such as `/etc/profile.d/company.sh` rather than modifying distribution-managed startup files unnecessarily. Check the actual sourcing logic.

</details>

### 105.1.14 — How does `source settings.sh` differ from `bash settings.sh`?

<details>
<summary>Show answer</summary>

**Answer:** `source` executes commands in the current shell; `bash` launches a separate Bash process.

**Explanation:** Sourced assignments and directory changes affect the current shell. A child process cannot directly change its parent shell variables or working directory.

**Example:**

```bash
printf "SITE=Berlin\n" > settings.sh
bash settings.sh
source ./settings.sh
echo "$SITE"
```

</details>

### 105.1.15 — How do you apply changes to `~/.bashrc` in the current shell?

<details>
<summary>Show answer</summary>

**Answer:** `source ~/.bashrc` or `. ~/.bashrc`.

**Explanation:** Other running shells are unaffected. Re-sourcing a file executes its commands again; removed definitions may need explicit cleanup.

</details>

### 105.1.16 — What is the portable alternative to the Bash `source` builtin?

<details>
<summary>Show answer</summary>

**Answer:** The dot builtin: `. ~/.profile`.

**Explanation:** The dot and filename are separate words. `./script.sh` executes a file instead of sourcing it.

**Exam Tip:** Source only trusted files; they execute with your current privileges.

</details>

### 105.1.17 — When does `export EDITOR=nano` added to a login profile take effect?

<details>
<summary>Show answer</summary>

**Answer:** When that profile is next executed, or immediately after sourcing it in the current shell.

**Explanation:** Example: `. ~/.profile`, provided this is the intended profile. Existing processes retain their own environments.

</details>


---

## Environment variables and command search path

### 105.1.22 — What do `env`, `set` and `printenv` display?

<details>
<summary>Show answer</summary>

**Answer:** `env` displays the process environment; `set` without arguments lists Bash variables and functions; `printenv NAME` prints an environment variable value.

**Explanation:** `unset NAME` removes a variable; `env NAME=value command` starts a command with a modified environment.

</details>

### 105.1.44 — How do you create, export, unexport and remove a shell variable?

<details>
<summary>Show answer</summary>

**Answer:** `NAME=value` assigns; `export NAME` or `export NAME=value` makes it inheritable; `export -n NAME` removes its export attribute in Bash; `unset NAME` removes the variable.

**Explanation:** Exporting affects subsequently launched child processes, not the parent or existing processes.

**Example:**

```bash
export SITE=Berlin
bash -c 'echo "$SITE"'
export -n SITE
unset SITE
```

</details>

### 105.1.45 — How can you run a command with a temporary or cleared environment?

<details>
<summary>Show answer</summary>

**Answer:** `NAME=value command` or `env NAME=value command` sets a variable for that invocation. `env -u NAME command` removes one variable; `env -i command` starts with an empty inherited environment.

**Example:**

```bash
LANG=C sort names.txt
env -i PATH=/usr/bin:/bin /usr/bin/env
```

</details>

### 105.1.18 — How do you append or prepend `$HOME/bin` to PATH without losing existing entries?

<details>
<summary>Show answer</summary>

**Answer:** Append: `export PATH="$PATH:$HOME/bin"`. Prepend: `export PATH="$HOME/bin:$PATH"`.

**Explanation:** These examples assume a non-empty existing PATH. Use the active login profile for persistent session settings; directories are colon-separated.

</details>

### 105.1.19 — Why does the order of PATH entries matter?

<details>
<summary>Show answer</summary>

**Answer:** For an external command without a slash, Bash searches PATH from left to right and uses the first eligible executable.

**Explanation:** Aliases, functions and builtins can take precedence; Bash also caches external command locations. Use `type -a name` to inspect resolution and `hash -r` to clear the cache.

</details>

### 105.1.20 — Why can `PATH=$HOME/bin` make `ls` fail, and how can you recover?

<details>
<summary>Show answer</summary>

**Answer:** It replaces the entire search path, removing standard command directories.

**Explanation:** A temporary recovery is `export PATH=/usr/local/bin:/usr/bin:/bin` (add administration directories if needed). Then restore the intended profile. Absolute paths such as `/usr/bin/ls` bypass PATH.

</details>

### 105.1.21 — Why should `.` and empty PATH entries be avoided?

<details>
<summary>Show answer</summary>

**Answer:** They allow execution of programs from the current directory during command lookup. A writable untrusted directory can contain a misleading command name.

**Explanation:** Leading or trailing colons and consecutive colons can create empty entries. Prefer trusted directories and explicitly run local programs with `./name`.

</details>

### 105.1.38 — What do common Bash and session variables represent?

<details>
<summary>Show answer</summary>

**Answer:** `HOSTNAME`: host name; `SHLVL`: Bash nesting level; `DISPLAY`: X display; `MAIL`: mailbox path; `HISTCONTROL`: history filtering.

**Explanation:** `HOSTTYPE` and `OSTYPE` describe the platform; `LANG` sets locale defaults; `MAILCHECK` controls mailbox checks; `HISTSIZE` and `HISTFILESIZE` limit in-memory history and history-file lines. Not all variables are exported or set in every session.

</details>

### 105.1.50 — What do `PS1` and `PS2` control?

<details>
<summary>Show answer</summary>

**Answer:** `PS1` is the primary interactive prompt; `PS2` is the continuation prompt for incomplete commands.

**Explanation:** Bash prompt escapes include `\u` (user), `\h` (short host name) and `\w` (working directory).

**Example:**

```bash
PS1='\u@\h:\w\$ '
PS2='> '
```

</details>


---

## Aliases

### 105.1.23 — How do you define and inspect an alias?

<details>
<summary>Show answer</summary>

**Answer:** `alias ll='ls -l'` defines it; `alias ll` displays it; `alias` lists aliases.

**Explanation:** No spaces around `=`. Arguments supplied after the alias are appended to the expanded command text.

</details>

### 105.1.24 — How do you remove an alias?

<details>
<summary>Show answer</summary>

**Answer:** `unalias ll` removes one; `unalias -a` removes all aliases in the current shell.

**Explanation:** Remove the persistent definition from its startup file too, otherwise it may return in a new shell.

</details>

### 105.1.25 — Where can aliases be stored persistently?

<details>
<summary>Show answer</summary>

**Answer:** `~/.bashrc`, or a file explicitly sourced from it, such as Debian's common `~/.bash_aliases`.

**Explanation:** Bash does not automatically read `~/.bash_aliases`. Login shells need to source `~/.bashrc` for these aliases.

</details>

### 105.1.26 — How can you invoke `ls` without its alias?

<details>
<summary>Show answer</summary>

**Answer:** `\ls` prevents alias expansion. `command ls` also bypasses shell functions; an absolute path such as `/usr/bin/ls` directly selects the executable.

**Explanation:** Quoting the name does not bypass a function with the same name.

</details>

### 105.1.27 — How do single and double quotes affect alias definitions?

<details>
<summary>Show answer</summary>

**Answer:** Double quotes expand variables when the alias is defined; single quotes preserve the expression for expansion when the alias is used.

**Example:**

```bash
alias now="echo $PWD"
alias later='echo $PWD'
# Change directory, then invoke now and later on a new line.
```

</details>

### 105.1.28 — Why does `alias ls='ls -l'` not expand forever?

<details>
<summary>Show answer</summary>

**Answer:** Bash does not recursively expand the same alias while expanding its replacement text.

**Explanation:** The replacement can begin with a different alias, which may then expand.

</details>

### 105.1.49 — Are aliases expanded in non-interactive Bash scripts?

<details>
<summary>Show answer</summary>

**Answer:** Not by default. `shopt -s expand_aliases` enables alias expansion in non-interactive Bash.

**Explanation:** Aliases expand when commands are parsed, not when executed. Define an alias on an earlier parsed line before using it. Functions are usually better for scripts.

</details>


---

## Shell functions

### 105.1.29 — What are the two common Bash function definition forms?

<details>
<summary>Show answer</summary>

**Answer:** `name() { commands; }` and `function name { commands; }`.

**Explanation:** The first form is POSIX shell syntax. Separate the closing brace from the preceding command using a semicolon or newline.

</details>

### 105.1.30 — How do you write a function that prints its first argument?

<details>
<summary>Show answer</summary>

**Answer:** `greet() { printf "Hello, %s\n" "$1"; }`

**Explanation:** Call it with `greet World`. Function arguments are available as `$1`, `$2`, etc.; `"$@"` preserves individual arguments.

</details>

### 105.1.31 — When is a function preferable to an alias?

<details>
<summary>Show answer</summary>

**Answer:** When arguments need to be reused, reordered or tested, or when several commands must run conditionally.

**Example:**

```bash
mkcd() { mkdir -p -- "$1" && cd -- "$1"; }
mkcd project
```

**Exam Tip:** A directly called function can change the current shell directory.

</details>

### 105.1.32 — Can a Bash function change variables in its calling shell?

<details>
<summary>Show answer</summary>

**Answer:** Yes, a directly invoked function runs in the current shell environment; ordinary assignments can remain after it returns.

**Explanation:** A function executed in a subshell, command substitution or most pipeline stages cannot propagate changes back to the parent.

</details>

### 105.1.46 — How do you restrict a variable to a Bash function?

<details>
<summary>Show answer</summary>

**Answer:** Use `local NAME=value` inside the function.

**Example:**

```bash
count=1
show() { local count=3; echo "$count"; }
show       # 3
echo "$count"  # 1
```

</details>

### 105.1.33 — How do you inspect and remove a function?

<details>
<summary>Show answer</summary>

**Answer:** `type greet` or `declare -f greet` shows its definition; `unset -f greet` removes it.

**Explanation:** `declare -F` lists function names. `unset -v NAME` explicitly targets a variable.

</details>

### 105.1.47 — How can a Bash function be inherited by a child Bash?

<details>
<summary>Show answer</summary>

**Answer:** Mark it for export with `export -f name`.

**Explanation:** This is Bash-specific and may be restricted by security settings. Exported functions are not ordinary portable environment variables.

**Example:**

```bash
greet() { echo hello; }
export -f greet
bash -c greet
```

</details>


---

## Skeleton directories and new users

### 105.1.36 — What is `/etc/skel`, and when is its content copied?

<details>
<summary>Show answer</summary>

**Answer:** The default skeleton directory for newly created home directories. `useradd -m USER` normally copies its contents when creating the home.

**Explanation:** Common templates include `.bashrc`, `.profile` or `.bash_profile`, and `.bash_logout`. Editing `/etc/skel` does not update existing homes. Debian `adduser` can use its own configured skeleton.

</details>

### 105.1.48 — How do you select an alternative skeleton directory for a new user?

<details>
<summary>Show answer</summary>

**Answer:** `sudo useradd -m -k /etc/skel-team alice` uses the specified skeleton while creating the home.

**Explanation:** `useradd -D` displays account creation defaults; `/etc/default/useradd` may define `SKEL`. Keep skeleton files administrator-controlled and free of secrets.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/105-1_SHELL_ENVIRONMENT.md#1051--customize-and-use-the-shell-environment)
