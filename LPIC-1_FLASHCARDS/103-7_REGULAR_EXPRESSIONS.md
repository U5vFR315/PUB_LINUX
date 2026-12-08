# 103.7 — Search text files using regular expressions

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 3 | **Flashcards:** 42

## Contents

- [Regular expression fundamentals](#regular-expression-fundamentals)
- [Basic and extended regular expressions](#basic-and-extended-regular-expressions)
- [Searching file content with grep](#searching-file-content-with-grep)
- [Editing text with sed](#editing-text-with-sed)
- [Filesystem and pager searches](#filesystem-and-pager-searches)

---

## Regular expression fundamentals

### 103.7.01 — What is a regular expression, and how do literals differ from metacharacters?

<details>
<summary>Show answer</summary>

**Answer:** A regex describes a text pattern. Literals match themselves; metacharacters such as `.`, `*`, `[ ]`, `^` and `$` have special meanings.

</details>

### 103.7.02 — Why should you normally single-quote a regex on the command line?

<details>
<summary>Show answer</summary>

**Answer:** Single quotes prevent shell expansion before the regex reaches the tool. Example: `grep 'M[ae]ier' contacts.txt`.

**Explanation:** Double quotes still allow parameter and command substitution and certain backslash processing.

</details>

### 103.7.03 — How do you match Meier, Maier, Mayer and Meyer in contacts.txt?

<details>
<summary>Show answer</summary>

**Answer:** `grep 'M[ae][iy]er' contacts.txt`

**Explanation:** Each bracket expression matches exactly one character. ERE alternative: `grep -E 'M(ei|ai|ay|ey)er' contacts.txt`.

</details>

### 103.7.04 — What do `.` and `\.` match in a regex?

<details>
<summary>Show answer</summary>

**Answer:** `.` matches one arbitrary character (normally not a newline); `\.` or `[.]` matches a literal dot.

</details>

### 103.7.05 — How do you search server.log for the literal string 10.0.0.5?

<details>
<summary>Show answer</summary>

**Answer:** `grep '10\.0\.0\.5' server.log` or `grep -F '10.0.0.5' server.log`.

**Explanation:** This matches a substring, not necessarily a complete IP token. Use `grep -Fw '10.0.0.5' server.log` for word boundaries; even that is not full IP-token validation.

</details>

### 103.7.06 — What is the difference between `[^0-9]` and `^[0-9]`?

<details>
<summary>Show answer</summary>

**Answer:** `[^0-9]` matches one non-digit character; `^[0-9]` matches a digit at the beginning of a line.

**Explanation:** `grep '^[0-9]' addresses.txt` selects lines starting with a digit. `^[^0-9]` selects lines starting with a non-digit; empty lines do not match.

</details>

### 103.7.07 — How are POSIX character classes written?

<details>
<summary>Show answer</summary>

**Answer:** `[[:digit:]]` digits; `[[:alpha:]]` letters; `[[:alnum:]]` letters or digits; `[[:upper:]]` uppercase; `[[:lower:]]` lowercase; `[[:space:]]` whitespace; `[[:blank:]]` horizontal blanks; `[[:xdigit:]]` hexadecimal digits.

**Explanation:** Classes must occur inside a bracket expression. Character interpretation can depend on locale; `LC_ALL=C` gives predictable ASCII-oriented matching.

</details>

### 103.7.09 — What do the anchors `^`, `$` and `^$` mean?

<details>
<summary>Show answer</summary>

**Answer:** `^` beginning of line; `$` end of line; `^$` empty line.

**Explanation:** `^Port 22$` matches an entire line containing exactly `Port 22`. `^[[:space:]]*$` also matches whitespace-only lines.

</details>

### 103.7.12 — How do you match 22 as a whole word instead of matching 2222 or 122?

<details>
<summary>Show answer</summary>

**Answer:** `grep -w '22' file.txt`, `grep '\<22\>' file.txt` or `grep '\b22\b' file.txt`.

**Explanation:** GNU word boundaries use letters, digits and underscore as word characters. `-x` requires the entire line to match; `-w` requires a whole-word match.

</details>

### 103.7.13 — What do regex quantifiers mean?

<details>
<summary>Show answer</summary>

**Answer:** `*` zero or more; `+` one or more; `?` zero or one; `{n}` exactly n; `{n,}` at least n; `{n,m}` between n and m.

**Explanation:** These are ERE forms. A quantifier applies to the preceding character, bracket expression or group.

</details>

### 103.7.14 — How do shell globs differ from regular expressions?

<details>
<summary>Show answer</summary>

**Answer:** Glob `*` matches any string and `?` one character. Regex `*` repeats the preceding element; ERE `?` makes it optional; `.` matches one character.

**Explanation:** Regex `.*` matches arbitrary text. `grep 'a*'` selects every line because zero occurrences suffice.

</details>

### 103.7.15 — Why does `<.*>` match several tags, and how do you match individual tags?

<details>
<summary>Show answer</summary>

**Answer:** POSIX regex matching favors the longest match at the leftmost matching position. `<.*>` can extend to the last `>`; `<[^>]*>` stops at the first `>`.

**Explanation:** This is simple delimiter matching, not an HTML parser.

</details>

### 103.7.34 — Which manual page documents POSIX regular expression syntax?

<details>
<summary>Show answer</summary>

**Answer:** `man 7 regex`

**Explanation:** `regex(3)` instead describes the regex programming interface.

</details>


---

## Basic and extended regular expressions

### 103.7.16 — Which metacharacters differ between GNU BRE and ERE?

<details>
<summary>Show answer</summary>

**Answer:** BRE: `\+`, `\?`, `\{n,m\}`, `\( ... \)`, `\|`. ERE: `+`, `?`, `{n,m}`, `( ... )`, `|`.

**Explanation:** Both use `.`, `*`, bracket expressions and anchors. GNU BRE `\+`, `\?` and `\|` are extensions, not portable POSIX BRE syntax. `grep` and `sed` default to BRE; use `-E` for ERE.

**Exam Tip:** `grep 'a+b'` searches for a literal plus; `grep -E 'a+b'` matches `aaab`.

</details>

### 103.7.19 — What do grouping and alternation do in ERE?

<details>
<summary>Show answer</summary>

**Answer:** `( ... )` groups elements; `|` separates alternatives. A quantifier after a group applies to the entire group.

**Explanation:** `(ha){2,}` matches `haha` or `hahaha`; `ha{2,}` matches `h` followed by at least two `a` characters.

</details>

### 103.7.20 — What does the backreference `\1` mean inside a regex?

<details>
<summary>Show answer</summary>

**Answer:** It matches the exact text previously captured by group 1. Example: `grep -E '\b([[:alpha:]]+) \1\b' text.txt` finds adjacent repeated words.

**Explanation:** GNU grep supports backreferences in BRE and ERE; ERE backreferences are not portable POSIX ERE. In BRE use `\(...\)` to capture.

</details>

### 103.7.21 — What are the modern equivalents of egrep and fgrep?

<details>
<summary>Show answer</summary>

**Answer:** `egrep` = `grep -E` (extended regex); `fgrep` = `grep -F` (fixed strings). `grep -G` explicitly selects BRE.

**Explanation:** The legacy names are obsolete in GNU grep; recognize them for the exam.

</details>


---

## Searching file content with grep

### 103.7.10 — How do you count empty lines in config/sshd.conf?

<details>
<summary>Show answer</summary>

**Answer:** `grep -c '^$' config/sshd.conf`

**Explanation:** `-c` counts matching lines, not individual matches. For whitespace-only lines as well, use `grep -c '^[[:space:]]*$' config/sshd.conf`.

</details>

### 103.7.11 — How do you display a configuration file without blank lines or comments?

<details>
<summary>Show answer</summary>

**Answer:** `grep -Ev '^[[:space:]]*(#|$)' config/sshd.conf`

**Explanation:** This also excludes indented comments and whitespace-only lines. For strictly empty lines and comments starting in column one: `grep -Ev '^(#|$)' config/sshd.conf`.

</details>

### 103.7.17 — How do you search server.log for ERROR or WARN using ERE?

<details>
<summary>Show answer</summary>

**Answer:** `grep -E 'ERROR|WARN' server.log`

**Explanation:** Legacy: `egrep 'ERROR|WARN' server.log`. GNU BRE: `grep 'ERROR\|WARN' server.log`.

</details>

### 103.7.22 — How do you search source.c for the literal string a[1]*b?

<details>
<summary>Show answer</summary>

**Answer:** `grep -F 'a[1]*b' source.c`

**Explanation:** Fixed-string matching disables regex interpretation, but shell quoting is still necessary.

</details>

### 103.7.23 — What do grep options -i, -v, -n and -c do?

<details>
<summary>Show answer</summary>

**Answer:** `-i` ignores case; `-v` inverts selection; `-n` prefixes line numbers; `-c` counts selected lines per input file.

</details>

### 103.7.24 — How do you count lines in server.log that do not contain INFO?

<details>
<summary>Show answer</summary>

**Answer:** `grep -vc 'INFO' server.log`

**Explanation:** Equivalent: `grep -v 'INFO' server.log | wc -l`.

</details>

### 103.7.25 — How do grep -r and -R differ?

<details>
<summary>Show answer</summary>

**Answer:** `grep -r 'Port' /etc` searches recursively, following symlinks given as command-line operands but skipping symlinks encountered during traversal. `-R` follows all symlinks.

**Explanation:** Recursive results normally include the filename. Use `-R` cautiously: it can traverse unexpected locations.

</details>

### 103.7.26 — How do you extract IPv4-shaped strings from server.log, one match per line?

<details>
<summary>Show answer</summary>

**Answer:** `grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' server.log`

**Explanation:** `-o` prints non-empty matches rather than complete lines. This pattern checks shape only: it also matches invalid octets and may match substrings of longer strings.

</details>

### 103.7.38 — How do you show WARN matches with line numbers and one surrounding line on each side?

<details>
<summary>Show answer</summary>

**Answer:** `grep -n -C 1 'WARN' server.log`

**Explanation:** `-A N` shows N lines after a match; `-B N` before; `-C N` both. A colon separates match line numbers, a hyphen separates context line numbers.

</details>

### 103.7.43 — How do you list only filenames with or without a matching line?

<details>
<summary>Show answer</summary>

**Answer:** `grep -l 'ERROR' *.log` lists files with a match; `grep -L 'ERROR' *.log` lists files without a match.

**Explanation:** `-l` is lowercase L, not `-1`.

</details>

### 103.7.44 — How do you test for a match silently, and what are grep exit codes?

<details>
<summary>Show answer</summary>

**Answer:** `grep -q 'ERROR' server.log` suppresses normal output. Exit status: `0` = match, `1` = no match, `2` = error (GNU grep).

**Explanation:** With `-q`, a match can yield status 0 even if another input caused an error. Useful in shell conditions.

</details>

### 103.7.45 — How do you supply multiple grep patterns or read patterns from a file?

<details>
<summary>Show answer</summary>

**Answer:** `grep -e 'ERROR' -e 'WARN' server.log` or `grep -f patterns.txt server.log`.

**Explanation:** `-e` adds a pattern (also useful for patterns beginning with `-`); `-f` reads one pattern per line. A line matches if any pattern matches.

</details>


---

## Editing text with sed

### 103.7.29 — How do you print or remove matching lines with sed?

<details>
<summary>Show answer</summary>

**Answer:** `sed -n '/ERROR/p' server.log` prints matching lines only; `sed '/ERROR/d' server.log` omits them.

**Explanation:** `-n` disables automatic printing; without it `p` duplicates matching lines. `sed '/^#/d' file.conf` omits comments starting at column one. The input file stays unchanged without `-i`.

</details>

### 103.7.31 — What do `\1` through `\9` mean in a sed replacement?

<details>
<summary>Show answer</summary>

**Answer:** They insert text captured by the corresponding group. Groups are numbered by opening parentheses from left to right.

**Explanation:** `echo 'Port 22' | sed -E 's/Port ([0-9]+)/\1:Port/'` outputs `22:Port`.

</details>

### 103.7.32 — How do you change a leading YYYY-MM-DD date into DD.MM.YYYY using sed and ERE?

<details>
<summary>Show answer</summary>

**Answer:** `sed -E 's/^([0-9]{4})-([0-9]{2})-([0-9]{2})/\3.\2.\1/' server.log`

**Explanation:** `-r` is the older GNU alias for `-E`. This rearranges date-shaped text; it does not validate dates.

</details>

### 103.7.33 — Why does `sed 's/([0-9]+)/<\1>/'` fail?

<details>
<summary>Show answer</summary>

**Answer:** BRE treats unescaped parentheses and `+` as literals, so `\1` refers to a nonexistent group.

**Explanation:** Correct GNU BRE: `sed 's/\([0-9]\+\)/<\1>/'`. ERE: `sed -E 's/([0-9]+)/<\1>/'`.

</details>

### 103.7.39 — How do you replace an entire matching configuration line with sed?

<details>
<summary>Show answer</summary>

**Answer:** `sed '/^PermitRootLogin/c PermitRootLogin no' sshd_config`

**Explanation:** GNU `c` replaces the selected line(s); `s/pattern/replacement/` replaces matching text within a line. This example only previews output and does not change the file.

</details>

### 103.7.41 — How do you run several sed commands from a file or the command line?

<details>
<summary>Show answer</summary>

**Answer:** `sed -f cleanup.sed file.conf` reads a sed script. `sed -e '/^#/d' -e '/^$/d' file.conf` supplies multiple commands inline.

</details>

### 103.7.42 — How do you substitute text in place and keep a backup?

<details>
<summary>Show answer</summary>

**Answer:** `sed -i.bak 's/old/new/g' file.conf` modifies `file.conf` and saves the previous version as `file.conf.bak`.

**Explanation:** `g` replaces every non-overlapping match per line; without it, only the first match per line is replaced. Preview without `-i` before editing.

</details>

### 103.7.46 — How do you reuse the whole matched text in a sed replacement or avoid escaping slashes?

<details>
<summary>Show answer</summary>

**Answer:** `&` inserts the whole match: `echo '42' | sed 's/[0-9][0-9]*/[&]/'` outputs `[42]`. Escape a literal ampersand in replacement as `\&`.

**Explanation:** Use another delimiter for path substitutions: `sed 's|/old/path|/new/path|g' file.conf`.

</details>

### 103.7.47 — How do you select a range of lines with sed?

<details>
<summary>Show answer</summary>

**Answer:** `sed -n '2,5p' file.txt` prints lines 2–5; `sed -n '/START/,/END/p' file.txt` prints ranges from START through END; `sed '1d' file.txt` omits the first line; `sed '$d' file.txt` omits the last.

**Explanation:** Addresses are inclusive. With two regex addresses, the end pattern is checked starting on the line after the start match.

</details>


---

## Filesystem and pager searches

### 103.7.28 — How do you use find and grep to search only selected files?

<details>
<summary>Show answer</summary>

**Answer:** `find config -type f -name '*.conf' -exec grep -H 'Port' {} +`

**Explanation:** `{} +` batches paths; `{} \;` invokes grep separately per file. `-H` forces filenames even if a batch contains only one file.

</details>

### 103.7.36 — How do you use find -regex to locate files named nginx.conf under /etc?

<details>
<summary>Show answer</summary>

**Answer:** `find /etc -type f -regex '.*/nginx\.conf'`

**Explanation:** `-regex` matches the entire path, not just the basename. `-iregex` ignores case. `-name` uses a shell-style glob rather than a regex.

</details>

### 103.7.37 — How do you select ERE syntax for GNU find -regex?

<details>
<summary>Show answer</summary>

**Answer:** `-regextype posix-extended` must precede the relevant `-regex` test.

**Explanation:** `find config -regextype posix-extended -type f -regex '.*/n[a-z]+\.(conf|txt)'`. GNU find normally uses an Emacs-derived dialect; `egrep` is another supported type, not necessarily identical in all details.

</details>

### 103.7.40 — How do you search for ERROR or WARN in less?

<details>
<summary>Show answer</summary>

**Answer:** Type `/ERROR|WARN` and press Enter. `?pattern` searches backward; `n` repeats in the same direction; `N` repeats in the opposite direction.

**Explanation:** Regex syntax depends on the library used to build less; typical Linux builds support ERE.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/103-7_Regular_Expressions.md#1037--search-text-files-using-regular-expressions)
