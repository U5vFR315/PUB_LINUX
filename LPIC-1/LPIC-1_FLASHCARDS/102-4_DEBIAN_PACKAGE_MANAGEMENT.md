# 102.4 — Use Debian package management

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 3 | **Flashcards:** 50

## Contents

- [Package fundamentals and tools](#package-fundamentals-and-tools)
- [APT repositories and authentication](#apt-repositories-and-authentication)
- [Package installation and repair](#package-installation-and-repair)
- [Package queries and file ownership](#package-queries-and-file-ownership)
- [Upgrades removal and cache management](#upgrades-removal-and-cache-management)
- [Package integrity and verification](#package-integrity-and-verification)

---

## Package fundamentals and tools

### 102.4.01 — What is contained in a Debian binary package?

<details>
<summary>Show hint</summary>

Think payload and control information.

</details>

<details>
<summary>Show answer</summary>

**Answer:** A `.deb` archive contains program files, metadata and optionally maintainer scripts.

**Explanation:** Metadata includes package name, version, architecture and dependencies. Scripts can run during installation or removal.

**Example:** `dpkg-deb -I package.deb`

**Exam Tip:** Debian-family binary packages use `.deb`.

</details>

### 102.4.02 — How is `cowsay_3.03+dfsg2-8_all.deb` structured?

<details>
<summary>Show hint</summary>

Look at underscores and the final hyphen.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Name: `cowsay`; upstream version: `3.03+dfsg2`; Debian revision: `8`; architecture: `all`.

**Explanation:** `all` means architecture-independent; `amd64` identifies x86-64 packages. A version may also include an epoch.

**Example:** `name_version_architecture.deb`

**Exam Tip:** Do not confuse Debian revision with CPU architecture.

</details>

### 102.4.03 — Which tool resolves and downloads missing dependencies?

<details>
<summary>Show hint</summary>

High-level or low-level?

</details>

<details>
<summary>Show answer</summary>

**Answer:** APT.

**Explanation:** `dpkg` checks dependency relationships but does not fetch missing packages automatically.

**Example:** `sudo apt-get install cowsay`

**Exam Tip:** APT resolves; dpkg installs and configures.

</details>

### 102.4.04 — How do `dpkg` and `apt-get` differ?

<details>
<summary>Show hint</summary>

Local archives versus repositories.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `dpkg` manages local packages and installed-package records; `apt-get` manages repositories and dependencies.

**Explanation:** APT normally invokes dpkg for unpacking and configuration.

**Example:** `dpkg -i package.deb` versus `apt-get install cowsay`

**Exam Tip:** APT can also install a local archive when given its path.

</details>

### 102.4.05 — What is the normal APT installation workflow?

<details>
<summary>Show hint</summary>

Index, search, download, configure.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Configure sources → update indexes → optionally search → resolve and download → unpack and configure.

**Explanation:** APT maintains repository indexes; dpkg maintains local installation records.

**Example:** `sudo apt-get update && sudo apt-get install cowsay`

**Exam Tip:** Updating indexes does not install software.

</details>

### 102.4.06 — When should you use `apt` instead of `apt-get`?

<details>
<summary>Show hint</summary>

Interactive use versus scripting.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Use `apt` interactively; prefer `apt-get` and `apt-cache` in scripts.

**Explanation:** `apt` combines common package operations with a user-friendly interface; its output is not designed as a stable scripting interface.

**Example:** `apt search cowsay`

**Exam Tip:** `apt upgrade` may install new dependencies; `apt-get upgrade` normally does not.

</details>

### 102.4.07 — Where are dpkg records and APT package indexes stored?

<details>
<summary>Show hint</summary>

Both are under `/var/lib`.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/var/lib/dpkg/status` and `/var/lib/apt/lists/`, respectively.

**Explanation:** The first records package states; the second contains downloaded repository metadata. `/var/lib/dpkg/info/` holds package-specific metadata and scripts.

**Example:** `less /var/lib/dpkg/status`

**Exam Tip:** Do not confuse indexes with cached `.deb` archives.

</details>

---

## APT repositories and authentication

### 102.4.08 — Which traditional file defines APT repositories?

<details>
<summary>Show hint</summary>

The file is under `/etc/apt`.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/etc/apt/sources.list`

**Explanation:** Additional repository definitions can be stored in `/etc/apt/sources.list.d/`.

**Example:** `cat /etc/apt/sources.list`

**Exam Tip:** Modern systems may use only `.sources` files instead.

</details>

### 102.4.09 — What are the fields in `deb http://deb.debian.org/debian trixie main contrib`?

<details>
<summary>Show hint</summary>

Type, address, release, sections.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `deb` = binary packages; URL = repository; `trixie` = suite; `main contrib` = components.

**Explanation:** `deb-src` selects source packages rather than binary packages.

**Example:** `deb https://deb.debian.org/debian trixie main`

**Exam Tip:** Suite and component are different fields.

</details>

### 102.4.10 — What are the Debian repository components?

<details>
<summary>Show hint</summary>

Consider licensing and firmware.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `main`, `contrib`, `non-free`, `non-free-firmware`.

**Explanation:** `main` follows Debian free-software rules; `contrib` contains free software needing resources outside main; `non-free` contains other non-free software; `non-free-firmware` contains non-free firmware.

**Example:** `main contrib non-free non-free-firmware`

**Exam Tip:** Older exam material may list only the first three.

</details>

### 102.4.11 — Is `trixie-security` a repository component?

<details>
<summary>Show hint</summary>

Look at its position in a source line.

</details>

<details>
<summary>Show answer</summary>

**Answer:** No. It is a suite.

**Explanation:** Security, updates and backports are separate suites; components such as `main` follow them.

**Example:** `deb https://security.debian.org/debian-security trixie-security main`

**Exam Tip:** Suite = release or archive subdivision; component = package category.

</details>

### 102.4.12 — Where should additional APT repository files be placed?

<details>
<summary>Show hint</summary>

The main filename plus `.d`.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/etc/apt/sources.list.d/`

**Explanation:** APT accepts traditional `.list` and modern deb822 `.sources` files here. Refresh indexes after changes.

**Example:** `/etc/apt/sources.list.d/vendor.sources`

**Exam Tip:** Do not assume only `.list` files are supported.

</details>

### 102.4.13 — Which command refreshes APT package indexes?

<details>
<summary>Show hint</summary>

Refresh metadata, not installed software.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo apt-get update`

**Explanation:** Downloads repository metadata and checks archive authentication. `sudo apt update` is the interactive equivalent.

**Example:** `sudo apt-get update`

**Exam Tip:** `update` does not upgrade packages.

</details>

### 102.4.14 — How does a deb822 `.sources` file describe a repository?

<details>
<summary>Show hint</summary>

Named fields rather than one long line.

</details>

<details>
<summary>Show answer</summary>

**Answer:** It uses fields such as `Types`, `URIs`, `Suites`, `Components` and optionally `Signed-By`.

**Explanation:** Modern Debian installations commonly use this format alongside or instead of traditional `.list` files.

**Example:** `Types: deb`

`URIs: https://deb.debian.org/debian`

`Suites: trixie`

`Components: main`

**Exam Tip:** Both source formats are valid; refresh with `apt-get update`.

</details>

### 102.4.15 — How does APT authenticate repository packages?

<details>
<summary>Show hint</summary>

Signed metadata and a chain of hashes.

</details>

<details>
<summary>Show answer</summary>

**Answer:** APT verifies signed repository release metadata and uses its hashes to verify indexes and package downloads.

**Explanation:** `Signed-By` restricts which keys authenticate a particular repository. Ordinary archive authentication does not require each `.deb` to carry its own signature.

**Example:** `deb [signed-by=/usr/share/keyrings/debian-archive-keyring.gpg] https://deb.debian.org/debian trixie main`

**Exam Tip:** Do not bypass signature errors; investigate keys, sources and metadata.

</details>

---

## Package installation and repair

### 102.4.16 — How do you install `cowsay` from configured repositories?

<details>
<summary>Show hint</summary>

Use the high-level package manager.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo apt-get install cowsay`

**Explanation:** APT selects the candidate version, resolves dependencies and invokes dpkg.

**Example:** `sudo apt install cowsay`

**Exam Tip:** Installing an already installed package can upgrade it.

</details>

### 102.4.17 — How do you install a local `.deb` using dpkg?

<details>
<summary>Show hint</summary>

Lowercase install option.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo dpkg -i package_1.0-1_amd64.deb`

**Explanation:** Installs the archive without automatically fetching dependencies.

**Example:** `sudo dpkg --install package_1.0-1_amd64.deb`

**Exam Tip:** `-i` installs; `-I` displays information.

</details>

### 102.4.18 — What happens when `dpkg -i` encounters missing dependencies?

<details>
<summary>Show hint</summary>

Unpacking and configuration are separate.

</details>

<details>
<summary>Show answer</summary>

**Answer:** The package may be unpacked but remain unconfigured (`iU`).

**Explanation:** A missing ordinary dependency can prevent configuration; missing pre-dependencies may prevent unpacking itself.

**Example:** `dpkg -l package`

**Exam Tip:** Do not assume a partially installed package is usable.

</details>

### 102.4.19 — How do you repair broken package dependencies?

<details>
<summary>Show hint</summary>

The option means fix broken.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo apt-get install -f`

**Explanation:** APT attempts a consistent dependency solution, which may install or remove packages. Review its proposed changes.

**Example:** `sudo apt-get --fix-broken install`

**Exam Tip:** `-f` is not a force-install option.

</details>

### 102.4.20 — How do you rerun the configuration questions for `tzdata`?

<details>
<summary>Show hint</summary>

Use the debconf reconfiguration tool.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo dpkg-reconfigure tzdata`

**Explanation:** Reconfigures an installed package without unpacking it again; questions depend on the package.

**Example:** `sudo dpkg-reconfigure locales`

**Exam Tip:** Reconfigure is not reinstall.

</details>

### 102.4.21 — How do you install a local `.deb` and resolve dependencies using APT?

<details>
<summary>Show hint</summary>

Give APT a file path.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo apt-get install ./package_1.0-1_amd64.deb`

**Explanation:** APT recognizes the relative or absolute path as a local archive and can fetch dependencies from configured sources.

**Example:** `sudo apt install ./package.deb`

**Exam Tip:** The `./` distinguishes a local filename from a package name.

</details>

### 102.4.22 — How do you configure every unpacked but unconfigured package?

<details>
<summary>Show hint</summary>

Use dpkg with configure and all pending packages.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo dpkg --configure -a`

**Explanation:** Completes pending configurations after an interrupted transaction, provided dependencies are satisfied.

**Example:** `sudo dpkg --configure -a`

**Exam Tip:** It does not download missing dependencies; use APT for that.

</details>

### 102.4.23 — How do you reinstall an installed package from repositories?

<details>
<summary>Show hint</summary>

Add the reinstall option.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo apt-get install --reinstall cowsay`

**Explanation:** Reinstalls the selected package files. Locally modified configuration files are not necessarily reset.

**Example:** `sudo apt reinstall cowsay`

**Exam Tip:** Reinstall does not guarantee factory-default configuration.

</details>

### 102.4.24 — How do you check for incomplete dpkg installations or broken APT dependencies?

<details>
<summary>Show hint</summary>

Two diagnostic tools.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `dpkg --audit` checks local package consistency; `apt-get check` checks dependencies.

**Explanation:** Use the results to decide whether to configure pending packages or repair dependencies.

**Example:** `sudo dpkg --audit`

`sudo apt-get check`

**Exam Tip:** Audit identifies problems; it does not automatically repair everything.

</details>

---

## Package queries and file ownership

### 102.4.25 — How do you search repository package names and descriptions for `cowsay`?

<details>
<summary>Show hint</summary>

Search the APT metadata cache.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `apt-cache search cowsay`

**Explanation:** Searches package names and descriptions, not files contained in packages.

**Example:** `apt search cowsay`

**Exam Tip:** Use `apt-file search` to search file contents lists.

</details>

### 102.4.26 — How do you display repository metadata for package `sl`, even if not installed?

<details>
<summary>Show hint</summary>

Show, not status.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `apt-cache show sl`

**Explanation:** Displays package records including version, dependencies, description and size.

**Example:** `apt show sl`

**Exam Tip:** `apt-cache show` queries available metadata; `dpkg -s` queries local state.

</details>

### 102.4.27 — How do you inspect metadata in a local `package.deb` without installing it?

<details>
<summary>Show hint</summary>

Uppercase I.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `dpkg -I package.deb`

**Explanation:** Displays control information including version and dependencies.

**Example:** `dpkg-deb --info package.deb`

**Exam Tip:** `-I` information; `-i` installation.

</details>

### 102.4.28 — How do you list files inside a local `.deb` archive?

<details>
<summary>Show hint</summary>

Contents option.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `dpkg -c package.deb`

**Explanation:** Shows archive members with paths and file metadata without installing the package.

**Example:** `dpkg-deb --contents package.deb`

**Exam Tip:** `-c` local archive; `-L` installed package.

</details>

### 102.4.29 — How do you list files registered to installed package `cowsay`?

<details>
<summary>Show hint</summary>

Uppercase L.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `dpkg -L cowsay`

**Explanation:** Lists registered package paths, not necessarily every file created by its scripts at runtime.

**Example:** `dpkg-query -L cowsay`

**Exam Tip:** Package → files = `-L`.

</details>

### 102.4.30 — How do you find which installed package owns `/usr/games/cowsay`?

<details>
<summary>Show hint</summary>

Uppercase S for search.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `dpkg -S /usr/games/cowsay`

**Explanation:** Queries dpkg file ownership records and prints matching packages.

**Example:** `dpkg-query -S /usr/games/cowsay`

**Exam Tip:** File → installed package = `-S`.

</details>

### 102.4.31 — How do you find a repository package providing `/usr/games/sl` when it is not installed?

<details>
<summary>Show hint</summary>

Search repository file indexes.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `apt-file search /usr/games/sl`

**Explanation:** Install `apt-file` and refresh its contents indexes before searching. It can query packages that are not installed.

**Example:** `sudo apt-get install apt-file`

`sudo apt-file update`

`apt-file search /usr/games/sl`

**Exam Tip:** `apt-file list sl` lists files of a repository package.

</details>

### 102.4.32 — What do `ii`, `rc`, `un` and `iU` mean in `dpkg -l`?

<details>
<summary>Show hint</summary>

Desired state then actual state.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `ii`: installed; `rc`: removed, config remains; `un`: unknown desired state, not installed; `iU`: unpacked, not configured.

**Explanation:** The first character represents the desired action, the second the current state; a third position indicates certain errors.

**Example:** `dpkg -l cowsay`

**Exam Tip:** `rc` is not a fully installed package.

</details>

### 102.4.33 — How do you display local package status and metadata for `cowsay`?

<details>
<summary>Show hint</summary>

Lowercase s.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `dpkg -s cowsay`

**Explanation:** Queries local dpkg records. A removed package may still have a record if its configuration remains.

**Example:** `dpkg-query --status cowsay`

**Exam Tip:** Check the `Status:` field rather than assuming a record means installed.

</details>

### 102.4.34 — What does `dpkg --get-selections` display?

<details>
<summary>Show hint</summary>

Desired states, not versions.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Package names and selection states such as `install`, `hold`, `deinstall` and `purge` where applicable.

**Explanation:** It is useful for inventory and restoring selections; it is not a complete system backup.

**Example:** `dpkg --get-selections > packages.txt`

**Exam Tip:** Selections are not the same as actual installation status.

</details>

### 102.4.35 — How do you display installed and candidate versions of a package?

<details>
<summary>Show hint</summary>

APT policy information.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `apt-cache policy cowsay`

**Explanation:** Shows installed and candidate versions plus available versions and source priorities.

**Example:** `apt policy cowsay`

**Exam Tip:** `show` displays metadata; `policy` explains version selection.

</details>

### 102.4.36 — How do you inspect dependencies and reverse dependencies?

<details>
<summary>Show hint</summary>

Who is required versus who requires?

</details>

<details>
<summary>Show answer</summary>

**Answer:** `apt-cache depends cowsay` and `apt-cache rdepends cowsay`.

**Explanation:** Forward dependencies are packages that cowsay requires; reverse dependencies are packages that require cowsay.

**Example:** `apt-cache rdepends libtext-charwidth-perl`

**Exam Tip:** Reverse dependency output may include packages not installed.

</details>

### 102.4.37 — How can you list installed packages and their versions in a script?

<details>
<summary>Show hint</summary>

Use a formatted dpkg query.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `dpkg-query -W -f='${db:Status-Abbrev} ${Package} ${Version}\n'`

**Explanation:** The format includes package status so you can filter entries rather than assuming all known records are installed.

**Example:** `dpkg-query -W -f='${db:Status-Abbrev} ${Package} ${Version}\n' | grep '^ii '`

**Exam Tip:** `dpkg -l` is human-readable; `dpkg-query -W -f` supports structured output.

</details>

---

## Upgrades removal and cache management

### 102.4.38 — What is the difference between `apt-get update` and `apt-get upgrade`?

<details>
<summary>Show hint</summary>

Indexes versus installed packages.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `update` refreshes indexes; `upgrade` upgrades installed packages.

**Explanation:** Refresh metadata before checking for updates. No packages are installed by `update` itself.

**Example:** `sudo apt-get update && sudo apt-get upgrade`

**Exam Tip:** Update ≠ upgrade.

</details>

### 102.4.39 — How do `apt-get upgrade` and `apt-get dist-upgrade` differ?

<details>
<summary>Show hint</summary>

Can dependencies change?

</details>

<details>
<summary>Show answer</summary>

**Answer:** `upgrade` normally avoids installing or removing packages; `dist-upgrade` may install or remove packages to resolve dependency changes.

**Explanation:** `apt full-upgrade` is the modern equivalent of `dist-upgrade`. Packages can also be held back for reasons other than dependencies.

**Example:** `apt-get -s dist-upgrade`

**Exam Tip:** Review proposed removals before accepting a full upgrade.

</details>

### 102.4.40 — How do you upgrade only the installed package `cowsay`?

<details>
<summary>Show hint</summary>

Use install with an upgrade restriction.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo apt-get install --only-upgrade cowsay`

**Explanation:** Targets the named installed package; APT may also make necessary dependency changes. Do not rely on `apt-get upgrade cowsay` to restrict the system-wide upgrade.

**Example:** `sudo apt-get install --only-upgrade cowsay`

**Exam Tip:** `install PACKAGE` can install a missing package; `--only-upgrade` prevents that.

</details>

### 102.4.41 — What is the difference between remove and purge?

<details>
<summary>Show hint</summary>

What happens to system configuration?

</details>

<details>
<summary>Show answer</summary>

**Answer:** Remove normally preserves package conffiles; purge removes them as well.

**Explanation:** Neither operation guarantees removal of user-created data, home-directory settings or every application-generated file.

**Example:** `apt-get remove cowsay` versus `apt-get purge cowsay`

**Exam Tip:** Purge is not a guarantee of total data erasure.

</details>

### 102.4.42 — How do you remove `cowsay` and its package configuration using APT?

<details>
<summary>Show hint</summary>

Use purge.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo apt-get purge cowsay`

**Explanation:** Dependencies installed automatically may remain until they are no longer required and autoremove is run.

**Example:** `sudo apt-get remove --purge cowsay`

**Exam Tip:** APT purge handles package relationships.

</details>

### 102.4.43 — How do you purge `sl` using dpkg?

<details>
<summary>Show hint</summary>

Uppercase P.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo dpkg -P sl`

**Explanation:** `dpkg -r sl` removes the package while preserving conffiles. Dependency checks can prevent removal.

**Example:** `sudo dpkg --purge sl`

**Exam Tip:** `-r` remove; `-P` purge.

</details>

### 102.4.44 — Why can `dpkg -r libtext-charwidth-perl` fail?

<details>
<summary>Show hint</summary>

Check packages depending on it.

</details>

<details>
<summary>Show answer</summary>

**Answer:** An installed package, such as cowsay, may require it.

**Explanation:** APT can propose removing the dependent packages as part of a consistent transaction; dpkg normally refuses to break dependencies.

**Example:** `apt-get -s remove libtext-charwidth-perl`

**Exam Tip:** Always review reverse dependencies before removal.

</details>

### 102.4.45 — Where are downloaded APT archives stored and how do you clear them?

<details>
<summary>Show hint</summary>

Archive cache under `/var/cache`.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/var/cache/apt/archives/`; `sudo apt-get clean`.

**Explanation:** Partial downloads reside in `partial/`. Some configurations automatically delete completed downloads.

**Example:** `sudo apt-get clean`

**Exam Tip:** Cleaning the cache does not uninstall packages.

</details>

### 102.4.46 — How do clean, autoclean and autoremove differ?

<details>
<summary>Show hint</summary>

Archives versus installed dependencies.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `clean` removes cached archives; `autoclean` removes obsolete cached archives; `autoremove` removes automatically installed packages no longer needed.

**Explanation:** Autoremove changes the installed system. Inspect the proposed list before confirming.

**Example:** `apt-get -s autoremove`

**Exam Tip:** Only autoremove removes installed packages.

</details>

### 102.4.47 — How do you preview an APT operation without applying it?

<details>
<summary>Show hint</summary>

Simulation option.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `apt-get -s OPERATION`

**Explanation:** Shows the planned package changes without performing them. `--simulate` is the long form.

**Example:** `apt-get -s dist-upgrade`

**Exam Tip:** `-s` simulates; `-y` automatically answers yes to many prompts.

</details>

### 102.4.48 — How do you hold a package to prevent normal automatic upgrades?

<details>
<summary>Show hint</summary>

Use apt-mark.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo apt-mark hold cowsay`

**Explanation:** A hold normally prevents automatic installation, upgrade or removal of the package. `unhold` releases the hold.

**Example:** `apt-mark showhold`

`sudo apt-mark unhold cowsay`

**Exam Tip:** Held packages may explain why an upgrade is skipped.

</details>

---

## Package integrity and verification

### 102.4.49 — How do you verify installed files belonging to `cowsay`?

<details>
<summary>Show hint</summary>

Uppercase V.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `dpkg -V cowsay`

**Explanation:** Compares installed contents against recorded checksums where available; it can report missing files. No output means no differences were reported for checks performed.

**Example:** `sudo dpkg --verify cowsay`

**Exam Tip:** Not a complete security or authenticity check.

</details>

### 102.4.50 — What does `??5?????? c /etc/apt/apt.conf.d/50apt-file.conf` mean?

<details>
<summary>Show hint</summary>

The third position and the `c` marker.

</details>

<details>
<summary>Show answer</summary>

**Answer:** A content checksum differs; `c` marks a conffile.

**Explanation:** Question marks represent checks not performed. Configuration changes may be legitimate; unexpected binary changes warrant investigation.

**Example:** `sudo dpkg -V apt-file`

**Exam Tip:** `5` means checksum mismatch; `c` means configuration file.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/102-4_Debian_Package_Management.md#1024--use-debian-package-management)
