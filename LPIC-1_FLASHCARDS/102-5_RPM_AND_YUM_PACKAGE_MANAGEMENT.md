# 102.5 — Use RPM and YUM package management

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 3 | **Flashcards:** 52

## Contents

- [RPM fundamentals and package naming](#rpm-fundamentals-and-package-naming)
- [RPM installation upgrades and removal](#rpm-installation-upgrades-and-removal)
- [RPM queries and file ownership](#rpm-queries-and-file-ownership)
- [RPM integrity signatures and extraction](#rpm-integrity-signatures-and-extraction)
- [YUM and DNF repositories](#yum-and-dnf-repositories)
- [YUM and DNF package operations](#yum-and-dnf-package-operations)
- [Zypper package and repository management](#zypper-package-and-repository-management)

---

## RPM fundamentals and package naming

### 102.5.01 — How is `wget-1.21.1-11.el9_8.x86_64.rpm` structured?

<details>
<summary>Show hint</summary>

Name, version, release and architecture.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Name: `wget`; version: `1.21.1`; release: `11.el9_8`; architecture: `x86_64`.

**Explanation:** The release identifies the packaging revision. `noarch` means architecture-independent; `.src.rpm` identifies a source package.

**Example:** `name-version-release.arch.rpm`

**Exam Tip:** RPM version and release are separate fields.

</details>

### 102.5.02 — What is the difference between `rpm` and `yum` or `dnf`?

<details>
<summary>Show hint</summary>

Local package operations versus repository management.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm` manages RPM packages and the installed-package database. YUM/DNF resolve dependencies and retrieve packages.

**Explanation:** RPM checks dependencies but does not automatically fetch missing packages. YUM and DNF use configured repositories.

**Example:** `rpm -i app.rpm` versus `dnf install app`

**Exam Tip:** RPM is the low-level tool; YUM/DNF are high-level package managers.

</details>

### 102.5.03 — What are the main stages of a YUM installation?

<details>
<summary>Show hint</summary>

Repository metadata, dependency resolution, installation.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Read repository configuration → refresh metadata as needed → resolve dependencies → download packages → install and update the RPM database.

**Explanation:** A repository search is optional. Unlike APT, YUM normally refreshes expired metadata automatically.

**Example:** `yum search wget` followed by `sudo yum install wget`

**Exam Tip:** YUM `update` upgrades packages; it does not merely refresh metadata.

</details>

### 102.5.07 — How are YUM and DNF related?

<details>
<summary>Show hint</summary>

One succeeded the other.

</details>

<details>
<summary>Show answer</summary>

**Answer:** DNF is the successor to YUM. On RHEL 8/9, `yum` provides a DNF-based compatibility interface.

**Explanation:** Older RHEL/CentOS 7 systems use classic YUM. Modern DNF versions may differ in options and plugins.

**Example:** `yum install wget` or `dnf install wget`

**Exam Tip:** Know classic YUM syntax for LPIC-1; do not assume every version is identical.

</details>

### 102.5.39 — What is the RPM database and where is it stored?

<details>
<summary>Show hint</summary>

Installed-package metadata, not repository metadata.

</details>

<details>
<summary>Show answer</summary>

**Answer:** It records installed packages, versions, file ownership and verification metadata. Traditionally it is under `/var/lib/rpm/`.

**Explanation:** Modern systems may use another location such as `/usr/lib/sysimage/rpm/`. Query the configured path rather than assuming it.

**Example:** `rpm --eval '%{_dbpath}'`

**Exam Tip:** The RPM database is not the YUM/DNF download cache.

</details>


---

## RPM installation upgrades and removal

### 102.5.14 — How do you install a local RPM with verbose output and hash progress?

<details>
<summary>Show hint</summary>

Install, verbose, hash.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo rpm -ivh package-1.0-1.x86_64.rpm`

**Explanation:** `-i` installs, `-v` increases verbosity and `-h` prints hash marks. Missing dependencies normally prevent installation.

**Example:** `sudo rpm -ivh wget-1.21.1-11.el9_8.x86_64.rpm`

**Exam Tip:** `-h` is hash progress here, not help.

</details>

### 102.5.15 — How do `rpm -i`, `rpm -U` and `rpm -F` differ?

<details>
<summary>Show hint</summary>

What if the package is not installed yet?

</details>

<details>
<summary>Show answer</summary>

**Answer:** `-i` installs; `-U` upgrades or installs; `-F` upgrades only packages already installed.

**Explanation:** Upgrade normally replaces the old version. Freshen is useful for applying a batch of updates only to existing packages.

**Example:** `sudo rpm -Fvh *.rpm`

**Exam Tip:** `-F` = freshen; `-U` can install a missing package.

</details>

### 102.5.16 — How do you resolve missing dependencies when installing a local RPM?

<details>
<summary>Show hint</summary>

Use the repository-aware tool.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo dnf install ./package.rpm`

**Explanation:** An RPM dependency failure does not trigger a download. DNF can find required packages in enabled repositories if available. Classic YUM supports `localinstall`.

**Example:** `sudo yum localinstall ./package.rpm`

**Exam Tip:** RPM checks dependencies; DNF/YUM resolve them.

</details>

### 102.5.17 — How do you remove an installed RPM package by name?

<details>
<summary>Show hint</summary>

Erase.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo rpm -e httpd-tools`

**Explanation:** RPM refuses normal removal if another installed package requires it. Use a high-level manager to review dependent removals.

**Example:** `sudo rpm --erase httpd-tools`

**Exam Tip:** Use the installed package name, not the `.rpm` filename.

</details>

### 102.5.35 — How do you reinstall the same local RPM version?

<details>
<summary>Show hint</summary>

Replace an already installed package.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo rpm --reinstall package-1.0-1.x86_64.rpm`

**Explanation:** A classic equivalent is `rpm -U --replacepkgs`. Configuration-file handling depends on package metadata; do not assume every configuration file is preserved or reset.

**Example:** `sudo rpm -Uvh --replacepkgs package-1.0-1.x86_64.rpm`

**Exam Tip:** Reinstall is different from upgrading to a newer version.

</details>

### 102.5.40 — How can you test an RPM installation without applying it?

<details>
<summary>Show hint</summary>

Simulate the transaction.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo rpm -Uvh --test package.rpm`

**Explanation:** Checks whether the proposed transaction can proceed without performing the installation. It does not retrieve missing dependencies.

**Example:** `sudo rpm -e --test wget`

**Exam Tip:** `--test` is a dry run; `--nodeps` bypasses dependency checks and is unsafe as a routine fix.

</details>


---

## RPM queries and file ownership

### 102.5.18 — How do you check whether `wget` is installed and identify its version?

<details>
<summary>Show hint</summary>

Query one package.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -q wget`

**Explanation:** An installed package returns its identifying name and version; otherwise RPM reports it is not installed.

**Example:** `rpm --query wget`

**Exam Tip:** Query mode is lowercase `-q`.

</details>

### 102.5.19 — How do you display detailed information about installed `bash`?

<details>
<summary>Show hint</summary>

Query information.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -qi bash`

**Explanation:** Displays metadata such as version, release, architecture, description and installation date; signature fields depend on RPM version.

**Example:** `rpm -q --info bash`

**Exam Tip:** `-qi` queries installed metadata; `-qpi` queries a package file.

</details>

### 102.5.20 — How do you list files belonging to installed `bash`?

<details>
<summary>Show hint</summary>

Query list.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -ql bash`

**Explanation:** Reads the package file list from the RPM database. A listed path need not still exist on disk.

**Example:** `rpm -q --list bash`

**Exam Tip:** `-ql`: package → files.

</details>

### 102.5.21 — Which installed package owns `/usr/bin/bash`?

<details>
<summary>Show hint</summary>

Query by file path.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -qf /usr/bin/bash`

**Explanation:** Finds ownership using the installed RPM database. For files from packages not yet installed, use a repository query.

**Example:** `rpm -q --file /usr/bin/bash`

**Exam Tip:** `-qf`: file → installed package.

</details>

### 102.5.22 — How do you list files inside a local RPM without installing it?

<details>
<summary>Show hint</summary>

Add package-file selection to the query.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -qpl package.rpm`

**Explanation:** `-p` selects a package archive rather than the installed database. `-l` lists its files.

**Example:** `rpm -qlp package.rpm`

**Exam Tip:** `-p` = package file; lowercase `-l` = list.

</details>

### 102.5.23 — How do you list the requirements of installed `bash`?

<details>
<summary>Show hint</summary>

Query requires.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -qR bash`

**Explanation:** Requirements can be package names, shared-library capabilities, files or version constraints. For a local file, add `-p`.

**Example:** `rpm -qpR package.rpm`

**Exam Tip:** Uppercase `R` = requires.

</details>

### 102.5.41 — How do you list every installed RPM package?

<details>
<summary>Show hint</summary>

Query all.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -qa`

**Explanation:** Reads all installed package records, including multiple versions when present. No repository connection is required.

**Example:** `rpm -qa | grep -i openssh`

**Exam Tip:** `-qa` is not a list of available repository packages.

</details>

### 102.5.42 — How do you inspect the metadata of an uninstalled local RPM file?

<details>
<summary>Show hint</summary>

Query package-file information.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -qpi package.rpm`

**Explanation:** Reads the archive header without installing the payload. This is the file-based equivalent of `rpm -qi`.

**Example:** `rpm -qp --info package.rpm`

**Exam Tip:** `-qpi` = local RPM information; `-qi` = installed information.

</details>

### 102.5.43 — How do you list configuration files belonging to an installed package?

<details>
<summary>Show hint</summary>

Query configuration files.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -qc wget`

**Explanation:** Use `-c` to select configuration files and `-d` for documentation files. Both combine with query mode.

**Example:** `rpm -qd bash`

**Exam Tip:** `-qc` = config files; `-qd` = documentation files.

</details>

### 102.5.44 — How do you find installed packages that require a capability?

<details>
<summary>Show hint</summary>

Reverse dependency query.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -q --whatrequires CAPABILITY`

**Explanation:** This checks installed-package requirements. It is not necessarily a complete recursive dependency tree.

**Example:** `rpm -q --whatrequires bash`

**Exam Tip:** `-qR` asks what a package needs; `--whatrequires` asks who needs a capability.

</details>

### 102.5.45 — How do you display the capabilities provided by an installed package?

<details>
<summary>Show hint</summary>

Query provides.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -q --provides bash`

**Explanation:** Capabilities can include versioned package names and other identifiers. `--whatprovides` reverses the lookup.

**Example:** `rpm -q --whatprovides /usr/bin/bash`

**Exam Tip:** `--provides` lists capabilities; `--whatprovides` finds their installed providers.

</details>


---

## RPM integrity signatures and extraction

### 102.5.24 — How do you verify installed files belonging to `wget`?

<details>
<summary>Show hint</summary>

Uppercase verify option.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -V wget`

**Explanation:** Compares available file attributes with stored RPM metadata, including size, digest, permissions and ownership. No output generally means no differences were reported.

**Example:** `sudo rpm --verify wget`

**Exam Tip:** `-V` verifies installed files; it does not establish that the database itself is trustworthy.

</details>

### 102.5.25 — What does `S.5....T. c /etc/wgetrc` mean?

<details>
<summary>Show hint</summary>

Size, digest, time and file classification.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Size (`S`), digest (`5`) and modification time (`T`) differ; `c` marks a configuration file.

**Explanation:** Other classic flags: `M` mode, `D` device numbers, `L` symlink target, `U` owner, `G` group, `P` capabilities. `.` means no difference reported for that position; `?` means the check could not be performed.

**Example:** `rpm -V wget`

**Exam Tip:** A modified configuration file may be legitimate; unexpected executable changes warrant investigation.

</details>

### 102.5.26 — How do you verify the digests and signatures of a local RPM archive?

<details>
<summary>Show hint</summary>

Check signature, not installed files.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm -K package.rpm`

**Explanation:** The classic command checks available package digests and signatures. On newer RPM versions use `rpmkeys --checksig`. Verify the signer is trusted and inspect the result for missing or invalid signatures.

**Example:** `rpm -Kv package.rpm`

**Exam Tip:** `-K` checks an archive; `-V` checks installed files. A valid digest alone is not proof of authenticity.

</details>

### 102.5.27 — How do you import a trusted RPM signing key?

<details>
<summary>Show hint</summary>

Import a public key after validating its fingerprint.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo rpm --import /etc/pki/rpm-gpg/RPM-GPG-KEY-Rocky-9`

**Explanation:** Classic RPM exposes imported keys through `rpm -q gpg-pubkey`; newer RPM versions also offer `rpmkeys`. Check the expected fingerprint through a trusted channel before importing.

**Example:** `rpm -q gpg-pubkey`

**Exam Tip:** Importing an unknown key without checking its identity defeats the trust check.

</details>

### 102.5.28 — How do you extract an RPM without installing it?

<details>
<summary>Show hint</summary>

Convert to cpio and extract through a pipe.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `rpm2cpio package.rpm | cpio -idmv`

**Explanation:** `rpm2cpio` produces a cpio payload. `-i` extracts, `-d` makes directories, `-m` preserves modification times and `-v` lists files. No RPM installation is recorded.

**Example:** `rpm2cpio package.rpm | cpio -it`

**Exam Tip:** Use an empty working directory and avoid extracting untrusted archives as root.

</details>

### 102.5.46 — How do you verify all installed RPM packages?

<details>
<summary>Show hint</summary>

Combine verification and all-package selection.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo rpm -Va`

**Explanation:** Checks all installed package records and reports differences. Legitimately changed configuration files can produce output.

**Example:** `sudo rpm -Va > rpm-verify.txt`

**Exam Tip:** `-Va` verifies all; `-qa` queries all.

</details>


---

## YUM and DNF repositories

### 102.5.04 — Where are YUM and DNF repository definitions normally stored?

<details>
<summary>Show hint</summary>

One directory of `.repo` files.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/etc/yum.repos.d/`

**Explanation:** Each `.repo` file can define one or more repositories. DNF normally uses the same location.

**Example:** `ls /etc/yum.repos.d/*.repo`

**Exam Tip:** Repository files end in `.repo`.

</details>

### 102.5.05 — What are the important fields in a YUM `.repo` file?

<details>
<summary>Show hint</summary>

ID, location, activation and trust.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `[repoid]`, `name=`, `baseurl=` (or `mirrorlist=`/`metalink=`), `enabled=`, `gpgcheck=`, `gpgkey=`.

**Explanation:** `enabled=0` disables the repository. `gpgcheck=1` enables package signature verification. Repository metadata verification is a separate setting (`repo_gpgcheck`).

**Example:** `enabled=1` and `gpgcheck=1`

**Exam Tip:** A repository ID is the section header, not its display name.

</details>

### 102.5.06 — Which files contain the global YUM and DNF settings?

<details>
<summary>Show hint</summary>

The main configuration file, not `.repo` files.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Classic YUM: `/etc/yum.conf`; DNF: `/etc/dnf/dnf.conf`.

**Explanation:** They normally contain a `[main]` section. Some DNF-based systems provide `/etc/yum.conf` as a compatibility symlink.

**Example:** `cat /etc/dnf/dnf.conf`

**Exam Tip:** Global settings and repository definitions are separate.

</details>

### 102.5.34 — How do you list, add, enable or disable YUM repositories?

<details>
<summary>Show hint</summary>

List repositories and use the configuration manager.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `yum repolist all`; `yum-config-manager --add-repo URL`; `yum-config-manager --enable ID`; `yum-config-manager --disable ID`.

**Explanation:** For DNF 4, use `dnf config-manager --add-repo URL`, `--set-enabled ID` or `--set-disabled ID`; the plugin may need installation. DNF 5 uses different configuration-manager syntax.

**Example:** `sudo yum-config-manager --disable example`

**Exam Tip:** Editing `enabled=0` in a `.repo` file is the classic manual alternative.

</details>

### 102.5.47 — How do you explicitly refresh YUM/DNF repository metadata?

<details>
<summary>Show hint</summary>

Build the metadata cache.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo yum makecache` or `sudo dnf makecache`

**Explanation:** DNF normally refreshes expired metadata as needed. `dnf --refresh makecache` forces a freshness check.

**Example:** `sudo dnf --refresh makecache`

**Exam Tip:** Unlike `apt-get update`, `yum update` upgrades installed packages.

</details>


---

## YUM and DNF package operations

### 102.5.08 — How do you install `wget` with YUM and resolve dependencies?

<details>
<summary>Show hint</summary>

Use the high-level install command.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo yum install wget`

**Explanation:** DNF provides equivalent classic syntax. Review the proposed transaction; `-y` automatically accepts confirmation prompts.

**Example:** `sudo dnf install wget`

**Exam Tip:** YUM install normally accepts a package name rather than a local filename.

</details>

### 102.5.09 — How do you upgrade all installed packages with YUM?

<details>
<summary>Show hint</summary>

Update without a package name.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo yum update`

**Explanation:** `yum update wget` targets that package. In DNF, `upgrade` is the canonical command and `update` is an alias; classic YUM upgrade can differ in obsoletes handling.

**Example:** `sudo dnf upgrade`

**Exam Tip:** YUM update = package upgrade, not just metadata refresh.

</details>

### 102.5.10 — How do you restore a deleted executable from an installed package using YUM?

<details>
<summary>Show hint</summary>

Reinstall the package.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo yum reinstall wget`

**Explanation:** Reinstalls an available matching package version. Configuration files may be treated differently according to RPM packaging rules.

**Example:** `sudo dnf reinstall wget`

**Exam Tip:** Reinstall restores package-managed content without requiring a manual RPM download.

</details>

### 102.5.11 — How do you search for packages by name or summary using YUM?

<details>
<summary>Show hint</summary>

Search repository metadata.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `yum search wget`

**Explanation:** Use `yum info wget` for detailed package information. Search and info do not install anything.

**Example:** `dnf info wget`

**Exam Tip:** `search` finds candidates; `info` shows metadata.

</details>

### 102.5.12 — How do you identify a package providing `/usr/bin/ab`, even when it is not installed?

<details>
<summary>Show hint</summary>

Query repository file providers.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `yum provides /usr/bin/ab`

**Explanation:** YUM/DNF can search package metadata from enabled repositories and installed packages. `whatprovides` is a classic alias.

**Example:** `dnf provides /usr/bin/ab`

**Exam Tip:** `rpm -qf` only knows installed-package ownership.

</details>

### 102.5.13 — How do you list installed and available packages with YUM?

<details>
<summary>Show hint</summary>

Two list filters.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `yum list installed` and `yum list available`

**Explanation:** The first lists installed packages; the second lists available packages according to repository metadata. Add a name or glob to narrow the results.

**Example:** `dnf list --installed wget`

**Exam Tip:** `rpm -qa` lists installed RPMs without using repositories.

</details>

### 102.5.36 — How do you find a package providing `libapr-1.so.0()(64bit)`?

<details>
<summary>Show hint</summary>

Quote the library capability.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `yum provides 'libapr-1.so.0()(64bit)'`

**Explanation:** The capability identifies a shared-library requirement. Quotes prevent the shell interpreting the parentheses.

**Example:** `dnf provides 'libapr-1.so.0()(64bit)'`

**Exam Tip:** Use `provides` for missing files or library capabilities.

</details>

### 102.5.37 — How do you check for available updates without installing them?

<details>
<summary>Show hint</summary>

Check-update.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `yum check-update` or `dnf check-update`

**Explanation:** Shows available updates without upgrading packages. Classic YUM and DNF return status `100` when updates exist, `0` when none exist and generally `1` on error.

**Example:** `dnf check-update; echo $?`

**Exam Tip:** Exit code 100 indicates available updates, not a command failure.

</details>

### 102.5.38 — What do `yum clean packages`, `yum clean metadata` and `yum clean all` remove?

<details>
<summary>Show hint</summary>

Downloaded RPMs versus repository metadata.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `packages`: cached RPM files; `metadata`: cached repository metadata; `all`: all supported cache categories.

**Explanation:** Classic YUM commonly uses `/var/cache/yum/`; DNF commonly uses `/var/cache/dnf/`. Locations and retention can vary.

**Example:** `sudo dnf clean all`

**Exam Tip:** Cleaning caches does not uninstall packages.

</details>

### 102.5.48 — How do you remove a package and let YUM resolve dependent removals?

<details>
<summary>Show hint</summary>

Use the high-level removal command.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo yum remove wget`

**Explanation:** The manager calculates a removal transaction that may include dependent or unused packages. Inspect the proposed list before confirming.

**Example:** `sudo dnf remove wget`

**Exam Tip:** `rpm -e` normally refuses removal that breaks dependencies; YUM can propose a resolved transaction.

</details>


---

## Zypper package and repository management

### 102.5.29 — What is Zypper and what are its main subcommands?

<details>
<summary>Show hint</summary>

The high-level RPM manager on SUSE systems.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `refresh` (`ref`), `search` (`se`), `info` (`if`), `install` (`in`), `update` (`up`), `remove` (`rm`).

**Explanation:** Zypper manages RPM packages and repositories on openSUSE and SUSE Linux Enterprise through libzypp.

**Example:** `zypper info wget`

**Exam Tip:** Zypper belongs to the SUSE family, not the Red Hat family.

</details>

### 102.5.30 — How do you refresh all enabled Zypper repositories?

<details>
<summary>Show hint</summary>

Refresh metadata.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo zypper refresh`

**Explanation:** Updates repository metadata as needed. Automatic refresh depends on repository configuration; use `--force` to force a refresh.

**Example:** `sudo zypper ref`

**Exam Tip:** Refresh is not the same as upgrading installed packages.

</details>

### 102.5.31 — How do you find a Zypper package providing `/usr/bin/tree`?

<details>
<summary>Show hint</summary>

Search by provided capability.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `zypper search --provides /usr/bin/tree`

**Explanation:** Use `what-provides` for a capability lookup as well. Search results can depend on repository metadata and matching options.

**Example:** `zypper what-provides /usr/bin/tree`

**Exam Tip:** Zypper `--provides` is analogous to YUM `provides`.

</details>

### 102.5.32 — How do you restrict a Zypper search to installed or uninstalled packages?

<details>
<summary>Show hint</summary>

Two search filters.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `zypper se -i` for installed; `zypper se -u` for not installed.

**Explanation:** The status column marks installed packages with `i` or `i+`. Add a package name to filter the search.

**Example:** `zypper se -i wget`

**Exam Tip:** `-i` = installed only; `-u` = not installed only.

</details>

### 102.5.33 — How do you manage Zypper repositories from the command line?

<details>
<summary>Show hint</summary>

List, add, remove and modify.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `zypper lr`; `zypper ar URL ALIAS`; `zypper rr ALIAS`; `zypper mr -e ALIAS` or `-d ALIAS`.

**Explanation:** Long forms: `repos`, `addrepo`, `removerepo`, `modifyrepo`. `ar -f` enables automatic refresh. Repository changes normally need administrator privileges.

**Example:** `sudo zypper mr -d example`

**Exam Tip:** `-e` enables; `-d` disables. Disabling a repository does not remove installed packages.

</details>

### 102.5.49 — How do you install or reinstall a package using Zypper?

<details>
<summary>Show hint</summary>

Install; force reinstall if needed.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo zypper install wget`; `sudo zypper install -f wget` to force reinstallation.

**Explanation:** Zypper resolves dependencies. It can also install a local RPM by path.

**Example:** `sudo zypper in ./package.rpm`

**Exam Tip:** `in` = install; `-f` forces installation in this context.

</details>

### 102.5.50 — How do you update packages or list available updates using Zypper?

<details>
<summary>Show hint</summary>

Update versus list-updates.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo zypper update` (`up`); `zypper list-updates` (`lu`) only lists updates.

**Explanation:** `zypper update wget` targets a package. `zypper dup` performs a distribution upgrade with different dependency/vendor handling, subject to configuration.

**Example:** `sudo zypper up wget`

**Exam Tip:** `refresh` updates metadata; `update` updates packages.

</details>

### 102.5.51 — How do you uninstall `wget` using Zypper?

<details>
<summary>Show hint</summary>

Remove.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo zypper remove wget`

**Explanation:** Zypper resolves dependencies and displays the planned transaction. Review any additional removals.

**Example:** `sudo zypper rm wget`

**Exam Tip:** `rm` is a Zypper subcommand here, not the standalone file deletion command.

</details>

### 102.5.52 — Where does Zypper normally store its repository definitions?

<details>
<summary>Show hint</summary>

The configuration directory for ZYpp.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/etc/zypp/repos.d/`

**Explanation:** Repository definitions usually use `.repo` files. Global ZYpp configuration is in `/etc/zypp/zypp.conf`.

**Example:** `zypper lr -u`

**Exam Tip:** SUSE: `/etc/zypp/repos.d/`; YUM/DNF: `/etc/yum.repos.d/`.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/102-5_RPM_and_YUM_Package_Management.md#1025--use-rpm-and-yum-package-management)
