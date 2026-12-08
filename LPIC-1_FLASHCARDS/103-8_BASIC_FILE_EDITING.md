# 103.8 — Basic file editing

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 3 | **Flashcards:** 38

## Contents

- [Editor fundamentals and modes](#editor-fundamentals-and-modes)
- [Navigation](#navigation)
- [Inserting and changing text](#inserting-and-changing-text)
- [Deleting, copying and undoing](#deleting-copying-and-undoing)
- [Searching and replacing](#searching-and-replacing)
- [Saving, exiting and recovery](#saving-exiting-and-recovery)
- [Default editors and alternatives](#default-editors-and-alternatives)

---

## Editor fundamentals and modes

### 103.8.01 — Why should a Linux administrator know vi, and what is Vim?

<details>
<summary>Show answer</summary>

**Answer:** `vi` is a traditional, standardized Unix text editor, commonly available on servers and rescue systems. Vim (Vi IMproved) extends it.

**Explanation:** Vim adds features such as syntax highlighting, visual selection and multi-level undo. The `vi` command often invokes Vim, but not on every system.

</details>

### 103.8.02 — What are the main modes of vi and Vim?

<details>
<summary>Show answer</summary>

**Answer:** Normal mode interprets keys as commands; Insert mode enters text; command-line mode accepts Ex commands and search patterns.

**Explanation:** Enter Insert mode with `i`, `a` or `o`; enter command-line mode with `:`, `/` or `?`. Vim also provides Visual mode (`v` for characters, `V` for lines, `Ctrl+V` for blocks). Normal mode is also called command mode in traditional vi terminology.

</details>

### 103.8.03 — How does Vim normally indicate Insert mode?

<details>
<summary>Show answer</summary>

**Answer:** `-- INSERT --` appears at the bottom when the `showmode` option is enabled.

**Exam Tip:** The absence of this indicator alone does not guarantee Normal mode.

</details>

### 103.8.04 — Which key returns you from Insert mode to Normal mode?

<details>
<summary>Show answer</summary>

**Answer:** `Esc`

**Explanation:** It also cancels an unfinished command-line entry. Press it before entering `:wq` to avoid inserting those characters into the file.

</details>

### 103.8.45 — How do you open a file in vi, starting at line 25?

<details>
<summary>Show answer</summary>

**Answer:** `vi +25 notes.txt`

**Explanation:** `vi notes.txt` opens the file normally; a nonexistent file can be created when you save it.

</details>


---

## Navigation

### 103.8.05 — What do `h`, `j`, `k` and `l` do in Normal mode?

<details>
<summary>Show answer</summary>

**Answer:** `h`: left; `j`: down; `k`: up; `l`: right.

**Example:** `3j` moves down three lines.

</details>

### 103.8.06 — How do you jump to the first or last line of a file?

<details>
<summary>Show answer</summary>

**Answer:** `1G` jumps to the first line; `G` jumps to the last. Vim also supports `gg` for the first line.

</details>

### 103.8.07 — How do you jump to line 25?

<details>
<summary>Show answer</summary>

**Answer:** `25G` in Normal mode, or `:25` followed by Enter.

</details>

### 103.8.08 — What do `0`, `^`, `$`, `w`, `b` and `e` do?

<details>
<summary>Show answer</summary>

**Answer:** `0`: first column; `^`: first nonblank character; `$`: end of line; `w`: next word start; `b`: previous word start; `e`: end of word.

**Exam Tip:** `0` and `^` differ on indented lines.

</details>

### 103.8.46 — How do you display or hide line numbers?

<details>
<summary>Show answer</summary>

**Answer:** `:set number` displays line numbers; `:set nonumber` hides them.

**Explanation:** These are display settings; the file contents are unchanged. Short forms: `:set nu` and `:set nonu`.

</details>


---

## Inserting and changing text

### 103.8.09 — What is the difference between `i` and `a`?

<details>
<summary>Show answer</summary>

**Answer:** `i` inserts before the cursor; `a` appends after it. Both enter Insert mode.

</details>

### 103.8.10 — What is the difference between `o` and `O`?

<details>
<summary>Show answer</summary>

**Answer:** `o` opens a new line below; `O` opens a new line above. Both enter Insert mode.

</details>

### 103.8.11 — What do `I` and `A` do?

<details>
<summary>Show answer</summary>

**Answer:** `I` inserts before the first nonblank character of the line; `A` appends at the end of the line. Both enter Insert mode.

</details>

### 103.8.41 — How do you replace text using `r`, `s`, `cw`, `cc` and `c$`?

<details>
<summary>Show answer</summary>

**Answer:** `r` replaces one character and stays in Normal mode; `s` deletes one character and enters Insert mode; `cw` changes a word (from its start); `cc` changes the current line; `c$` changes to the end of the line.

**Example:** At the start of `apple pie`, press `cw`, type `pear`, then press `Esc` to obtain `pear pie`.

</details>

### 103.8.47 — Which Normal-mode command repeats the last change?

<details>
<summary>Show answer</summary>

**Answer:** `.` (dot)

**Example:** After `dd`, move to another line and press `.` to delete that line as well. This repeats a change, not the last cursor movement.

</details>


---

## Deleting, copying and undoing

### 103.8.13 — What do `x`, `dd`, `dw` and `D` delete?

<details>
<summary>Show answer</summary>

**Answer:** `x`: character under the cursor; `dd`: current line; `dw`: to the next word boundary (normally the next word start); `D`: to the end of the line.

**Explanation:** `d` is an operator followed by a motion; `dd` is linewise. `D` is equivalent to `d$`.

</details>

### 103.8.14 — How do you delete the current line and the next two lines?

<details>
<summary>Show answer</summary>

**Answer:** `3dd`

**Explanation:** A count repeats an operation, e.g. `3yy` yanks three lines and `3j` moves down three lines.

</details>

### 103.8.15 — What do `yy`, `yw`, `p` and `P` do?

<details>
<summary>Show answer</summary>

**Answer:** `yy` yanks the current line; `yw` yanks to the next word boundary; `p` puts text after the cursor or below the current line; `P` puts it before the cursor or above the current line.

**Exam Tip:** Whether `p` inserts characters or whole lines depends on the register contents.

</details>

### 103.8.16 — How do you duplicate the current line?

<details>
<summary>Show answer</summary>

**Answer:** `yyp`

**Explanation:** Yank the line, then put a copy below it. `yyP` puts it above.

</details>

### 103.8.17 — How do you move a line elsewhere in a file?

<details>
<summary>Show answer</summary>

**Answer:** Use `dd` to cut the line, move to the destination, then use `p` below it or `P` above it.

**Example:** `ddp` exchanges the current line with the following line, provided one exists.

</details>

### 103.8.18 — How do you undo and redo changes in Vim?

<details>
<summary>Show answer</summary>

**Answer:** `u` undoes a change; `Ctrl+R` redoes it.

**Explanation:** Vim normally supports multiple undo steps. Traditional vi may have only single-level undo.

</details>

### 103.8.19 — Where does text deleted with `dd` or `x` normally go?

<details>
<summary>Show answer</summary>

**Answer:** Into the unnamed register, from which `p` or `P` retrieves it.

**Explanation:** Yanking also updates this register. Vim maintains additional registers, including register `0` for the most recent yank. A buffer contains the document being edited; a register stores text or other small pieces of data.

</details>


---

## Searching and replacing

### 103.8.20 — How do you search forward, search backward and repeat a search?

<details>
<summary>Show answer</summary>

**Answer:** `/pattern` then Enter searches forward; `?pattern` then Enter searches backward. `n` repeats in the same direction; `N` repeats in the opposite direction.

**Example:** `/Port` then Enter finds the next occurrence of Port; `?Error` then Enter finds a preceding occurrence. Search patterns are regular expressions; Vim syntax differs in some details from GNU grep.

</details>

### 103.8.23 — How do you substitute text in the current line, the entire file or a line range?

<details>
<summary>Show answer</summary>

**Answer:** `:s/old/new/` replaces the first match on the current line; `:s/old/new/g` replaces all matches there; `:%s/old/new/g` replaces all matches in the file; `:2,4s/old/new/g` restricts replacement to lines 2–4.

**Example:** `:%s/http:/https:/g` replaces the scheme prefix throughout the buffer. Press Enter to execute. The `g` flag affects matches per line; `%` selects all lines.

</details>

### 103.8.48 — How do you replace text throughout a file but confirm each match?

<details>
<summary>Show answer</summary>

**Answer:** `:%s/old/new/gc` followed by Enter.

**Explanation:** `c` requests confirmation: `y` accepts a replacement, `n` skips it. Useful when editing configuration files.

</details>


---

## Saving, exiting and recovery

### 103.8.25 — What do `:w`, `:q`, `:wq` and `:x` do?

<details>
<summary>Show answer</summary>

**Answer:** `:w` writes the buffer; `:q` closes the current window if no unsaved changes prevent it; `:wq` writes and closes; `:x` writes only if modified, then closes.

**Explanation:** In a single-window session, closing the window exits the editor. `:wq` can update the modification time even if the text is unchanged. Enter is required for colon commands.

</details>

### 103.8.26 — How do you exit vi without saving changes using a colon command?

<details>
<summary>Show answer</summary>

**Answer:** Press `Esc`, type `:q!`, then press Enter.

**Exam Tip:** This discards unsaved changes in a normal single-buffer session; it does not undo changes already written to disk.

</details>

### 103.8.27 — Which Normal-mode command saves if needed and exits?

<details>
<summary>Show answer</summary>

**Answer:** `ZZ` (two uppercase Z characters).

**Explanation:** Equivalent to `:x`; unlike `:wq`, it normally does not rewrite an unchanged file.

</details>

### 103.8.29 — What does Vim error E37 (No write since last change) mean?

<details>
<summary>Show answer</summary>

**Answer:** Unsaved changes prevent quitting. Use `:wq` to save and exit, or `:q!` to discard them.

</details>

### 103.8.30 — What does `:w!` do, and what are its limitations?

<details>
<summary>Show answer</summary>

**Answer:** It forces a write despite Vim’s read-only setting, where the operating system permits it.

**Explanation:** `:w!` does not bypass filesystem permissions, ACLs or a read-only filesystem. It may overwrite a read-only file when the necessary permissions permit replacement. E45 can indicate Vim’s `readonly` option; E212 indicates a failure to open the file for writing.

</details>

### 103.8.36 — Why might Ctrl+Z return you to the shell while editing in vi?

<details>
<summary>Show answer</summary>

**Answer:** It suspends vi as a shell job when job control is available. Use `fg` to resume it with its unsaved buffer intact.

**Exam Tip:** Ctrl+Z is not a save or quit command.

</details>

### 103.8.43 — Which Normal-mode command exits without saving, without a colon?

<details>
<summary>Show answer</summary>

**Answer:** `ZQ` in Vim, equivalent to `:q!`.

</details>

### 103.8.44 — How do you open and close Vim’s built-in help?

<details>
<summary>Show answer</summary>

**Answer:** `:help` opens help; `:q` closes its window.

**Example:** `:help dd` opens help for the line deletion command.

</details>


---

## Default editors and alternatives

### 103.8.31 — Which environment variables commonly select a default text editor?

<details>
<summary>Show answer</summary>

**Answer:** `EDITOR` and `VISUAL`. Many programs prefer `VISUAL` over `EDITOR`.

**Explanation:** The application chooses which variable it reads and in what order. The shell merely passes exported variables to child processes.

</details>

### 103.8.32 — How do you make Vim your preferred editor for new interactive Bash shells?

<details>
<summary>Show answer</summary>

**Answer:** Add `export EDITOR=vim` to `~/.bashrc`. Set `export VISUAL=vim` as well if needed.

**Explanation:** Run `source ~/.bashrc` to apply the change in the current Bash session. Login shells may require the equivalent setting in a login startup file, such as `~/.bash_profile`.

</details>

### 103.8.33 — How do you select the system-wide editor on Debian, and how can a user select their own?

<details>
<summary>Show answer</summary>

**Answer:** System-wide: `sudo update-alternatives --config editor`. Per-user: `select-editor`.

**Explanation:** The former changes the `/usr/bin/editor` alternative. The latter saves a preference in `~/.selected_editor` for `sensible-editor`; `VISUAL` and `EDITOR` take precedence there. Other applications may use different rules.

</details>

### 103.8.34 — How do you save and exit GNU nano?

<details>
<summary>Show answer</summary>

**Answer:** `Ctrl+O` writes the file (confirm the name with Enter); `Ctrl+X` exits.

**Explanation:** `^` in nano’s shortcut bar represents Ctrl. Nano uses ordinary text entry rather than vi-style Normal and Insert modes.

</details>

### 103.8.35 — How do you save and exit GNU Emacs?

<details>
<summary>Show answer</summary>

**Answer:** `Ctrl+X Ctrl+S` saves; `Ctrl+X Ctrl+C` exits.

**Explanation:** Emacs writes these shortcuts as `C-x C-s` and `C-x C-c`. It is an extensible editor; basic awareness is sufficient for this objective.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/103-8_Basic_File_Editing.md#1038--basic-file-editing)
