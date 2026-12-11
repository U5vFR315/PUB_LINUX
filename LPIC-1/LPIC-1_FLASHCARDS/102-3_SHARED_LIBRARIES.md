# 102.3 — Manage shared libraries

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 1 | **Flashcards:** 31

## Contents

- [Library fundamentals and naming](#library-fundamentals-and-naming)
- [Library locations and dependencies](#library-locations-and-dependencies)
- [System-wide configuration and cache](#system-wide-configuration-and-cache)
- [Environment variables and runtime search order](#environment-variables-and-runtime-search-order)

---

## Library fundamentals and naming

### 102.3.01 — What is a shared library?

<details>
<summary>Show hint</summary>

What does `.so` stand for?

</details>

<details>
<summary>Show answer</summary>

**Answer:** A reusable collection of compiled code, usually stored in a `.so` (shared object) file.

**Explanation:** Multiple programs can map the same library; read-only code pages can be shared, while writable data is generally private to each process.

**Example:** `libc.so.6` provides standard C library functions.

**Exam Tip:** Shared does not mean all processes share their writable data.

</details>

### 102.3.02 — How do static and dynamic linking differ?

<details>
<summary>Show hint</summary>

When is library code incorporated?

</details>

<details>
<summary>Show answer</summary>

**Answer:** Static linking incorporates library code into the executable at build time; dynamic linking resolves shared libraries at runtime.

**Explanation:** Static archives usually end in `.a`; shared libraries use `.so`. Compatible shared-library updates can benefit programs without rebuilding them; running processes may need restarting.

**Example:** `libexample.a` vs. `libexample.so.1`.

**Exam Tip:** Static executables do not need their statically linked libraries as separate runtime files.

</details>

### 102.3.03 — What is a SONAME?

<details>
<summary>Show hint</summary>

Think of a stable runtime dependency name.

</details>

<details>
<summary>Show answer</summary>

**Answer:** A shared object name recorded in the library metadata, typically including an ABI major version, such as `libz.so.1`.

**Explanation:** Executables normally record this name as a dependency. A symbolic link often connects it to the actual versioned library file.

**Example:** `libz.so.1` → `libz.so.1.3.1` (illustrative).

**Exam Tip:** SONAME is not necessarily the complete filename or the package name.

</details>

### 102.3.04 — What loads shared libraries when a dynamic ELF executable starts?

<details>
<summary>Show answer</summary>

**Answer:** The runtime linker/loader: `ld.so` or `ld-linux.so`. On x86-64 glibc systems the usual interpreter is `/lib64/ld-linux-x86-64.so.2`.

**Explanation:** The kernel uses the ELF interpreter path to start the loader, which maps dependencies and transfers control to the program. Paths differ by architecture and C library.

**Example:** `readelf -l /usr/bin/ls | grep interpreter`

**Exam Tip:** `ld` is the build-time linker; `ld.so` is the runtime loader.

</details>

### 102.3.05 — What is the sequence when a dynamically linked program starts?

<details>
<summary>Show answer</summary>

**Answer:** Kernel loads ELF and its interpreter → loader locates and maps required libraries → resolves relocations (some may be lazy) → program runs.

**Explanation:** A missing required library normally prevents the application from starting. Some libraries can also be loaded later at runtime.

**Example:** `error while loading shared libraries: libexample.so.1: cannot open shared object file`

**Exam Tip:** A loader error can occur before the application executes its own code.

</details>

### 102.3.06 — Can a missing library major version be fixed by symlinking to an incompatible major version?

<details>
<summary>Show answer</summary>

**Answer:** No. Install the compatible runtime library or rebuild the application for the available ABI.

**Explanation:** A new major SONAME may indicate an incompatible application binary interface (ABI); a filename alone cannot make it compatible.

**Example:** An application requiring `libfoo.so.1` may not work with `libfoo.so.2`.

**Exam Tip:** Never assume a newer major version is a drop-in replacement.

</details>

### 102.3.07 — What is the difference between the linker name, SONAME and real library filename?

<details>
<summary>Show answer</summary>

**Answer:** The linker name is usually `libfoo.so`, the SONAME `libfoo.so.1`, and the real file `libfoo.so.1.2.3`.

**Explanation:** The unversioned link is often supplied by a development package for build-time linking; the versioned SONAME is used at runtime.

**Example:** `libfoo.so` → `libfoo.so.1` → `libfoo.so.1.2.3`

**Exam Tip:** A runtime library can be installed even when the unversioned development link is absent.

</details>

---

## Library locations and dependencies

### 102.3.08 — Where are shared libraries typically stored on Linux?

<details>
<summary>Show answer</summary>

**Answer:** `/lib`, `/usr/lib`, architecture-specific directories, and often `/usr/local/lib` for locally installed software.

**Explanation:** Additional library locations may be registered through loader configuration. On merged-`/usr` systems, `/lib` may be a symlink to `/usr/lib`.

**Example:** `/usr/lib/x86_64-linux-gnu/` on Debian amd64; `/usr/lib64/` on many RPM-based x86-64 systems.

**Exam Tip:** A library stored under `/opt` is not automatically discoverable merely because it exists.

</details>

### 102.3.09 — Which directory commonly holds native 64-bit libraries on RHEL and Rocky Linux x86-64?

<details>
<summary>Show answer</summary>

**Answer:** `/usr/lib64` (also `/lib64`, often a symlink).

**Explanation:** Debian-family systems commonly use multiarch paths instead, such as `/usr/lib/x86_64-linux-gnu`.

**Exam Tip:** Do not assume library directory layouts are identical across distributions.

</details>

### 102.3.10 — Which command lists shared-library dependencies of `/usr/bin/ls`?

<details>
<summary>Show hint</summary>

List dynamic dependencies.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `ldd /usr/bin/ls`

**Explanation:** The output normally includes requested names, resolved locations, and load addresses. It also shows indirect dependencies.

**Example:** `libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6 (0x...)`

**Exam Tip:** `ldd` inspects dependencies; it does not install missing libraries.

</details>

### 102.3.11 — Why does `ldd ls` usually fail, and how can you fix it?

<details>
<summary>Show answer</summary>

**Answer:** `ldd` takes a filename rather than resolving a command through the shell’s `PATH`.

**Explanation:** Use an absolute or relative path to an existing executable.

**Example:** `ldd /usr/bin/ls` or `ldd ./myprogram`

**Exam Tip:** A relative path is valid; an absolute path is not mandatory.

</details>

### 102.3.12 — What does `=> not found` in `ldd` output mean?

<details>
<summary>Show answer</summary>

**Answer:** The runtime loader could not resolve the required library under the current search configuration.

**Explanation:** The file may be absent, inaccessible, incompatible, or outside the searched directories.

**Example:** `ldd /opt/app/bin/app | grep "not found"`

**Exam Tip:** Check the required SONAME, architecture and search path before changing anything.

</details>

### 102.3.13 — What can `ldd` report for a statically linked executable?

<details>
<summary>Show answer</summary>

**Answer:** `statically linked` or `not a dynamic executable`, depending on the binary and tool implementation.

**Explanation:** Confirm the executable type using `file`; non-ELF files can also produce a not-dynamic message.

**Example:** `file /path/to/program`

**Exam Tip:** `not a dynamic executable` alone does not prove a file is a valid static executable.

</details>

### 102.3.14 — Why can `linux-vdso.so.1` and the loader appear without `=>` in `ldd` output?

<details>
<summary>Show answer</summary>

**Answer:** The vDSO is supplied by the kernel; the ELF interpreter is normally already specified by a pathname.

**Explanation:** These entries need not be resolved like ordinary named library dependencies.

**Exam Tip:** No arrow does not mean a dependency is missing; look for `not found`.

</details>

### 102.3.15 — Should you run `ldd` on an untrusted executable?

<details>
<summary>Show answer</summary>

**Answer:** No. Use static inspection instead, for example `objdump -p /path/to/program | grep NEEDED`.

**Explanation:** Some executable/interpreter combinations can cause code execution during `ldd` inspection. Static inspection lists direct dependencies, not necessarily their complete dependency tree.

**Example:** `readelf -d /path/to/program | grep NEEDED`

**Exam Tip:** Security supplement: analyze unknown binaries without executing them.

</details>

---

## System-wide configuration and cache

### 102.3.16 — Which file defines additional library search directories for `ldconfig`?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/ld.so.conf`

**Explanation:** This text file may contain directory paths and include directives for separate configuration files.

**Example:** `include /etc/ld.so.conf.d/*.conf`

**Exam Tip:** `.conf` = configuration; `.cache` = generated lookup data.

</details>

### 102.3.17 — Where should an administrator register a custom library directory using a drop-in file?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/ld.so.conf.d/`

**Explanation:** If `/etc/ld.so.conf` includes `*.conf` from this directory, place a text file there with one absolute directory path per line.

**Example:** `/etc/ld.so.conf.d/app.conf` containing `/opt/app/lib`.

**Exam Tip:** Check the include directive and run `ldconfig` after changes.

</details>

### 102.3.18 — What does `ldconfig` do?

<details>
<summary>Show answer</summary>

**Answer:** It updates shared-library links and rebuilds `/etc/ld.so.cache`.

**Explanation:** It scans configured and trusted library directories, recognizing appropriate library filenames and formats. Standard system-wide updates require administrative privileges.

**Example:** `sudo ldconfig`

**Exam Tip:** `ldconfig` configures runtime lookup; it does not download libraries.

</details>

### 102.3.19 — What is the difference between `ldd` and `ldconfig`?

<details>
<summary>Show answer</summary>

**Answer:** `ldd` reports dependencies; `ldconfig` maintains runtime library links and the cache.

**Explanation:** Use `ldd` to diagnose one executable and `ldconfig` after system-wide library configuration changes.

**Exam Tip:** Use `ldconfig -p` for read-only cache inspection.

</details>

### 102.3.20 — What is `/etc/ld.so.cache`?

<details>
<summary>Show answer</summary>

**Answer:** A binary cache of known shared libraries and their resolved locations.

**Explanation:** The runtime loader uses this cache to speed up lookup. It is generated by `ldconfig`, not edited manually.

**Example:** `ldconfig -p`

**Exam Tip:** Do not confuse `/etc/ld.so.cache` with `/etc/ld.so.conf`.

</details>

### 102.3.21 — Which command applies changes to `/etc/ld.so.conf.d/app.conf`?

<details>
<summary>Show answer</summary>

**Answer:** `sudo ldconfig`

**Explanation:** Rebuilds the cache and updates suitable links. A reboot is not required.

**Exam Tip:** Editing configuration alone does not rebuild the cache.

</details>

### 102.3.22 — How do you make `/opt/app/lib` available through the system-wide loader cache?

<details>
<summary>Show hint</summary>

Two steps: register the path and refresh the cache.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Add the path to an included `.conf` file, then run `ldconfig`.

**Explanation:** Use a trusted, administrator-controlled directory; verify that the expected library is registered.

**Example:**

```bash
printf "%s\n" /opt/app/lib | sudo tee /etc/ld.so.conf.d/app.conf
sudo ldconfig
ldconfig -p | grep libapp
```

**Exam Tip:** System-wide changes affect future program launches; already running programs may need restarting.

</details>

### 102.3.23 — Which option prints the current shared-library cache?

<details>
<summary>Show answer</summary>

**Answer:** `ldconfig -p` (or `ldconfig --print-cache`).

**Explanation:** It reads the cache without rebuilding it and normally needs no root privileges.

**Example:** `ldconfig -p | grep libz.so.1`

**Exam Tip:** `-p` = print cache, not rebuild.

</details>

### 102.3.24 — What does `ldconfig -v` do?

<details>
<summary>Show answer</summary>

**Answer:** Runs `ldconfig` in verbose mode.

**Explanation:** In a normal privileged invocation, it reports scanned directories and library links while updating links and the cache.

**Example:** `sudo ldconfig -v`

**Exam Tip:** `-v` is not a read-only alternative to `-p`.

</details>

### 102.3.25 — How do you resolve a genuinely missing system shared library?

<details>
<summary>Show answer</summary>

**Answer:** Identify and install the distribution package providing the required SONAME and architecture.

**Explanation:** Use the package manager rather than downloading arbitrary `.so` files. Package installation normally handles the library cache as needed.

**Example:** `dnf provides "*/libfoo.so.1"` or `apt-file search libfoo.so.1` (if installed and indexed).

**Exam Tip:** The package name and the library filename may differ; verify with `ldd` afterward.

</details>

---

## Environment variables and runtime search order

### 102.3.26 — How can you run `/opt/gruss/bin/gruss` once using `/opt/gruss/neu` as an additional library search directory?

<details>
<summary>Show answer</summary>

**Answer:** `LD_LIBRARY_PATH=/opt/gruss/neu /opt/gruss/bin/gruss`

**Explanation:** The assignment is passed in the environment of that command only; it does not permanently change the shell or the loader cache.

**Exam Tip:** No `export` is needed for an inline command assignment.

</details>

### 102.3.27 — Why might a standalone `LD_LIBRARY_PATH=...` assignment not affect the next command?

<details>
<summary>Show answer</summary>

**Answer:** The variable may not be exported into the environment of child processes.

**Explanation:** A newly created shell variable is not automatically exported; an existing exported variable retains its export attribute.

**Example:**

```bash
export LD_LIBRARY_PATH=/opt/gruss/lib
/opt/gruss/bin/gruss
```

**Exam Tip:** Standalone assignment and inline command assignment have different environment effects.

</details>

### 102.3.28 — How do you specify two library directories in `LD_LIBRARY_PATH`?

<details>
<summary>Show answer</summary>

**Answer:** Separate directories with a colon (`:`).

**Explanation:** The loader checks the listed directories from left to right at the appropriate search stage.

**Example:** `LD_LIBRARY_PATH=/opt/app/lib:/opt/extra/lib /opt/app/bin/app`

**Exam Tip:** Avoid empty path elements, which can refer to the current working directory.

</details>

### 102.3.29 — What is the normal shared-library search order for a glibc ELF dependency without a slash in its name?

<details>
<summary>Show hint</summary>

First distinguish the basic exam model from embedded search paths.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Basic LPIC model: `LD_LIBRARY_PATH` → `/etc/ld.so.cache` → default library directories.

**Explanation:** Full normal order: legacy `DT_RPATH` (only without `DT_RUNPATH`) → `LD_LIBRARY_PATH` (unless secure-execution mode) → `DT_RUNPATH` → cache → defaults. Embedded paths, explicit pathnames and special loader flags can change behavior.

**Exam Tip:** For standard exam scenarios, the environment variable takes priority over the cache; it is not unconditionally first.

</details>

### 102.3.30 — Why might setting `LD_LIBRARY_PATH` in `~/.bashrc` not fix a systemd service?

<details>
<summary>Show answer</summary>

**Answer:** The service does not normally inherit the environment of your interactive Bash shell.

**Explanation:** For a service-specific path, configure its unit environment; for a trusted system-wide directory, use loader configuration and `ldconfig`.

**Example:** `Environment="LD_LIBRARY_PATH=/opt/app/lib"` in a suitable systemd service drop-in.

**Exam Tip:** Shell startup files are not global loader configuration.

</details>

### 102.3.31 — How do you remove `LD_LIBRARY_PATH` from the current shell environment?

<details>
<summary>Show answer</summary>

**Answer:** `unset LD_LIBRARY_PATH`

**Explanation:** Future child processes no longer inherit this variable from the shell. This does not change the cache or other already running processes.

**Example:** `unset LD_LIBRARY_PATH` followed by `ldd /opt/app/bin/app`.

**Exam Tip:** `unset` removes the variable; it does not delete any libraries.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/102-3_Shared_Libraries.md#1023--manage-shared-libraries)
