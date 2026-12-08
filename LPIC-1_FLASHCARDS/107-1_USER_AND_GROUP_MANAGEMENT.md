# 107.1 — Manage user and group accounts and related system files

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 5 | **Flashcards:** 42

## Contents

- [Account databases and identity](#account-databases-and-identity)
- [Creating and modifying accounts](#creating-and-modifying-accounts)
- [Group administration](#group-administration)
- [Passwords, aging and account restrictions](#passwords-aging-and-account-restrictions)

---

## Account databases and identity

### 107.1.01 — What commands cover the lifecycle of a local account?

<details>
<summary>Show answer</summary>

**Answer:** `useradd -m`, `passwd`, `groupadd`/`usermod -aG`, `usermod`/`groupmod`, `chage`/`passwd -l`, and `userdel -r`/`groupdel`.

**Explanation:** Inspect at each stage using `getent` and `id`. Prefer account-management tools to direct edits of the account databases.

</details>

### 107.1.02 — What is the difference between `/etc/passwd` and the `passwd` command?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/passwd` stores local account records; `passwd` changes passwords, normally updating `/etc/shadow`.

**Explanation:** The public account database usually contains `x` in its password field. Shadow hashes are access-restricted; permissions vary by distribution (often root and the shadow group).

</details>

### 107.1.03 — What are the seven fields of `/etc/passwd`?

<details>
<summary>Show answer</summary>

**Answer:** Login name, password field, UID, primary GID, GECOS/comment, home directory, login shell.

**Explanation:** Example: `lena:x:1001:1001:Lena Berg:/home/lena:/bin/bash`. Fields are colon-separated; an empty field is represented by adjacent colons.

</details>

### 107.1.05 — What are the nine fields in `/etc/shadow`?

<details>
<summary>Show answer</summary>

**Answer:** Login, password hash/status, last password change, minimum age, maximum age, warning period, inactivity period, account expiration, reserved.

**Explanation:** Last change and account expiration are days since 1970-01-01; other aging fields are day counts. `0` in last-change forces a password change. Empty fields have field-specific meanings; `!` before a hash locks password authentication.

</details>

### 107.1.06 — What are the four fields in `/etc/group`?

<details>
<summary>Show answer</summary>

**Answer:** Group name, password field, numeric GID, comma-separated member list.

**Explanation:** Example: `sales:x:1004:lena`. Primary group membership is determined by the GID in `/etc/passwd`; the member list usually records supplementary memberships and need not list primary members.

</details>

### 107.1.38 — What is stored in `/etc/gshadow`?

<details>
<summary>Show answer</summary>

**Answer:** Group name, group password/hash or lock marker, administrators, members.

**Explanation:** Example: `sales:!::lena`. A locked group password prevents password-based joining by nonmembers. Access is restricted, often to root and the shadow group.

</details>

### 107.1.07 — How do you query a user or group through the system account databases?

<details>
<summary>Show answer</summary>

**Answer:** `getent passwd lena` or `getent group sales`.

**Explanation:** `getent` uses NSS sources configured in `/etc/nsswitch.conf`, potentially including LDAP. Exit status 2 indicates a requested key was not found.

</details>

### 107.1.08 — How do you list accounts and inspect a shadow entry?

<details>
<summary>Show answer</summary>

**Answer:** `getent passwd` lists enumerable accounts; `sudo getent shadow lena` requests Lena's restricted shadow record.

**Explanation:** Enumeration may be disabled for some NSS sources. Avoid exposing password hashes in logs or shared terminals; unprivileged shadow queries commonly return no record.

</details>

### 107.1.22 — How does `id lena` differ from `id` without a user name?

<details>
<summary>Show answer</summary>

**Answer:** `id lena` queries account/group databases; `id` reports the current process's credentials.

**Explanation:** `groups lena` lists group names. Existing sessions do not automatically acquire newly assigned supplementary groups; start a fresh login session.

</details>

---

## Creating and modifying accounts

### 107.1.09 — How do you create a local user with a home directory?

<details>
<summary>Show answer</summary>

**Answer:** `sudo useradd -m lena`

**Explanation:** Copies the skeleton into the home directory, typically `/home/lena`. Without `-m`, creation depends on defaults such as `CREATE_HOME`; `-M` explicitly prevents it.

</details>

### 107.1.11 — Can a newly created account authenticate by password before `passwd` is run?

<details>
<summary>Show answer</summary>

**Answer:** Normally no: its shadow password field is locked, commonly `!` or `!!`.

**Explanation:** `sudo passwd lena` sets a password. Password lock does not necessarily block other authentication mechanisms.

</details>

### 107.1.13 — How does `useradd` choose a UID?

<details>
<summary>Show answer</summary>

**Answer:** It selects an available UID within the configured range unless one is specified using `-u`.

**Explanation:** `UID_MIN`/`UID_MAX` and system-account ranges are configured in `/etc/login.defs`. Allocation commonly uses the next free ID above existing IDs; do not rely on a particular gap-reuse policy.

</details>

### 107.1.14 — Where are default account ID ranges and password aging settings configured?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/login.defs`

**Explanation:** Examples: `UID_MIN`, `GID_MIN`, `CREATE_HOME`, `PASS_MAX_DAYS`, `PASS_MIN_DAYS`, `PASS_WARN_AGE`. Changing creation defaults does not retroactively update existing users. `USERGROUPS_ENAB` influences user-private-group behavior in the shadow tools.

</details>

### 107.1.39 — How do you inspect and change `useradd` defaults?

<details>
<summary>Show answer</summary>

**Answer:** `useradd -D` lists defaults; `sudo useradd -D -s /bin/bash` changes the default shell for future users.

**Explanation:** `/etc/default/useradd` holds defaults such as base home directory, shell, skeleton, default group and expiration settings. `/etc/login.defs` supplies additional policy.

</details>

### 107.1.40 — What is `/etc/skel/` and how do you select an alternative skeleton?

<details>
<summary>Show answer</summary>

**Answer:** It contains template files copied into newly created home directories.

**Explanation:** `sudo useradd -m -k /etc/skel-custom lena`. Existing homes are unaffected; inspect skeleton contents for secrets and unsafe permissions.

</details>

### 107.1.15 — How do you create Tom with a home directory, Bash and a full-name comment?

<details>
<summary>Show answer</summary>

**Answer:** `sudo useradd -m -s /bin/bash -c "Tom Weber" tom`

**Explanation:** `-s` sets the login shell; `-c` sets GECOS. Default shell is distribution/configuration dependent.

</details>

### 107.1.16 — What is the difference between `useradd -g` and `useradd -G`?

<details>
<summary>Show answer</summary>

**Answer:** `-g` sets the primary group; `-G` sets a comma-separated supplementary group list.

**Explanation:** Groups must exist. New files normally inherit the process's effective GID, except where directory SGID or filesystem policy applies.

</details>

### 107.1.17 — How do you add an existing user to a supplementary group without removing existing memberships?

<details>
<summary>Show answer</summary>

**Answer:** `sudo usermod -aG sales lena`

**Explanation:** Verify with `id lena`; a new session is normally required for the new group to become effective.

</details>

### 107.1.18 — What happens when `usermod -G purchasing lena` omits `-a`?

<details>
<summary>Show answer</summary>

**Answer:** It replaces the existing supplementary group list with `purchasing`; the primary group is unchanged.

**Explanation:** Omitting `-a` may accidentally remove administrative group memberships.

</details>

### 107.1.23 — How do you change an existing user's shell?

<details>
<summary>Show answer</summary>

**Answer:** `sudo usermod -s /bin/bash lena`

**Explanation:** Other common options: `-c` comment, `-d` home, `-u` UID, `-g` primary group, `-e` expiration date. `chsh -s /bin/bash` changes the current user's shell subject to policy; `chfn` edits GECOS.

</details>

### 107.1.24 — How do you change a user's home directory and move existing contents?

<details>
<summary>Show answer</summary>

**Answer:** `sudo usermod -d /home/lberg -m lena`

**Explanation:** Without `-m`, only the account's home path changes. Stop the user's sessions before moving the home; verify ownership, permissions and service dependencies afterwards.

</details>

### 107.1.25 — How do you rename a login without changing its UID?

<details>
<summary>Show answer</summary>

**Answer:** `sudo usermod -l lberg lena`

**Explanation:** The home path and primary group name are not automatically renamed. If required, use `usermod -d /home/lberg -m lberg` and `groupmod -n lberg lena` separately.

</details>

### 107.1.41 — How do you change a UID and what must be checked afterwards?

<details>
<summary>Show answer</summary>

**Answer:** `sudo usermod -u 2001 lena`

**Explanation:** The tool adjusts eligible files in the home and mailbox, but ownership outside them may need manual correction. Record the old UID, stop running processes, check uniqueness and audit remaining files using `find / -uid OLD_UID` on relevant filesystems.

</details>

### 107.1.26 — How do you delete an account including its home and mail spool?

<details>
<summary>Show answer</summary>

**Answer:** `sudo userdel -r tom`

**Explanation:** Back up required data first. Files outside the home and mail spool, scheduled jobs and service references may remain; review separately. Without `-r`, the home is retained.

</details>

### 107.1.27 — Why are orphaned numeric UIDs a security concern?

<details>
<summary>Show answer</summary>

**Answer:** Files retain numeric ownership after an account is deleted; reusing that UID can grant a new user access to old files.

**Explanation:** Audit with `find / -nouser` or `find / -uid OLD_UID`; review relevant mounted filesystems and reassign or archive files before ID reuse.

</details>

---

## Group administration

### 107.1.19 — How do you create a group, optionally with a specific GID?

<details>
<summary>Show answer</summary>

**Answer:** `sudo groupadd sales` or `sudo groupadd -g 2000 sales`.

**Explanation:** `groupadd` is the standard shadow-utils command; Debian also offers `addgroup`.

</details>

### 107.1.20 — How do you rename an existing group?

<details>
<summary>Show answer</summary>

**Answer:** `sudo groupmod -n sales marketing`

**Explanation:** The GID remains unchanged, so existing files with that GID resolve to the new group name.

</details>

### 107.1.42 — How do you change a group's numeric GID?

<details>
<summary>Show answer</summary>

**Answer:** `sudo groupmod -g 3000 sales`

**Explanation:** Update ownership of files still using the old GID. Primary GID entries for users are adjusted by the tool; existing processes may retain old credentials until restarted.

</details>

### 107.1.21 — Why might `groupdel lena` fail?

<details>
<summary>Show answer</summary>

**Answer:** The group is still the primary group of an existing account.

**Explanation:** First assign a different primary group with `usermod -g` or remove the account. Files retain the old GID after group deletion; audit with `find / -nogroup`.

</details>

### 107.1.43 — How do you add or remove a single supplementary group member using `gpasswd`?

<details>
<summary>Show answer</summary>

**Answer:** `sudo gpasswd -a lena sales` adds Lena; `sudo gpasswd -d lena sales` removes her.

**Explanation:** This operates on local group databases. It does not change primary group membership or credentials of existing processes.

</details>

---

## Passwords, aging and account restrictions

### 107.1.12 — How do you set a user's password?

<details>
<summary>Show answer</summary>

**Answer:** `sudo passwd lena`

**Explanation:** `passwd` without a name changes your own password. Interactive entry is not echoed; avoid putting plaintext credentials on the command line.

</details>

### 107.1.28 — How do you display password aging and account expiration?

<details>
<summary>Show answer</summary>

**Answer:** `sudo chage -l lena`

**Explanation:** Users can generally inspect their own aging data without root. Password expiration differs from account expiration.

</details>

### 107.1.29 — How do you set a maximum password age of 90 days?

<details>
<summary>Show answer</summary>

**Answer:** `sudo chage -M 90 lena` or `sudo passwd -x 90 lena`.

**Explanation:** `chage -m` sets minimum age, `-W` warning days, `-I` inactivity days after password expiry. These are exam syntax examples, not universal password policy recommendations.

</details>

### 107.1.30 — How do you configure an account to expire on 2027-06-30?

<details>
<summary>Show answer</summary>

**Answer:** `sudo chage -E 2027-06-30 lena` or `sudo usermod -e 2027-06-30 lena`.

**Explanation:** `chage -E -1 lena` removes account expiration. Expiration is separate from password age; enforcement depends on authentication/account policy.

</details>

### 107.1.31 — How do you force a password change at the next login?

<details>
<summary>Show answer</summary>

**Answer:** `sudo chage -d 0 lena` or `sudo passwd -e lena`.

**Explanation:** Sets the last password change to day zero, causing password-aging-aware login services to require a change.

</details>

### 107.1.32 — How do you lock and unlock a password?

<details>
<summary>Show answer</summary>

**Answer:** `sudo passwd -l lena` locks; `sudo passwd -u lena` unlocks.

**Explanation:** Alternatives: `usermod -L` and `usermod -U`. A lock prefixes the hash with `!`; unlocking cannot create a valid password if none existed.

</details>

### 107.1.33 — Does `passwd -l` disable an entire account?

<details>
<summary>Show answer</summary>

**Answer:** No. It disables password authentication, not necessarily SSH keys or other methods.

**Explanation:** `sudo chage -E 1 lena` expires the account for services that enforce account expiration. Also revoke keys/tokens, stop sessions and review services as required; expiration does not kill existing processes.

</details>

### 107.1.34 — What is the difference between `passwd -l`, `passwd -d` and `passwd -S`?

<details>
<summary>Show answer</summary>

**Answer:** `-l` locks; `-d` deletes the password; `-S` reports its status (`L`, `P`, `NP`).

**Explanation:** An empty password can allow passwordless access where policy permits. Do not use `-d` to disable an account.

</details>

### 107.1.35 — How do root, system users and regular users differ?

<details>
<summary>Show answer</summary>

**Answer:** Root has UID 0; service users normally use the configured system UID range; regular users commonly start at 1000.

**Explanation:** UID ranges vary. System accounts often have `nologin` or `false` shells; a low UID alone does not grant privileges.

</details>

### 107.1.36 — Which login shells are commonly used to prevent interactive login?

<details>
<summary>Show answer</summary>

**Answer:** `/usr/sbin/nologin` (also `/sbin/nologin` on some systems) or `/bin/false`.

**Explanation:** `nologin` prints a refusal message and exits unsuccessfully; `false` simply fails. These do not independently disable all possible authentication or service execution.

</details>

### 107.1.37 — How do you create a dedicated limited service account?

<details>
<summary>Show answer</summary>

**Answer:** `sudo useradd -r -M -s /usr/sbin/nologin backupsvc`

**Explanation:** `-r` selects a system UID; `-M` prevents home creation. Grant only the files and permissions the service needs. Set account expiration or lock passwords if appropriate.

</details>

### 107.1.44 — How can you check or safely edit local account databases when necessary?

<details>
<summary>Show answer</summary>

**Answer:** `sudo pwck -r` and `sudo grpck -r` check consistency; `vipw` and `vigr` lock files during editing.

**Explanation:** Use `vipw -s` or `vigr -s` for the shadow equivalents where supported. Prefer normal account-management tools; back up files securely before repair.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/107-1_USER_AND_GROUP_MANAGEMENT.md#1071--manage-user-and-group-accounts-and-related-system-files)
