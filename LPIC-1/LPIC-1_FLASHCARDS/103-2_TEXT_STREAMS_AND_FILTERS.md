# 103.2 — Process text streams using filters

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 2 | **Flashcards:** 43

## Contents

- [Text streams, cat and compressed files](#text-streams-cat-and-compressed-files)
- [Line selection, numbering and counting](#line-selection-numbering-and-counting)
- [Sorting and duplicate detection](#sorting-and-duplicate-detection)
- [Fields and character transformations](#fields-and-character-transformations)
- [Stream editing with sed](#stream-editing-with-sed)
- [Splitting files and inspecting bytes](#splitting-files-and-inspecting-bytes)
- [Checksums and integrity](#checksums-and-integrity)
- [Pipes and redirection essentials](#pipes-and-redirection-essentials)

---

## Text streams, cat and compressed files

### 103.2.01 — What does a text filter normally do to its input file?

<details>
<summary>Show hint</summary>

Input versus output.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Reads input, transforms it and writes to standard output. The source normally stays unchanged.

**Explanation:** Many filters accept filenames or standard input. Some options write files, e.g. `sed -i`, `sort -o` and `split`.

**Exam Tip:** Never use `sort file > file`: the shell truncates the file before sort reads it.

</details>

### 103.2.02 — How do you concatenate two files into a third file?

<details>
<summary>Show hint</summary>

Concatenate, then redirect.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `cat header.txt list.txt > all.txt`

**Explanation:** The files appear in argument order. Use `>>` to append instead of replacing the destination.

</details>

### 103.2.03 — How do you end interactive input to cat?

<details>
<summary>Show hint</summary>

End of file, not interrupt.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Ctrl+D on an empty input line.

**Explanation:** Ctrl+C interrupts the running process.

</details>

### 103.2.04 — How do cat -n, cat -b and cat -s differ?

<details>
<summary>Show hint</summary>

Numbering and blank lines.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `-n` numbers all lines; `-b` numbers nonempty lines; `-s` squeezes repeated empty lines.

**Explanation:** `-b` overrides `-n` if both are supplied.

**Example:**

```bash
cat -n file.txt
```

</details>

### 103.2.05 — Which commands display gzip, bzip2 and xz files without creating decompressed files?

<details>
<summary>Show hint</summary>

Match the compression format.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `.gz` → `zcat`; `.bz2` → `bzcat`; `.xz` → `xzcat`.

**Explanation:** The decompressed stream goes to stdout; the compressed source remains intact.

**Example:**

```bash
zcat syslog.1.gz | less
```

</details>

### 103.2.06 — Why use less rather than cat for large logs?

<details>
<summary>Show hint</summary>

A pager.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `less` displays text page by page and supports navigation and search.

**Explanation:** `/pattern` searches forward, `?pattern` backward; `n` repeats, `N` reverses direction; `q` quits.

**Exam Tip:** Use `g` for the beginning and `G` for the end.

</details>

---

## Line selection, numbering and counting

### 103.2.07 — What do head and tail display by default?

<details>
<summary>Show hint</summary>

Same default count.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `head` displays the first 10 lines; `tail` displays the last 10.

**Explanation:** Use `-n N` to change the line count, or `-c N` for bytes.

**Example:**

```bash
head -n 5 file.txt
tail -n 20 /var/log/syslog
```

</details>

### 103.2.08 — How do you continuously watch a growing log file?

<details>
<summary>Show hint</summary>

Follow mode.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `tail -f service.log`

**Explanation:** Prints the last 10 lines and follows appended data. Ctrl+C stops it.

**Exam Tip:** `tail -F` follows by name and retries, useful for log rotation.

</details>

### 103.2.09 — How do you skip the first line of a CSV file?

<details>
<summary>Show hint</summary>

Start from line 2.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `tail -n +2 data.csv`

**Explanation:** A leading `+` means start at the specified line, rather than count backward.

**Exam Tip:** `head -n -1` (GNU) prints everything except the last line.

</details>

### 103.2.10 — How do you number only nonempty lines, or all lines?

<details>
<summary>Show hint</summary>

Number lines.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `nl file.txt` numbers nonempty body lines; `nl -ba file.txt` numbers all body lines.

**Explanation:** `cat -n` also numbers all lines; `cat -b` numbers nonempty lines.

</details>

### 103.2.11 — What do wc and its options count?

<details>
<summary>Show hint</summary>

Three default columns.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Default: newline count, word count, byte count. `-l` = newlines, `-w` = words, `-c` = bytes, `-m` = characters.

**Explanation:** `wc -L` reports maximum display width. A final unterminated line is not counted by `-l`.

**Exam Tip:** Bytes and characters may differ in UTF-8.

</details>

### 103.2.12 — How do you print only the newline count of access.log, without its filename?

<details>
<summary>Show hint</summary>

Read via stdin.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `wc -l < access.log`

**Explanation:** `wc -l access.log` also prints the filename. A pipe or input redirection omits it.

</details>

---

## Sorting and duplicate detection

### 103.2.13 — Why does ordinary sort place 10 before 2?

<details>
<summary>Show hint</summary>

Text versus numeric order.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Default sorting uses locale-based text collation. `sort -n` sorts by numeric value.

**Explanation:** For 10, 2, 1: numeric sorting produces 1, 2, 10.

**Example:**

```bash
printf "10\n2\n1\n" | sort -n
```

</details>

### 103.2.14 — What are the key sort options?

<details>
<summary>Show hint</summary>

Order, uniqueness and fields.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `-r` reverse; `-n` numeric; `-u` unique; `-f` ignore case; `-t` delimiter; `-k` sort key.

**Explanation:** `-k2,2` restricts the key to field 2; `-k2` extends it to the end of the line.

**Example:**

```bash
sort -t ";" -k3,3n -r data.csv
```

</details>

### 103.2.15 — Why does uniq often need sorted input?

<details>
<summary>Show hint</summary>

Adjacent lines.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `uniq` combines only adjacent identical lines. `sort file | uniq` groups duplicates first.

**Explanation:** `sort -u file` is the usual shortcut for removing duplicates from plain lines.

**Exam Tip:** With custom sort keys, `sort -u` can behave differently from `sort | uniq`.

</details>

### 103.2.16 — What do uniq -c, -d and -u display?

<details>
<summary>Show hint</summary>

Count, repeated, non-repeated.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `-c` prefixes group counts; `-d` prints one copy of each repeated group; `-u` prints only non-repeated lines.

**Explanation:** Sort first if duplicates may occur in different positions.

**Example:**

```bash
sort names.txt | uniq -c
```

</details>

### 103.2.17 — How do you count occurrences of field 3 in a semicolon-separated file with a header?

<details>
<summary>Show hint</summary>

Extract, group, count.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `tail -n +2 data.csv | cut -d ";" -f3 | sort | uniq -c`

**Explanation:** Add `| sort -nr` to display the most frequent values first.

**Exam Tip:** Simple delimiter tools do not parse quoted CSV fields correctly.

</details>

---

## Fields and character transformations

### 103.2.18 — What is the default field delimiter of cut?

<details>
<summary>Show hint</summary>

Not a space or comma.

</details>

<details>
<summary>Show answer</summary>

**Answer:** A TAB character.

**Explanation:** Lines without the delimiter are printed unchanged unless `-s` is used.

**Example:**

```bash
cut -s -f1 data.tsv
```

</details>

### 103.2.19 — How do you extract fields 1 and 3 from semicolon-delimited text?

<details>
<summary>Show hint</summary>

Delimiter and fields.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `cut -d ";" -f1,3 data.csv`

**Explanation:** Use `-f2-4` for a range or `-f2-` for field 2 onward.

**Exam Tip:** Quote the semicolon to protect it from shell interpretation.

</details>

### 103.2.20 — What is the difference between cut -b, -c and -f?

<details>
<summary>Show hint</summary>

Bytes, characters, fields.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `-b` selects byte positions; `-c` selects character positions; `-f` selects delimiter-separated fields.

**Explanation:** `cut -c1-4 dates.txt` selects the first four positions. GNU cut versions may treat `-c` like `-b` for multibyte text.

</details>

### 103.2.21 — What does paste do, and how do you change its delimiter?

<details>
<summary>Show hint</summary>

Combine corresponding lines.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `paste names.txt teams.txt` joins lines side by side using TABs. Use `-d` to change the separator.

**Explanation:** `paste -s` combines lines of each input file serially.

**Example:**

```bash
paste -d ";" names.txt teams.txt
```

</details>

### 103.2.22 — Why does tr a b file.txt fail?

<details>
<summary>Show hint</summary>

Input source.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `tr` reads stdin only; it does not accept a filename operand.

**Explanation:** Provide input using a pipe or `<`.

**Example:**

```bash
tr a b < file.txt
```

</details>

### 103.2.23 — How do you replace every semicolon with a newline using tr?

<details>
<summary>Show hint</summary>

Translate individual characters.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `tr ';' '\n' < list.txt`

**Explanation:** `tr` maps characters, not whole words or regular expressions.

</details>

### 103.2.24 — How do you convert lowercase letters to uppercase with tr?

<details>
<summary>Show hint</summary>

POSIX character classes.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `tr '[:lower:]' '[:upper:]' < file.txt`

**Explanation:** Classes are preferable to literal ASCII ranges when the locale matters; GNU tr has multibyte limitations.

</details>

### 103.2.25 — What do tr -d and tr -s do?

<details>
<summary>Show hint</summary>

Delete and squeeze.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `-d` deletes selected characters; `-s` squeezes repeated selected characters.

**Explanation:** `tr -d '\r'` removes carriage returns; `tr -s ' '` reduces consecutive spaces to one.

**Exam Tip:** Neither option accepts a filename argument.

</details>

---

## Stream editing with sed

### 103.2.26 — What is the difference between sed s/old/new/ and s/old/new/g?

<details>
<summary>Show hint</summary>

First match versus all matches.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Without `g`: replace the first match per line. With `g`: replace every match per line.

**Explanation:** Both process all input lines by default.

**Example:**

```bash
printf "red red red\n" | sed "s/red/blue/g"
```

</details>

### 103.2.27 — How do you print only lines matching ERROR using sed?

<details>
<summary>Show hint</summary>

Suppress default printing.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sed -n '/ERROR/p' service.log`

**Explanation:** `-n` disables automatic output; `p` prints selected lines. Without `-n`, matching lines appear twice.

</details>

### 103.2.28 — How do you omit all DEBUG lines from output without modifying the input?

<details>
<summary>Show hint</summary>

Delete selected lines.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sed '/DEBUG/d' service.log`

**Explanation:** `sed '1d' file` omits the first line; `sed '$d' file` omits the last.

**Exam Tip:** Use single quotes for sed scripts.

</details>

### 103.2.29 — How do you print only lines 2 through 4 with sed?

<details>
<summary>Show hint</summary>

A range address.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sed -n '2,4p' file.txt`

**Explanation:** Addresses can be line numbers, ranges or regex patterns; `$` selects the last line.

</details>

### 103.2.30 — How do you replace every occurrence of old with new directly in a file?

<details>
<summary>Show hint</summary>

In-place plus global.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sed -i 's/old/new/g' config.txt`

**Explanation:** Without `-i` the result goes to stdout. Without `g` only the first match per line changes.

**Exam Tip:** Preview without `-i` before changing important files.

</details>

### 103.2.31 — What backup does sed -i.bak create?

<details>
<summary>Show hint</summary>

Suffix appended to input filename.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sed -i.bak 's/80/8080/' service.conf` saves the original as `service.conf.bak`.

**Explanation:** `-i` alone does not make a backup.

</details>

### 103.2.32 — How do you use extended regular expressions and multiple sed commands?

<details>
<summary>Show hint</summary>

Two options.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `-E` enables extended regex; `-e` supplies a script (repeatable).

**Explanation:** Detailed regex syntax belongs to 103.7.

**Example:**

```bash
sed -E -e 's/[0-9]+/NUM/g' -e '/^$/d' file.txt
```

</details>

---

## Splitting files and inspecting bytes

### 103.2.33 — How do you split a log into chunks of 500 lines with prefix part_?

<details>
<summary>Show hint</summary>

Lines and prefix.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `split -l 500 large.log part_`

**Explanation:** Default chunk size is 1000 lines; default prefix is `x`; initial suffixes are `aa`, `ab`, etc.

</details>

### 103.2.34 — What do split -d, -a and -b control?

<details>
<summary>Show hint</summary>

Suffix type, length, chunk size.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `-d` numeric suffixes; `-a N` suffix length; `-b SIZE` bytes per chunk.

**Explanation:** `split -l 4 -d data.csv nr_` produces `nr_00`, `nr_01`, etc.

**Example:**

```bash
split -b 10M -d -a 3 archive.tar part_
```

</details>

### 103.2.35 — How do you reassemble files produced by split?

<details>
<summary>Show hint</summary>

Concatenate in original order.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `cat part_* > restored.tar`

**Explanation:** Use a separate output path and ensure the glob matches only the chunks in their correct order.

</details>

### 103.2.36 — What do od, od -c and od -x display?

<details>
<summary>Show hint</summary>

Octal dump.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `od` defaults to octal 2-byte values; `od -c` displays characters and escapes; `od -x` displays hexadecimal 2-byte values.

**Explanation:** `od -c` reveals CRLF (`\r` and `\n`), tabs and other control characters.

**Exam Tip:** Offsets are octal by default, regardless of the data format.

</details>

### 103.2.37 — An od output offset is 0000020. What is its decimal byte offset?

<details>
<summary>Show hint</summary>

Octal, base 8.

</details>

<details>
<summary>Show answer</summary>

**Answer:** 16 bytes.

**Explanation:** `od -Ad -c file.txt` uses decimal addresses; `-Ax` uses hexadecimal; `-An` suppresses addresses.

</details>

### 103.2.38 — How do you display individual bytes as two-digit hex values with od?

<details>
<summary>Show hint</summary>

Type specification.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `od -An -tx1 file.bin`

**Explanation:** `x1` displays one byte per value, avoiding the byte-order ambiguity of 2-byte words.

</details>

---

## Checksums and integrity

### 103.2.39 — How long are MD5, SHA-256 and SHA-512 digests in hexadecimal?

<details>
<summary>Show hint</summary>

Two hex digits per byte.

</details>

<details>
<summary>Show answer</summary>

**Answer:** MD5: 32 hex digits (128 bits); SHA-256: 64 (256 bits); SHA-512: 128 (512 bits).

**Explanation:** Commands: `md5sum`, `sha256sum`, `sha512sum`.

**Exam Tip:** MD5 is collision-broken; prefer SHA-256 or SHA-512 for security-sensitive checks.

</details>

### 103.2.40 — How do you save the SHA-256 checksum of an ISO image?

<details>
<summary>Show hint</summary>

Generate and redirect.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sha256sum image.iso > image.sha256`

**Explanation:** The output contains the digest and filename.

</details>

### 103.2.41 — How do you verify files against a checksum manifest?

<details>
<summary>Show hint</summary>

Check mode.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sha256sum -c SHA256SUMS`

**Explanation:** The same `-c` option works with `md5sum` and `sha512sum` for their own manifests. Results include `OK` or `FAILED`.

**Exam Tip:** A matching digest does not authenticate an untrusted manifest; obtain it from a trusted source.

</details>

---

## Pipes and redirection essentials

### 103.2.42 — What do |, >, >> and < do?

<details>
<summary>Show hint</summary>

Connect streams or files.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `|` passes stdout to another command; `>` writes/truncates a file; `>>` appends; `<` supplies stdin from a file.

**Explanation:** Example: `sort < input.txt > sorted.txt`. Full redirection is covered in 103.4.

</details>

### 103.2.43 — How do you append a line without overwriting existing content?

<details>
<summary>Show hint</summary>

Double output redirection.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `echo three >> numbers.txt`

**Explanation:** `>` would truncate the destination instead.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/103-2_Text_Streams_and_Filters.md#1032--process-text-streams-using-filters)
