# 104.5 — Manage file permissions and ownership

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 3 | **Flashcards:** 44

## Contents

- [Permission fundamentals and access checks](#permission-fundamentals-and-access-checks)
- [Changing permissions with chmod](#changing-permissions-with-chmod)
- [Ownership and group access](#ownership-and-group-access)
- [Default permissions and umask](#default-permissions-and-umask)
- [Special permissions and security](#special-permissions-and-security)

---

## Permission fundamentals and access checks

### 104.5.01 — How do you interpret the first ten characters and ownership fields of `ls -l`?

<details>
<summary>Show answer</summary>

**Answer:** `-rw-r----- 1 ben project ...` means a regular file, owner `rw-`, group `r--`, others `---`. Owner: `ben`; group: `project`.

**Explanation:** The first character is the file type; the next nine form three triplets in user, group, others order. Fields 3 and 4 identify owner and group.

</details>

### 104.5.02 — How do you inspect permissions and ownership of the directory `storage` itself?

<details>
<summary>Show answer</summary>

**Answer:** `ls -ld storage`

**Explanation:** `ls -l storage` lists its contents; `-d` displays the directory entry itself.

</details>

### 104.5.03 — What file types can the first character of `ls -l` identify?

<details>
<summary>Show answer</summary>

**Answer:** `-` regular file; `d` directory; `l` symbolic link; `c` character device; `b` block device; `s` socket; `p` named pipe (FIFO).

**Explanation:** Examples: `/dev/null` is a character device; `/dev/sda` is a block device.

</details>

### 104.5.04 — What do `r`, `w` and `x` permit on a regular file?

<details>
<summary>Show answer</summary>

**Answer:** `r` reads contents; `w` modifies contents; `x` permits execution.

**Explanation:** A directly executed shell script normally also needs read access for its interpreter. `bash script.sh` requires read access but not the script’s execute bit.

</details>

### 104.5.05 — What do `r`, `w` and `x` permit on a directory?

<details>
<summary>Show answer</summary>

**Answer:** `r` lists names; `x` searches/traverses the directory; `w` together with `x` allows creating, deleting and renaming entries.

**Explanation:** With `x` but no `r`, a known filename can still be accessed if its own permissions and all parent directories allow it. `r` without `x` can list names but not access their metadata or contents.

</details>

### 104.5.06 — Can a user delete a file with mode `444`?

<details>
<summary>Show answer</summary>

**Answer:** Yes, if the user has write and search permission on the parent directory and no additional restriction applies.

**Explanation:** Deletion removes a directory entry. Sticky bits, immutable attributes and read-only mounts may prevent it; `rm` may also prompt for write-protected files.

**Exam Tip:** Deleting or renaming depends primarily on directory permissions, not the file’s write bit.

</details>

### 104.5.07 — Which permission class applies to an ordinary user accessing a file with mode `074` that they own?

<details>
<summary>Show answer</summary>

**Answer:** The owner class, `---`: access is denied.

**Explanation:** For traditional mode bits, select owner first, otherwise matching group membership (primary or supplementary), otherwise others. Classes are not combined. ACLs can extend the rules.

**Exam Tip:** Being the owner does not grant the group or other permissions.

</details>

### 104.5.08 — Can root bypass ordinary file permission checks?

<details>
<summary>Show answer</summary>

**Answer:** Usually yes, through Linux capabilities such as `CAP_DAC_OVERRIDE` and `CAP_DAC_READ_SEARCH`.

**Explanation:** A regular file must still have at least one execute bit for `CAP_DAC_OVERRIDE` to bypass execute checks. Read-only mounts, immutable flags, security policies and restricted capabilities may limit root.

</details>

### 104.5.09 — What is the difference between `Permission denied` and `Operation not permitted`?

<details>
<summary>Show answer</summary>

**Answer:** `Permission denied` (EACCES) commonly indicates denied access; `Operation not permitted` (EPERM) commonly indicates an unauthorized operation.

**Explanation:** An ordinary user reading `/etc/shadow` may get EACCES; changing the mode of someone else’s file may get EPERM. These messages are not exclusive to mode bits or ownership.

**Exam Tip:** Changing mode requires ownership or appropriate privilege, not write permission on the file.

</details>

### 104.5.10 — Why is membership in the `disk` group security-sensitive?

<details>
<summary>Show answer</summary>

**Answer:** Where raw block devices are owned by `root:disk` with mode `660`, members can read and write those devices directly.

**Explanation:** Raw disk access can bypass filesystem-level permissions and damage data. Device ownership and permissions depend on local configuration.

</details>

### 104.5.11 — Where are a file’s owner, group and mode stored?

<details>
<summary>Show answer</summary>

**Answer:** In its inode (filesystem metadata).

**Explanation:** `chmod`, `chown` and `chgrp` change metadata, not file contents. Hard links share the same inode and therefore the same ownership and mode.

</details>

### 104.5.12 — How do you display both numeric and symbolic permissions, owner and group?

<details>
<summary>Show answer</summary>

**Answer:** `stat -c "%a %A %U %G %n" file`

**Explanation:** `%a` is octal mode, `%A` symbolic mode, `%U` owner, `%G` group and `%n` filename. `ls -ln` displays numeric UID and GID.

</details>


---

## Changing permissions with chmod

### 104.5.13 — How do you add group write permission without changing other permissions?

<details>
<summary>Show answer</summary>

**Answer:** `chmod g+w letter.txt`

**Explanation:** Classes: `u` owner, `g` group, `o` others, `a` all. Operators: `+` add, `-` remove, `=` assign.

</details>

### 104.5.14 — How do you remove all ordinary permissions for others?

<details>
<summary>Show answer</summary>

**Answer:** `chmod o-rwx letter.txt` or `chmod o= letter.txt`.

**Explanation:** `o` means others, not owner.

</details>

### 104.5.15 — How do `chmod a=r` and `chmod a+r` differ?

<details>
<summary>Show answer</summary>

**Answer:** `a=r` sets ordinary permissions to read-only for all classes; `a+r` adds read permission and preserves existing permissions.

**Explanation:** Combine symbolic changes with commas: `chmod u+w,go-r file`. Directory SUID/SGID bits may be preserved by GNU chmod unless explicitly changed.

</details>

### 104.5.16 — What permissions does mode `640` represent?

<details>
<summary>Show answer</summary>

**Answer:** `rw-r-----`: owner read/write, group read, others none.

**Explanation:** Weights: `r=4`, `w=2`, `x=1`. All combinations: `0=---`, `1=--x`, `2=-w-`, `3=-wx`, `4=r--`, `5=r-x`, `6=rw-`, `7=rwx`. For `750`, the group triplet is `r-x`.

</details>

### 104.5.17 — How do you set `rwxr-x---` on `archive` using octal notation?

<details>
<summary>Show answer</summary>

**Answer:** `chmod 750 archive`

**Explanation:** Symbolic equivalent for ordinary permissions: `chmod u=rwx,g=rx,o= archive`. Common modes: `644` regular files, `755` executable files/directories, `600` private files, `700` private directories.

</details>

### 104.5.18 — How do you recursively remove group and other access from `archive`?

<details>
<summary>Show answer</summary>

**Answer:** `chmod -R go-rwx archive`

**Explanation:** `-R` recursively processes the directory tree. Avoid blindly setting all files to `755`: that makes ordinary data files executable.

</details>

### 104.5.19 — How does `chmod +x script.sh` differ from `chmod a+x script.sh`?

<details>
<summary>Show answer</summary>

**Answer:** `+x` adds execute bits only where the current umask permits; `a+x` explicitly adds them for all three classes.

**Explanation:** With umask `022`, both add all execute bits. To grant execution only to the owner, use `chmod u+x script.sh`.

</details>

### 104.5.20 — How do you grant group read and directory traversal recursively without making ordinary non-executable files executable?

<details>
<summary>Show answer</summary>

**Answer:** `chmod -R g+rX project`

**Explanation:** Uppercase `X` adds execute/search permission only to directories or files that already have at least one execute bit.

**Exam Tip:** Lowercase `x` adds execute permission unconditionally.

</details>

### 104.5.21 — How do you copy permission bits from an existing file without copying its contents?

<details>
<summary>Show answer</summary>

**Answer:** `chmod --reference=template.conf target.conf`

**Explanation:** GNU chmod copies the reference mode, not its owner or group. Verify the resulting mode and any special bits.

</details>


---

## Ownership and group access

### 104.5.22 — How do you change only the owner of `report.txt` to `ben`?

<details>
<summary>Show answer</summary>

**Answer:** `sudo chown ben report.txt`

**Explanation:** Changing file owner requires appropriate privilege (normally root). `chown -R` changes ownership recursively; check the target carefully.

</details>

### 104.5.23 — What are the four common `chown` forms?

<details>
<summary>Show answer</summary>

**Answer:** `chown ben file` — owner only; `chown ben:project file` — owner and group; `chown :project file` — group only; `chown ben: file` — owner and that user’s login group.

**Explanation:** Use `sudo` where required. Numeric UID/GID values are also accepted.

</details>

### 104.5.24 — How do you change only the group of `report.txt` to `project` with the dedicated command?

<details>
<summary>Show answer</summary>

**Answer:** `chgrp project report.txt`

**Explanation:** Equivalent: `chown :project report.txt`. Use `chgrp -R project directory` for a tree.

</details>

### 104.5.25 — Which groups may an ordinary file owner assign to their file?

<details>
<summary>Show answer</summary>

**Answer:** Groups of which that user is a member.

**Explanation:** A privileged process can assign other groups. Ownership changes may clear SUID/SGID bits; inspect special permissions afterwards.

</details>

### 104.5.26 — How can Anna allow members of `project` to read `plan.txt` but deny access to others?

<details>
<summary>Show answer</summary>

**Answer:** `chgrp project plan.txt` followed by `chmod 640 plan.txt`.

**Explanation:** Anna must own the file and be in `project` (or use appropriate privilege). Group members also need search permission on all parent directories. Every eligible group member receives the group access, not just Ben.

</details>

### 104.5.27 — How do you inspect the groups of user `ben` and the group record for `project`?

<details>
<summary>Show answer</summary>

**Answer:** `groups ben` or `id ben`; `getent group project` for the group record.

**Explanation:** `groups` without a username reports the current process’s group memberships. A new login or a refreshed session may be needed after group changes.

</details>

### 104.5.28 — Where are local group definitions stored?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/group`

**Explanation:** Format: `name:password:GID:member-list`. Example: `project:x:1000:ben,anna`. `getent group` queries configured NSS sources, not just this file. Primary group members may not appear in the explicit member list.

</details>


---

## Default permissions and umask

### 104.5.29 — How does umask `022` produce file mode `644` and directory mode `755`?

<details>
<summary>Show answer</summary>

**Answer:** Typical requested modes are `666` for files and `777` for directories; umask clears group and other write bits.

**Explanation:** Formula: `requested_mode & ~umask`. Programs may request more restrictive modes; a parent default ACL can change the calculation. Standard `touch` and shell redirection do not request execute bits for newly created files.

</details>

### 104.5.30 — What modes result from umask `027` for typical new files and directories?

<details>
<summary>Show answer</summary>

**Answer:** Files `640`, directories `750`.

**Explanation:** Umask is a bitmask, not decimal or octal subtraction. `022` → `644/755`; `027` → `640/750`; `077` → `600/700`.

</details>

### 104.5.31 — How do you set private default permissions of `600` for files and `700` for directories?

<details>
<summary>Show answer</summary>

**Answer:** `umask 077`

**Explanation:** Symbolic equivalent: `umask u=rwx,g=,o=`. Applies to usual requested modes, not to existing files.

</details>

### 104.5.32 — How do you display the current umask in symbolic form?

<details>
<summary>Show answer</summary>

**Answer:** `umask -S`

**Explanation:** Example: `u=rwx,g=rx,o=rx` corresponds to `0022`. Plain `umask` shows blocked permission bits in octal; `-S` shows the allowed bits.

</details>

### 104.5.33 — How long does a setting such as `umask 027` apply?

<details>
<summary>Show answer</summary>

**Answer:** To the current shell and its descendant processes until changed.

**Explanation:** A child inherits the mask. Independent sessions may have different defaults. To persist a user setting, configure an appropriate shell startup file. Existing permissions are unaffected.

</details>


---

## Special permissions and security

### 104.5.34 — What does SUID do on a root-owned executable such as `/usr/bin/passwd`?

<details>
<summary>Show answer</summary>

**Answer:** When honored, SUID sets the process’s effective UID to the file owner (root in this example).

**Explanation:** This permits controlled privileged operations, such as updating the password database. Linux ignores SUID/SGID on interpreted scripts; `nosuid` and `no_new_privs` can also suppress the privilege transition.

**Exam Tip:** SUID = effective user ID, not a change to the invoking user’s real UID.

</details>

### 104.5.35 — What does SGID do on an executable and on a directory?

<details>
<summary>Show answer</summary>

**Answer:** Executable: effective GID becomes the file’s group when the bit is honored. Directory: new entries inherit the directory’s group.

**Explanation:** New subdirectories normally inherit SGID as well. Group write permission is not automatically inherited: use an appropriate umask or default ACL for collaboration.

</details>

### 104.5.36 — What does the sticky bit do on `/tmp`, and what is its usual mode?

<details>
<summary>Show answer</summary>

**Answer:** Mode `1777` (`drwxrwxrwt`): users may create entries, but deletion or renaming is restricted to the entry owner, directory owner or appropriately privileged process.

**Explanation:** It does not prevent reading or modifying a file if its permissions allow that. Linux does not give the sticky bit its historical executable-file behavior.

</details>

### 104.5.37 — How do you set or remove SGID on directory `team` symbolically?

<details>
<summary>Show answer</summary>

**Answer:** `chmod g+s team` to set; `chmod g-s team` to remove.

**Explanation:** For a team-only shared directory, `chmod 2770 team` sets SGID and ordinary permissions `rwxrwx---`.

</details>

### 104.5.38 — How do you set or remove the sticky bit symbolically?

<details>
<summary>Show answer</summary>

**Answer:** `chmod +t team` to set; `chmod -t team` to remove.

**Explanation:** The sticky bit has octal value `1000`.

</details>

### 104.5.39 — What do the modes `4755`, `2770`, `1777` and `3770` mean?

<details>
<summary>Show answer</summary>

**Answer:** `4755`: SUID + `755`; `2770`: SGID + `770`; `1777`: sticky + `777`; `3770`: SGID and sticky + `770`.

**Explanation:** The leading digit is the sum of SUID=4, SGID=2 and sticky=1. The remaining three digits are ordinary permissions.

</details>

### 104.5.40 — What is the difference between lowercase `s`/`t` and uppercase `S`/`T` in `ls -l`?

<details>
<summary>Show answer</summary>

**Answer:** Lowercase: special bit and corresponding execute bit are set. Uppercase: special bit is set but that execute bit is absent.

**Explanation:** Example: `-rw-r-Sr--` has SGID but no group execute bit (mode `2644`). The letter alone does not determine all execution or privilege behavior. Directory SGID and sticky semantics do not require the corresponding execute bit to be set.

</details>

### 104.5.41 — How do you set SUID and mode `755` on an executable named `tool`?

<details>
<summary>Show answer</summary>

**Answer:** `chmod 4755 tool`

**Explanation:** If mode `755` is already set, `chmod u+s tool` adds SUID. Expected display: `-rwsr-xr-x`. Grant SUID only to trusted binaries with a justified need.

</details>

### 104.5.42 — Which special permission changes execution identity, group inheritance or deletion rules?

<details>
<summary>Show answer</summary>

**Answer:** SUID/SGID on executables affect effective identity; SGID on directories controls group inheritance; sticky on directories restricts deletion and renaming.

**Explanation:** These special bits have distinct purposes; none replaces ordinary read/write/search checks.

</details>

### 104.5.43 — How can you find SUID or SGID regular files for a local permission audit?

<details>
<summary>Show answer</summary>

**Answer:** `find / -xdev -type f -perm /6000 -print 2>/dev/null`

**Explanation:** GNU find: `/6000` matches either special bit, `-6000` requires both. `-xdev` stays on one filesystem. For a complete authorized audit, inspect other filesystems separately and investigate permission errors rather than silently ignoring them.

</details>

### 104.5.44 — How do you explicitly clear SUID and SGID on a directory with GNU chmod?

<details>
<summary>Show answer</summary>

**Answer:** `chmod u-s,g-s directory`

**Explanation:** GNU `chmod 755 directory` can preserve directory SUID/SGID. `chmod 00755 directory` or `chmod =755 directory` explicitly clears the special bits while assigning ordinary mode `755`.

**Exam Tip:** Do not assume a three- or four-digit numeric mode clears directory SUID/SGID.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/104-5_FILE_PERMISSIONS_AND_OWNERSHIP.md#1045--manage-file-permissions-and-ownership)
