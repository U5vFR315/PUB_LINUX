# 104.6 — Create and change hard and symbolic links

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 2 | **Flashcards:** 34

## Contents

- [Inodes and hard links](#inodes-and-hard-links)
- [Symbolic links and path resolution](#symbolic-links-and-path-resolution)
- [Copying, moving and inspecting links](#copying-moving-and-inspecting-links)
- [Links in system administration](#links-in-system-administration)

---

## Inodes and hard links

### 104.6.01 — What is an inode, and which information is not stored in it?

<details>
<summary>Show answer</summary>

**Answer:** An inode holds file metadata: type, permissions, UID, GID, size, timestamps, link count and data references. It does not store the file name.

**Explanation:** A directory maps names to inode numbers. Several names can refer to the same inode.

</details>

### 104.6.02 — How do you display the inode number of `data.txt` in a long listing?

<details>
<summary>Show answer</summary>

**Answer:** `ls -li data.txt`

**Explanation:** `ls -i data.txt` displays the inode number and name without the long listing.

</details>

### 104.6.03 — What is a hard link?

<details>
<summary>Show answer</summary>

**Answer:** Another directory entry referring to the same inode. All hard-linked names are equally valid; there is no privileged original.

**Explanation:** Hard links share content, ownership, permissions and other inode metadata.

**Exam Tip:** Compare both filesystem/device and inode number; inode numbers alone are not globally unique.

</details>

### 104.6.04 — How do you create a hard link named `archive.txt` to `report.txt`?

<details>
<summary>Show answer</summary>

**Answer:** `ln report.txt archive.txt`

**Explanation:** The existing source comes first; the new link name comes second. Hard links are the default.

</details>

### 104.6.05 — What does the link count in `ls -l` represent?

<details>
<summary>Show answer</summary>

**Answer:** The number of hard links to the inode. It appears in column 2 of `ls -l` and column 3 of `ls -li`.

**Explanation:** Symbolic links to a file do not increase its link count.

</details>

### 104.6.06 — When is the storage of a hard-linked file released?

<details>
<summary>Show answer</summary>

**Answer:** After its last hard link is removed and no process retains an open reference to the file.

**Explanation:** `rm` unlinks a name. An open but deleted log can still consume disk space until the process closes it.

**Exam Tip:** `lsof +L1` can help identify open files with a link count below 1.

</details>

### 104.6.07 — What are the two main restrictions of hard links?

<details>
<summary>Show answer</summary>

**Answer:** They cannot cross filesystem/mount boundaries, and ordinary users cannot create hard links to directories.

**Explanation:** A cross-filesystem attempt typically reports `Invalid cross-device link`. Linux normally prohibits directory hard links, even for root. Security policies can also restrict links to files owned by other users.

</details>

### 104.6.08 — How do you inspect a directory’s link count, and what is the usual count for an empty directory?

<details>
<summary>Show answer</summary>

**Answer:** `ls -ld folder`. On traditional Unix-style filesystems, an empty directory has a link count of 2.

**Explanation:** Its parent entry and `.` account for two links; each immediate subdirectory normally contributes one via `..`. Btrfs and some large-directory implementations use different counts.

</details>

### 104.6.09 — How do you create a hard link to `report.txt` inside an existing directory `archive`, keeping its name?

<details>
<summary>Show answer</summary>

**Answer:** `ln report.txt archive/`

**Explanation:** Equivalent to `ln report.txt archive/report.txt`. Both names must reside on the same filesystem/mount.

</details>


---

## Symbolic links and path resolution

### 104.6.10 — What is a symbolic link?

<details>
<summary>Show answer</summary>

**Answer:** A separate filesystem object with its own inode, storing a target pathname rather than referring directly to the target inode.

**Explanation:** Also called a soft link or symlink. Creating it does not change the target’s hard-link count. The target need not exist yet.

</details>

### 104.6.11 — How do you create a symbolic link named `hosts` to `/etc/hosts`?

<details>
<summary>Show answer</summary>

**Answer:** `ln -s /etc/hosts hosts`

**Explanation:** Syntax: `ln -s TARGET LINK_NAME`. The target can be absolute or relative.

</details>

### 104.6.12 — How do you identify a symbolic link in `ls -l`?

<details>
<summary>Show answer</summary>

**Answer:** The type character is `l`, and the name is followed by `-> target`. Ordinary Linux symlinks normally display `lrwxrwxrwx`.

**Explanation:** A hard link to a regular file looks like any other regular file.

</details>

### 104.6.13 — What happens to a symbolic link when its target pathname no longer exists?

<details>
<summary>Show answer</summary>

**Answer:** It becomes a dangling (broken) symbolic link. Access through it typically fails with `No such file or directory`.

**Explanation:** The link remains and becomes usable again if a valid target is recreated at that pathname.

</details>

### 104.6.14 — Where is a relative symbolic-link target resolved from?

<details>
<summary>Show answer</summary>

**Answer:** The directory containing the symbolic link, not the current working directory of the process that created or opens it.

**Explanation:** `ln -s data.txt sub/link` refers to `sub/data.txt`, not `./data.txt`.

</details>

### 104.6.15 — How do you create `sub/link.txt` pointing relatively to `data.txt` in the current directory?

<details>
<summary>Show answer</summary>

**Answer:** `ln -s ../data.txt sub/link.txt`

**Explanation:** Assume `sub` already exists. The `..` is interpreted from inside `sub`.

</details>

### 104.6.16 — How does moving a symbolic link affect absolute and relative targets?

<details>
<summary>Show answer</summary>

**Answer:** An absolute target is independent of the link’s directory. A relative target stays valid when the relative path between link and target is preserved.

**Explanation:** Moving only the target can break either kind of link; moving only a relative link can also break it.

</details>

### 104.6.17 — How do you remove a symbolic link without removing its target?

<details>
<summary>Show answer</summary>

**Answer:** `rm link.txt` (or `unlink link.txt`).

**Explanation:** For a symlink to a directory, use the link name without a trailing slash. Avoid recursively removing paths through the link.

</details>

### 104.6.18 — How do you replace `current.txt` with a symlink to `data2.txt`?

<details>
<summary>Show answer</summary>

**Answer:** `ln -sf data2.txt current.txt`

**Explanation:** `-f` can replace an existing regular file without prompting. With GNU `ln`, `ln -sfn data2.txt current.txt` avoids following a destination symlink to a directory; `ln -sT` treats the destination as a link name rather than a directory.

**Exam Tip:** Inspect the existing destination first. `-i` prompts before replacement.

</details>

### 104.6.19 — Which permissions control access through a symbolic link?

<details>
<summary>Show answer</summary>

**Answer:** The target’s permissions and search permissions on the directories in the resolved path.

**Explanation:** Ordinary Linux symlink permission bits are ignored. Ownership can still matter for sticky-directory removal and protected-symlink policies.

</details>

### 104.6.20 — How do you create a symlink to `/etc/hostname` without specifying its new name?

<details>
<summary>Show answer</summary>

**Answer:** `ln -s /etc/hostname`

**Explanation:** The link is created in the current directory with the basename `hostname`. An existing destination directory can also be supplied.

</details>

### 104.6.21 — How do you create a link named `logs` to the directory `/var/log`?

<details>
<summary>Show answer</summary>

**Answer:** `ln -s /var/log logs`

**Explanation:** Symbolic links can refer to directories and cross filesystem boundaries.

</details>

### 104.6.22 — How does Linux resolve a symbolic link when reading a file?

<details>
<summary>Show answer</summary>

**Answer:** Resolve the link name → read its stored target path → resolve that path → access the target inode.

**Explanation:** Path traversal and target access permissions still apply. A hard link directly names the same inode; no extra target pathname is stored.

</details>


---

## Copying, moving and inspecting links

### 104.6.23 — How do a normal copy, a hard link and a symbolic link differ when the source is modified?

<details>
<summary>Show answer</summary>

**Answer:** A normal copy has a separate inode and independent logical content. A hard link shares the source inode; a symbolic link follows the source pathname.

**Explanation:** In-place modifications are visible through both links. Replacing the source with a new inode changes what the symlink resolves to, but the hard link still refers to the old inode. Reflink copies may initially share physical blocks using copy-on-write.

</details>

### 104.6.24 — Why is a hard link not an independent backup?

<details>
<summary>Show answer</summary>

**Answer:** Both names share the same inode and content. In-place corruption or truncation affects both.

**Explanation:** A separate copy protects against such changes, but a reliable backup also needs independent storage and recovery testing.

</details>

### 104.6.25 — What happens when you move a hard-linked file with `mv`?

<details>
<summary>Show answer</summary>

**Answer:** Within the same filesystem, the inode is preserved. Across filesystems, `mv` normally copies the file and removes its old name.

**Explanation:** If other hard links remain on the original filesystem, they continue to refer to the original inode; the moved file is independent.

</details>

### 104.6.26 — How do hard links and symbolic links compare?

<details>
<summary>Show answer</summary>

**Answer:** Hard links share the target inode; symbolic links store a pathname.

**Explanation:** 

| Property | Hard link | Symbolic link |
|---|---|---|
| Own inode | No separate inode | Yes |
| Target link count | Increases | Unchanged |
| Target name removed | Still accessible | Dangling if path is absent |
| Directory target | Normally prohibited | Supported |
| Cross-filesystem link | No | Yes |

</details>

### 104.6.27 — How do you display a symlink’s stored path and its resolved absolute path?

<details>
<summary>Show answer</summary>

**Answer:** `readlink link.txt` prints the stored target. `readlink -f link.txt` canonicalizes the path and follows symlinks.

**Explanation:** `readlink -e link.txt` requires every component to exist. `-f` can succeed when only the last component is missing.

</details>

### 104.6.28 — How do you find other names referring to the same inode as `report.txt`?

<details>
<summary>Show answer</summary>

**Answer:** `find . -xdev -samefile report.txt`

**Explanation:** Alternatively, use `ls -i report.txt` followed by `find . -xdev -inum NUMBER`, starting within the file’s filesystem. `-samefile` compares device and inode; `-xdev` prevents descent into other filesystems.

</details>

### 104.6.29 — How do you copy a symbolic link itself rather than the target it points to?

<details>
<summary>Show answer</summary>

**Answer:** `cp -P link.txt copy.txt` or `cp -a link.txt copy.txt` (GNU).

**Explanation:** `cp -L` follows source symlinks and copies the referenced content. GNU `cp -a` also preserves hard-link relationships among files copied together.

</details>

### 104.6.30 — How can you inspect a symlink’s metadata separately from its target?

<details>
<summary>Show answer</summary>

**Answer:** `stat link.txt` shows the link; `stat -L link.txt` follows it.

**Explanation:** `stat -c "%d:%i %h %n" file` displays device number, inode number, hard-link count and name.

</details>


---

## Links in system administration

### 104.6.31 — What are three common uses of symbolic links in system administration?

<details>
<summary>Show answer</summary>

**Answer:** Compatibility paths, stable names for versioned libraries, and selecting a system configuration.

**Explanation:** Examples: `/bin` → `usr/bin` on merged-/usr systems; `libz.so.1` → a versioned library; `/etc/localtime` → a zoneinfo file.

</details>

### 104.6.32 — How does Debian’s alternatives system select the default editor?

<details>
<summary>Show answer</summary>

**Answer:** `/usr/bin/editor` → `/etc/alternatives/editor` → the selected editor executable.

**Explanation:** Use `sudo update-alternatives --config editor` rather than manually changing managed links. Red Hat-family systems commonly use `alternatives`.

</details>

### 104.6.33 — What relative target commonly appears for `/bin` on merged-/usr Debian systems?

<details>
<summary>Show answer</summary>

**Answer:** `usr/bin`

**Explanation:** The link is located in `/`, so the relative target resolves to `/usr/bin`. Similar links can exist for `/sbin` and `/lib`.

</details>

### 104.6.34 — Which path commonly links to the selected system timezone file?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/localtime`

**Explanation:** For example, `/etc/localtime` → `/usr/share/zoneinfo/Europe/Berlin`. Some systems use a copied zoneinfo file instead. On systemd systems, use `timedatectl set-timezone` to select a zone.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/104-6_HARD_AND_SYMBOLIC_LINKS.md#1046--create-and-change-hard-and-symbolic-links)
