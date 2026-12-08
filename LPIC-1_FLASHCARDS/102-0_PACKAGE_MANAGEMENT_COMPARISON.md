# 102 — Package Management Comparison

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objectives:** 102.4 & 102.5 | **Type:** Quick Reference

## Contents

- [Tools and repositories](#tools-and-repositories)
- [High-level package management](#high-level-package-management)
- [Low-level package management](#low-level-package-management)
- [Package inspection and integrity](#package-inspection-and-integrity)
- [Exam traps](#exam-traps)

---

## Tools and repositories

| Item | Debian / Ubuntu | RHEL / Rocky | openSUSE |
|---|---|---|---|
| Package format | `.deb` | `.rpm` | `.rpm` |
| Low-level tool | `dpkg` | `rpm` | `rpm` |
| High-level tool | `apt-get`, `apt-cache`, `apt` | `yum`, `dnf` | `zypper` |
| Repository files | `/etc/apt/sources.list`, `/etc/apt/sources.list.d/` | `/etc/yum.repos.d/*.repo` | `/etc/zypp/repos.d/*.repo` |
| Add repository | Add `.list` or `.sources` file | `yum-config-manager --add-repo URL` | `zypper addrepo URL NAME` |
| List repositories | Inspect source files; `apt-cache policy` | `yum repolist` | `zypper repos` (`lr`) |
| Refresh metadata | `apt-get update` | Automatic when expired; `dnf makecache` | `zypper refresh` (`ref`) |

**Note:** Modern APT supports both `.list` and deb822 `.sources` files. YUM configuration-manager syntax depends on the YUM/DNF version and installed plugins. Zypper automatically refreshes repositories when auto-refresh is enabled and metadata needs refreshing.

---

## High-level package management

| Task | APT | YUM / DNF | Zypper |
|---|---|---|---|
| Search packages | `apt-cache search NAME` | `yum search NAME` | `zypper search NAME` |
| Show package information | `apt-cache show PKG` | `yum info PKG` | `zypper info PKG` |
| Install | `apt-get install PKG` | `yum install PKG` | `zypper install PKG` |
| Install local file with dependencies | `apt-get install ./x.deb` | `dnf install ./x.rpm` | `zypper install ./x.rpm` |
| Upgrade packages | `apt-get upgrade` | `yum update` | `zypper update` |
| Upgrade with dependency changes | `apt-get dist-upgrade` | `dnf upgrade` | `zypper dist-upgrade` (see note) |
| List available upgrades | `apt list --upgradable` | `yum check-update` | `zypper list-updates` |
| Reinstall | `apt-get install --reinstall PKG` | `yum reinstall PKG` | `zypper install -f PKG` |
| Remove | `apt-get remove PKG` | `yum remove PKG` | `zypper remove PKG` |
| Remove including package configuration | `apt-get purge PKG` | No direct equivalent | No direct equivalent |
| Repair dependency problems | `apt-get -f install` | Review and resolve with DNF | `zypper verify` |
| Clean package cache | `apt-get clean` | `yum clean packages` | `zypper clean` |
| Find package providing a file | `apt-file search PATH` | `yum provides PATH` | `zypper search --provides PATH` |
| List package files from repositories | `apt-file list PKG` | `dnf repoquery -l PKG` | No direct equivalent with a full remote file list |

- `apt-file` must be installed and its contents indexes refreshed.
- `zypper search --provides` depends on available repository metadata; `zypper search --file-list PATH` is another option.
- `zypper dist-upgrade` (`dup`) synchronizes with repository versions and may downgrade, remove or change packages; it is not an exact equivalent of APT's `dist-upgrade`.
- Zypper shortcuts: `se` = search, `if` = info, `in` = install, `up` = update, `rm` = remove, `lu` = list-updates.
- Classic YUM syntax is retained for the exam; most common commands also work with DNF.

---

## Low-level package management

| Task | Debian (`dpkg`) | RHEL / openSUSE (`rpm`) |
|---|---|---|
| Install local package | `dpkg -i x.deb` | `rpm -ivh x.rpm` |
| Upgrade or install | `dpkg -i x.deb` | `rpm -Uvh x.rpm` |
| Upgrade only installed packages | No direct freshen option | `rpm -Fvh x.rpm` |
| Reinstall same package file | `dpkg -i x.deb` | `rpm --reinstall x.rpm` or `rpm -U --replacepkgs x.rpm` |
| Remove by package name | `dpkg -r PKG` | `rpm -e PKG` |
| Purge configuration | `dpkg -P PKG` | No direct equivalent |
| Reconfigure installed package | `dpkg-reconfigure PKG` | No universal equivalent |
| Finish pending configuration | `dpkg --configure -a` | No direct equivalent |

**Key distinction:** `dpkg` and `rpm` work with local package files and the installed-package database. APT, YUM/DNF and Zypper resolve dependencies using repositories.

---

## Package inspection and integrity

| Task | Debian | RHEL / openSUSE |
|---|---|---|
| Check installation status/version | `dpkg -l PKG` | `rpm -q PKG` |
| List known packages | `dpkg -l` (includes non-installed states) | `rpm -qa` (installed) |
| Installed package details | `dpkg -s PKG` | `rpm -qi PKG` |
| Files of installed package | `dpkg -L PKG` | `rpm -ql PKG` |
| Owner of installed file | `dpkg -S PATH` | `rpm -qf PATH` |
| Dependencies of installed package | `dpkg -s PKG` (Depends field) | `rpm -qR PKG` |
| Local archive information | `dpkg -I x.deb` | `rpm -qpi x.rpm` |
| Local archive contents | `dpkg -c x.deb` | `rpm -qpl x.rpm` |
| Local archive dependencies | `dpkg -I x.deb` (Depends field) | `rpm -qpR x.rpm` |
| Verify installed files | `dpkg -V PKG` | `rpm -V PKG` |
| Verify package archive signature | APT authenticates signed repository metadata; no direct `dpkg -K` equivalent | `rpm -K x.rpm` |
| Import RPM signing key | Not applicable | `rpm --import KEYFILE` |
| Extract without installing | `dpkg-deb -x x.deb ./output` | `rpm2cpio x.rpm` then `cpio -idmv` via pipe (see below) |

RPM extraction (run from an empty destination directory, as an unprivileged user):

```bash
rpm2cpio /path/to/x.rpm | cpio -idmv
```

**Integrity:** Installed-file verification checks against local package metadata, not against an independent trusted baseline. `rpm -K` checks package-file digests and available signatures; trust the signing key only after independent verification.

---

## Exam traps

<details>
<summary>Show the most important distinctions</summary>

- `apt-get update` refreshes metadata; `yum update` upgrades packages.
- `apt-get upgrade` does not install new packages or remove installed ones. `apt-get dist-upgrade` can do both; `apt upgrade` may install new dependencies.
- `dpkg -i` installs an archive; `dpkg -I` inspects it. Case matters.
- `dpkg -L` / `rpm -ql`: package → files. `dpkg -S` / `rpm -qf`: file → installed package.
- `apt-file search` / `yum provides` / `zypper search --provides`: search available packages, even if not installed.
- `rpm -q` queries installed packages; add `-p` to query a local RPM archive.
- `rpm -i` = install; `-U` = upgrade or install; `-F` = freshen installed packages only.
- `rpm -V` checks installed files; `rpm -K` checks a package archive.
- `dpkg -r` retains conffiles; `dpkg -P` purges them. Neither is a general user-data cleanup command.
- `dpkg -i` may leave a package unpacked but unconfigured; `apt-get -f install` attempts to resolve broken dependencies. Review the proposed changes.
- `yum check-update` / DNF 4 `check-update` return exit status `100` when updates are available, not an ordinary failure.
- `yum clean all` clears cached packages and repository metadata, not installed software.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/102_Package_Management_Comparison.md#102--package-management-comparison)
