# 103.3 — Perform basic file management

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 4 | **Flashcards:** 52

## Contents

- [File inspection and paths](#file-inspection-and-paths)
- [Creating copying moving and removing files](#creating-copying-moving-and-removing-files)
- [Shell globbing](#shell-globbing)
- [Finding files and acting on results](#finding-files-and-acting-on-results)
- [Tar and file compression](#tar-and-file-compression)
- [Cpio archives and copying](#cpio-archives-and-copying)
- [Block copying with dd](#block-copying-with-dd)

---

## File inspection and paths

### 103.3.01 — How does `ls -ld project` differ from `ls -l project`?

<details>
<summary>Show answer</summary>

**Answer:** `ls -ld project` lists the directory entry itself; `ls -l project` lists its contents.

**Explanation:** Use `-d` to inspect the directory’s own permissions, owner and timestamps.

</details>

### 103.3.02 — How do you list all entries, including hidden files, with human-readable sizes?

<details>
<summary>Show answer</summary>

**Answer:** `ls -lah`

**Explanation:** `-l`: long format; `-a`: includes dotfiles, `.` and `..`; `-h`: human-readable sizes. `-A` excludes `.` and `..`.

</details>

### 103.3.03 — How do you identify the actual type of `image.jpg`, regardless of its extension?

<details>
<summary>Show answer</summary>

**Answer:** `file image.jpg`

**Explanation:** `file` uses filesystem information, magic signatures and content tests. A `.jpg` may actually contain ASCII text.

</details>

### 103.3.04 — What does the first character in `ls -l` indicate?

<details>
<summary>Show answer</summary>

**Answer:** The file type: `-` regular file, `d` directory, `l` symbolic link, `c` character device, `b` block device, `p` FIFO, `s` socket.

**Explanation:** Device nodes display major and minor device numbers instead of ordinary file sizes. `/dev/null` is a character device.

</details>

### 103.3.05 — From `/home/alex/project/text`, how do you reach `/home/alex` using a relative path?

<details>
<summary>Show answer</summary>

**Answer:** `cd ../..`

**Explanation:** `.` = current directory; `..` = parent; `~` expands to the home directory. An absolute path starts with `/`.

</details>

### 103.3.06 — Which `ls` options sort or recursively list entries?

<details>
<summary>Show answer</summary>

**Answer:** `ls -R`: recursive; `ls -lt`: newest modification first; `ls -lS`: largest first; `ls -lr`: reverse sorting.

**Explanation:** `-R` is recursive; lowercase `-r` reverses the order.

</details>


---

## Creating copying moving and removing files

### 103.3.07 — What does `touch` do to existing and missing files?

<details>
<summary>Show answer</summary>

**Answer:** Updates access and modification timestamps of an existing file without changing its contents; creates an empty file if absent.

**Explanation:** `touch -a file`: access time only; `touch -m file`: modification time only. Updating timestamps also changes ctime.

</details>

### 103.3.08 — How do you set or copy timestamps without accidentally creating a file?

<details>
<summary>Show answer</summary>

**Answer:** `touch -t 202612081200 file` sets a specific timestamp; `touch -r reference file` copies timestamps; `touch -c file` does not create missing files.

**Explanation:** Combine `-c` with other options as needed. `-t` accepts `[[CC]YY]MMDDhhmm[.ss]`.

</details>

### 103.3.09 — How do you create `project/src/module` when none of the directories exist?

<details>
<summary>Show answer</summary>

**Answer:** `mkdir -p project/src/module`

**Explanation:** `-p` creates missing parents and accepts an already existing directory.

</details>

### 103.3.10 — Why does a second `cp -r project backup` create `backup/project`?

<details>
<summary>Show answer</summary>

**Answer:** If `backup` does not exist, it becomes the copy. If it already exists as a directory, the source is copied inside it.

**Explanation:** `cp -a project/. backup/` copies the contents, including hidden entries, into an existing backup directory. `project/*` normally excludes dotfiles.

</details>

### 103.3.11 — How do you recursively copy `project` to a new directory `project.bak`?

<details>
<summary>Show answer</summary>

**Answer:** `cp -r project project.bak` or `cp -R project project.bak`.

**Explanation:** Without recursion, `cp` normally refuses directories.

</details>

### 103.3.12 — How do `cp -p` and `cp -a` differ?

<details>
<summary>Show answer</summary>

**Answer:** `-p` preserves mode, ownership and timestamps. `-a` is archive mode: recursive copying, preserving links and as many attributes as possible.

**Explanation:** GNU `cp -a` is equivalent to `-dR --preserve=all`. Ownership preservation may require privileges.

</details>

### 103.3.13 — How do you prevent silent overwrites with `mv`?

<details>
<summary>Show answer</summary>

**Answer:** `mv -i source destination` prompts before overwriting.

**Explanation:** `cp -i` also prompts; `-f` overrides prompting. GNU `cp -n` and `mv -n` skip existing destination files.

**Exam Tip:** Review overwrite options before running bulk operations.

</details>

### 103.3.14 — How do you rename a directory, and does `mv` require recursion?

<details>
<summary>Show answer</summary>

**Answer:** `mv old new` — no `-r` required.

**Explanation:** If `new` is an existing directory, `old` is normally moved inside it. GNU `mv -T old new` treats `new` as the exact destination.

</details>

### 103.3.15 — How do you move two files into an existing directory in one command?

<details>
<summary>Show answer</summary>

**Answer:** `mv report1.txt report2.txt archive/`

**Explanation:** For ordinary `cp` or `mv` syntax with multiple sources, the destination must be a directory.

</details>

### 103.3.16 — What is the difference between `rm -i` and `rm -f`?

<details>
<summary>Show answer</summary>

**Answer:** `-i` asks before every removal; `-f` never prompts and ignores missing operands/files.

**Explanation:** `-f` does not suppress all errors, such as permission failures.

</details>

### 103.3.17 — How do you remove only empty directories, optionally including empty parents?

<details>
<summary>Show answer</summary>

**Answer:** `rmdir old`; `rmdir -p a/b/c` removes `c` and then empty parents.

**Explanation:** Hidden files count as contents. If a parent is not empty, removal of that parent fails.

</details>

### 103.3.18 — How do you remove `old` recursively without confirmation?

<details>
<summary>Show answer</summary>

**Answer:** `rm -rf old`

**Explanation:** `-r` recursively removes contents; `-f` disables prompts and ignores missing files.

**Exam Tip:** Deletion bypasses the trash. Verify the target path first; `-f` does not override permissions.

</details>


---

## Shell globbing

### 103.3.19 — Who expands `*.log` in `ls *.log`?

<details>
<summary>Show answer</summary>

**Answer:** The shell expands matching filenames before `ls` runs.

**Explanation:** This is pathname expansion (globbing), not regular expression matching. In default Bash, an unmatched pattern remains literal.

</details>

### 103.3.20 — Which names match `a?.log`: `a1.log`, `a2.log`, `a10.log`, `b1.log`?

<details>
<summary>Show answer</summary>

**Answer:** `a1.log` and `a2.log`.

**Explanation:** `?` matches exactly one character; `*` matches zero or more characters. `a*.log` matches all three names starting with `a`.

</details>

### 103.3.21 — What do `[!a]*.log` and `*[0-9].txt` match?

<details>
<summary>Show answer</summary>

**Answer:** The first matches non-hidden `.log` names not beginning with `a`; the second matches non-hidden `.txt` names ending in a digit before the extension.

**Explanation:** Bash also supports `[^a]` for negation. Bracket expressions match one character; ranges can depend on locale.

</details>

### 103.3.22 — Why does `rm *` normally leave `.bashrc` untouched?

<details>
<summary>Show answer</summary>

**Answer:** By default, Bash wildcards do not match a leading dot.

**Explanation:** Use an explicit dot pattern or enable `dotglob` for matching hidden names. Do not blindly delete with `.*`. `cp -a source/. destination/` includes hidden entries.

</details>

### 103.3.23 — How do you list `/etc` entries beginning with a, b or c and ending in `.conf`?

<details>
<summary>Show answer</summary>

**Answer:** `ls /etc/[abc]*.conf`

**Explanation:** Use `ls -d /etc/[abc]*.conf` if you want directory entries themselves rather than their contents.

</details>

### 103.3.24 — How do POSIX character classes and extended Bash globbing work?

<details>
<summary>Show answer</summary>

**Answer:** `[[:digit:]]` matches one digit; `[[:alpha:]]` matches one letter. Enable extended globbing with `shopt -s extglob`.

**Explanation:** Examples: `ls report[[:digit:]].txt`; `@(foo|bar)` matches one alternative; `!(foo|bar)` matches other names. Enable extglob before parsing commands that use it.

**Exam Tip:** Globs match filenames; regex uses different repetition rules.

</details>


---

## Finding files and acting on results

### 103.3.25 — Why must you quote the wildcard in `find . -name "*.log"`?

<details>
<summary>Show answer</summary>

**Answer:** To prevent the shell from expanding it before `find` receives it.

**Explanation:** Without quotes, `find` may receive literal filenames instead of the intended pattern.

</details>

### 103.3.26 — How do you find regular `.log` files under `/var/log`?

<details>
<summary>Show answer</summary>

**Answer:** `find /var/log -type f -name "*.log"`

**Explanation:** `-type f`: regular file; `-type d`: directory; `-type l`: symbolic link. `-iname` ignores case. Adjacent tests imply AND.

</details>

### 103.3.27 — Why does `find . -type f -size -1M` match only empty files?

<details>
<summary>Show answer</summary>

**Answer:** GNU find rounds file sizes up to the specified unit. Every nonempty file below 1 MiB rounds to 1 M.

**Explanation:** For an exact less-than-1-MiB test use `find . -type f -size -1048576c`. `-1024k` also rounds up and misses some files near the boundary.

**Exam Tip:** `c`: bytes; `k`: KiB; `M`: MiB; `G`: GiB; default: 512-byte blocks.

</details>

### 103.3.28 — How do you find regular files larger than 100 MiB under `/home`?

<details>
<summary>Show answer</summary>

**Answer:** `find /home -type f -size +100M`

**Explanation:** `+N` greater than N, `-N` less than N, `N` exactly N after rounding. Without a suffix, `+100` means over 50 KiB.

</details>

### 103.3.29 — What do `-mtime +30`, `-mtime -7` and `-mtime 0` mean?

<details>
<summary>Show answer</summary>

**Answer:** `+30`: at least 31 complete 24-hour periods old; `-7`: less than seven days old; `0`: less than 24 hours old.

**Explanation:** GNU find truncates elapsed time to complete units before comparison.

</details>

### 103.3.30 — What are atime, mtime and ctime?

<details>
<summary>Show answer</summary>

**Answer:** atime: last access; mtime: last content modification; ctime: last inode status change.

**Explanation:** Permissions, ownership and content changes can update ctime. Access time updates depend on mount options.

**Exam Tip:** ctime is not creation time.

</details>

### 103.3.31 — How do you find regular files under `/var/log` modified in the last 60 minutes?

<details>
<summary>Show answer</summary>

**Answer:** `find /var/log -type f -mmin -60`

**Explanation:** `-mmin`, `-amin`, `-cmin` use minutes; `-mtime`, `-atime`, `-ctime` use 24-hour units.

</details>

### 103.3.32 — How do you delete regular `.tmp` files under `/tmp` older than seven complete days using find?

<details>
<summary>Show answer</summary>

**Answer:** `find /tmp -type f -name "*.tmp" -mtime +7 -delete`

**Explanation:** `+7` matches at least eight complete days. Put `-delete` after the tests.

**Exam Tip:** Preview the same expression with `-print` instead of `-delete`.

</details>

### 103.3.33 — How do `-exec command {} \;` and `-exec command {} +` differ?

<details>
<summary>Show answer</summary>

**Answer:** `\;` executes once per match; `+` batches paths into one or more invocations.

**Explanation:** `{}` is the matched pathname. Escape the semicolon from the shell. `-ok command {} \;` asks before each invocation.

</details>

### 103.3.34 — How do you compress each regular `.log` file under `/srv/app` using one gzip invocation per match?

<details>
<summary>Show answer</summary>

**Answer:** `find /srv/app -type f -name "*.log" -exec gzip {} \;`

**Explanation:** `gzip` normally replaces each file with its compressed version. `{} +` batches arguments instead.

</details>

### 103.3.35 — Why does `find data -name "*.txt" -o -name "*.log" -print` omit text files?

<details>
<summary>Show answer</summary>

**Answer:** AND binds more tightly than OR, so `-print` applies only to the right-hand branch.

**Explanation:** Correct: `find data \( -name "*.txt" -o -name "*.log" \) -print`. Without an explicit action, the implicit print applies to the whole expression.

</details>

### 103.3.36 — How do you limit find to a depth and search for empty files?

<details>
<summary>Show answer</summary>

**Answer:** `find . -maxdepth 2 -type f -empty`

**Explanation:** `-mindepth 1` excludes the starting point; `-maxdepth 1` limits the search to that point and direct children. `-xdev` avoids descending into other filesystems.

</details>

### 103.3.37 — How do you search for files owned by a user or newer than a reference file?

<details>
<summary>Show answer</summary>

**Answer:** `find . -type f -user alice`; `find . -type f -newer reference.txt`

**Explanation:** `-group staff` matches group ownership. `-newer` compares modification timestamps.

</details>


---

## Tar and file compression

### 103.3.38 — What is the difference between archiving and compression?

<details>
<summary>Show answer</summary>

**Answer:** Archiving combines files and their structure; compression reduces encoded data size where possible.

**Explanation:** `tar` and `cpio` create archives. `gzip`, `bzip2` and `xz` compress streams or individual files. `tar.gz` is a tar archive compressed with gzip. `gzip -r` compresses individual files recursively, not into one archive.

</details>

### 103.3.39 — What are the main tar modes and common options?

<details>
<summary>Show answer</summary>

**Answer:** `-c` create, `-x` extract, `-t` list; `-f ARCHIVE` selects archive, `-v` verbose, `-C DIR` changes directory for tar.

**Explanation:** In a hyphenated option cluster put `f` last before the archive name: `tar -cvf backup.tar project`. Old-style `tar cvf` syntax is also supported.

</details>

### 103.3.40 — How do you create gzip, bzip2 or xz compressed tar archives?

<details>
<summary>Show answer</summary>

**Answer:** `tar -czf project.tar.gz project`; `tar -cjf project.tar.bz2 project`; `tar -cJf project.tar.xz project`.

**Explanation:** `-z`: gzip; `-j`: bzip2; `-J`: xz (uppercase).

</details>

### 103.3.41 — How do you list a gzip-compressed tar archive without extracting it?

<details>
<summary>Show answer</summary>

**Answer:** `tar -tzf backup.tar.gz`

**Explanation:** Add `-v` for detailed metadata. Inspect archive paths before extracting.

</details>

### 103.3.42 — How do you extract `backup.tar.gz` to `/srv/restore`?

<details>
<summary>Show answer</summary>

**Answer:** `tar -xzf backup.tar.gz -C /srv/restore`

**Explanation:** The destination directory must exist. `-C` does not change your shell’s working directory.

</details>

### 103.3.43 — How do you extract `backup.tbz`?

<details>
<summary>Show answer</summary>

**Answer:** `tar -xjf backup.tbz`

**Explanation:** `.tbz`/`.tbz2` = `.tar.bz2`; `.tgz` = `.tar.gz`; `.txz` = `.tar.xz`. GNU tar can normally detect compression automatically when reading a regular archive file.

</details>

### 103.3.44 — Which commands compress and decompress gzip, bzip2 and xz files?

<details>
<summary>Show answer</summary>

**Answer:** `gzip` / `gunzip` (`.gz`); `bzip2` / `bunzip2` (`.bz2`); `xz` / `unxz` (`.xz`).

**Explanation:** Example: `unxz report.txt.xz` or `xz -d report.txt.xz`. Successful compression/decompression normally replaces the input file.

</details>

### 103.3.45 — How do you compress or decompress files while keeping the originals?

<details>
<summary>Show answer</summary>

**Answer:** `gzip -c file > file.gz` or `gzip -k file`; `bzip2 -k file`; `xz -k file`.

**Explanation:** `-c` writes to stdout; `-k` keeps input. `gzip -dc file.gz > file` decompresses to stdout; `zcat`, `bzcat`, `xzcat` also display compressed data.

</details>


---

## Cpio archives and copying

### 103.3.46 — What are the three cpio modes?

<details>
<summary>Show answer</summary>

**Answer:** `-o`: copy-out (create archive from filename list); `-i`: copy-in (extract archive); `-p`: copy-pass (copy files to another directory).

**Explanation:** `-t` lists archive contents; `-d` creates directories; `-v` verbose; `-m` preserves modification times. Input normally arrives via stdin.

</details>

### 103.3.47 — How do you archive `project` using find and cpio?

<details>
<summary>Show answer</summary>

**Answer:** `find project | cpio -o > project.cpio`

**Explanation:** Safer for arbitrary filenames: `find project -print0 | cpio -o -0 -H newc > project.cpio`. List with `cpio -it < project.cpio`. Archive data goes to stdout; diagnostics go to stderr.

</details>

### 103.3.48 — How do you extract `project.cpio` and create missing directories?

<details>
<summary>Show answer</summary>

**Answer:** `cpio -id < project.cpio`

**Explanation:** Use `cpio -idmv < project.cpio` to preserve modification times and show filenames. Extract untrusted archives only in an isolated directory and inspect paths first.

</details>

### 103.3.49 — How do you copy a directory tree with cpio without creating an archive?

<details>
<summary>Show answer</summary>

**Answer:** `find project -print0 | cpio -pdm0 /path/to/backup`

**Explanation:** The destination must exist. `-p` is copy-pass, `-d` creates directories, `-m` preserves mtime, `-0` accepts NUL-separated paths.

</details>


---

## Block copying with dd

### 103.3.50 — What do `if=`, `of=`, `bs=` and `count=` mean in dd?

<details>
<summary>Show answer</summary>

**Answer:** `if=` input file; `of=` output file; `bs=` input/output block size; `count=` number of input blocks.

**Explanation:** Default input/output are stdin/stdout and the default block size is 512 bytes. Example: `dd if=/dev/zero of=test.img bs=1M count=10` creates a 10 MiB file. `status=progress` shows progress.

**Exam Tip:** Verify both endpoints: dd can overwrite files or devices without confirmation.

</details>

### 103.3.51 — How do you back up the 512-byte MBR of `/dev/sda`?

<details>
<summary>Show answer</summary>

**Answer:** `sudo dd if=/dev/sda of=mbr.bak bs=512 count=1`

**Explanation:** This reads the first 512 bytes, including legacy MBR boot code and partition table. It is not a full GPT backup. Check device identity with `lsblk` before using dd.

</details>

### 103.3.52 — What do `skip=`, `seek=` and `conv=notrunc` do in dd?

<details>
<summary>Show answer</summary>

**Answer:** `skip=N` skips N input blocks; `seek=N` skips N output blocks; `conv=notrunc` prevents truncation of the output file.

**Explanation:** Example: `dd if=disk.img of=sector.bin bs=512 skip=1 count=1` copies the second 512-byte block. Input/output blocks can also be set separately with `ibs=` and `obs=`.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/103-3_Basic_File_Management.md#1033--perform-basic-file-management)
