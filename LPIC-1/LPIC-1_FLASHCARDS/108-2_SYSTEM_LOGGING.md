# 108.2 — System logging

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 4 | **Flashcards:** 51

## Contents

- [Logging architecture and syslog fundamentals](#logging-architecture-and-syslog-fundamentals)
- [Rsyslog selectors and local logging](#rsyslog-selectors-and-local-logging)
- [Centralized logging and transport](#centralized-logging-and-transport)
- [Log rotation](#log-rotation)
- [Querying and writing the systemd journal](#querying-and-writing-the-systemd-journal)
- [Journal storage retention and recovery](#journal-storage-retention-and-recovery)

---

## Logging architecture and syslog fundamentals

### 108.2.01 — How can a system log message reach a file under /var/log?

<details>
<summary>Show answer</summary>

**Answer:** Application → logging socket or journal → rsyslog input → filter and action → log file → logrotate.

**Explanation:** On many systemd systems journald receives local messages first. Other inputs, including remote syslog, may enter rsyslog directly.

</details>

### 108.2.02 — How do systemd-journald and rsyslog differ?

<details>
<summary>Show answer</summary>

**Answer:** Journald collects structured records in binary journal files; rsyslog routes messages to destinations such as text files or remote servers.

**Explanation:** Journald can be queried with `journalctl`. Rsyslog is optional and its inputs, outputs and formats are configurable.

</details>

### 108.2.03 — What are a syslog facility and priority?

<details>
<summary>Show answer</summary>

**Answer:** Facility identifies the message category; priority (severity) indicates urgency.

**Explanation:** A traditional selector is `facility.priority`, for example `mail.err`.

</details>

### 108.2.04 — What are the eight syslog severity levels in numeric order?

<details>
<summary>Show answer</summary>

**Answer:** `0 emerg`, `1 alert`, `2 crit`, `3 err`, `4 warning`, `5 notice`, `6 info`, `7 debug`.

**Explanation:** Lower numbers mean greater severity. `warn`, `error` and `panic` are historical aliases.

</details>

### 108.2.05 — What are syslog, rsyslog and syslog-ng?

<details>
<summary>Show answer</summary>

**Answer:** Syslog is a logging protocol and traditional logging system; rsyslog and syslog-ng are logging implementations.

**Explanation:** LPIC-1 requires basic rsyslog configuration and awareness of the alternatives.

</details>

### 108.2.06 — How can rsyslog receive messages from systemd-journald?

<details>
<summary>Show answer</summary>

**Answer:** Through syslog socket forwarding (`ForwardToSyslog=yes` and a compatible input such as `imuxsock`), or by reading journal records with `imjournal`.

**Explanation:** The configuration determines the path. `Storage=none` prevents journal-based retrieval but does not disable forwarding. Avoid duplicate ingestion.

</details>

### 108.2.07 — What is /dev/log?

<details>
<summary>Show answer</summary>

**Answer:** The local Unix-domain syslog socket, commonly connected to journald on systemd systems.

**Explanation:** Applications and `logger` can send messages to it. `/dev/kmsg` exposes the kernel log interface.

</details>

### 108.2.08 — Which standard syslog facilities should you recognize?

<details>
<summary>Show answer</summary>

**Answer:** `kern`, `user`, `mail`, `daemon`, `auth`, `authpriv`, `syslog`, `lpr`, `news`, `uucp`, `cron`, `local0` through `local7`.

**Explanation:** The local facilities are available for site-specific applications; facility labels are not proof of the sender's identity.

</details>


---

## Rsyslog selectors and local logging

### 108.2.09 — Which messages match mail.err?

<details>
<summary>Show answer</summary>

**Answer:** Mail-facility messages at severity `err` or more severe: `err`, `crit`, `alert`, `emerg`.

**Explanation:** A plain priority selector includes lower severity numbers.

</details>

### 108.2.10 — How do you select only mail messages with severity err?

<details>
<summary>Show answer</summary>

**Answer:** `mail.=err`

**Explanation:** The equals sign requests an exact severity instead of the usual threshold.

</details>

### 108.2.11 — How do you select all messages except auth and authpriv?

<details>
<summary>Show answer</summary>

**Answer:** `*.*;auth,authpriv.none`

**Explanation:** `*` matches all; `,` groups facilities; `;` separates selectors; `.none` excludes the facilities.

</details>

### 108.2.12 — What does a leading minus sign in a legacy rsyslog file action mean?

<details>
<summary>Show answer</summary>

**Answer:** In `-/var/log/syslog`, the minus requests no synchronous disk flush for that action.

**Explanation:** This can improve performance at the cost of possible loss of buffered messages. Modern rsyslog normally has file synchronization disabled by default; omitting the minus does not guarantee synchronous writes.

</details>

### 108.2.13 — Where is rsyslog configured?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/rsyslog.conf` and included snippets such as `/etc/rsyslog.d/*.conf`.

**Explanation:** Includes may use legacy `$IncludeConfig` or modern `include()` syntax.

</details>

### 108.2.14 — How do you write a message to the system log from the shell?

<details>
<summary>Show answer</summary>

**Answer:** `logger "Backup completed"`

**Explanation:** The default facility/severity is typically `user.notice`. The resulting destination depends on logging rules.

</details>

### 108.2.15 — How do you send a warning using facility local0?

<details>
<summary>Show answer</summary>

**Answer:** `logger -p local0.warning "Disk almost full"`

**Explanation:** `-p` accepts a facility and severity. Useful for testing a new filter rule.

</details>

### 108.2.16 — What does logger -t backup "Message" do?

<details>
<summary>Show answer</summary>

**Answer:** Sets the syslog tag to `backup`.

**Explanation:** Combine with a priority: `logger -t backup -p local0.info 'Backup started'`.

</details>

### 108.2.17 — How do you apply changes to rsyslog configuration?

<details>
<summary>Show answer</summary>

**Answer:** Validate with `sudo rsyslogd -N1`, then `sudo systemctl restart rsyslog`.

**Explanation:** Check `systemctl status rsyslog` and `journalctl -u rsyslog` for errors; test a known selector with `logger`.

</details>

### 108.2.18 — Where are general system messages commonly stored?

<details>
<summary>Show answer</summary>

**Answer:** Debian-family: `/var/log/syslog`; RHEL-family: `/var/log/messages`.

**Explanation:** These are conventional rsyslog destinations, not guaranteed files. Journal-only systems may have neither.

</details>

### 108.2.19 — Where are authentication and sudo messages commonly stored?

<details>
<summary>Show answer</summary>

**Answer:** Debian-family: `/var/log/auth.log`; RHEL-family: `/var/log/secure`.

**Explanation:** Example rule: `auth,authpriv.* /var/log/auth.log`. Actual contents depend on configuration.

</details>

### 108.2.20 — How do you route local0 warnings and more severe messages to a dedicated file?

<details>
<summary>Show answer</summary>

**Answer:** Add `local0.warning /var/log/backup.log` to an included rsyslog configuration file.

**Explanation:** Validate, restart and test with `logger -p local0.warning -t backup 'Test'`. A matching rule does not automatically prevent other rules from also processing the message.

</details>


---

## Centralized logging and transport

### 108.2.21 — How do @host and @@host differ in legacy rsyslog forwarding?

<details>
<summary>Show answer</summary>

**Answer:** `@host` sends via UDP; `@@host` sends via TCP. The usual destination port is 514.

**Explanation:** TCP improves transport reliability but does not guarantee durable storage, confidentiality or application-level delivery. Neither form alone enables encryption.

</details>

### 108.2.22 — How do you forward all syslog messages to logserver over TCP port 514?

<details>
<summary>Show answer</summary>

**Answer:** `*.* @@logserver:514`

**Explanation:** UDP equivalent: `*.* @logserver:514`. The receiver must listen on the matching protocol and port.

</details>

### 108.2.23 — How do you enable TCP reception on a central rsyslog server?

<details>
<summary>Show answer</summary>

**Answer:** Add the following to the receiver configuration:

```conf
module(load="imtcp")
input(type="imtcp" port="514")
```

**Explanation:** Legacy equivalents: `$ModLoad imtcp` and `$InputTCPServerRun 514`. Validate with `rsyslogd -N1`, restart, restrict the firewall to trusted clients and verify that receiver-side rules store the messages.

</details>

### 108.2.24 — How do you enable UDP reception on a central rsyslog server?

<details>
<summary>Show answer</summary>

**Answer:** Add `module(load="imudp")` and `input(type="imudp" port="514")` on separate lines.

**Explanation:** Legacy equivalents: `$ModLoad imudp` and `$UDPServerRun 514`. UDP can lose messages; restrict source networks and test the listener.

</details>

### 108.2.25 — How do you test and troubleshoot centralized logging?

<details>
<summary>Show answer</summary>

**Answer:** On the receiver, inspect listeners with `ss -lntup`; on a client, send `logger -p local0.warning -t logtest 'Test message'`.

**Explanation:** Verify client forwarding rules, firewall, receiver input and destination file. For sensitive logs prefer authenticated TLS (commonly TCP 6514) and reliable queued forwarding; plain TCP 514 is not TLS.

</details>


---

## Log rotation

### 108.2.26 — How does traditional numbered log rotation work?

<details>
<summary>Show answer</summary>

**Answer:** The current log is renamed to `.1`, older copies advance to `.2`, `.3`, and so on; configured compression and retention are applied.

**Explanation:** A new file is created if configured. `dateext` can use dates instead of numbers. Services may need to reopen their logs.

</details>

### 108.2.27 — What do weekly and rotate 4 mean in logrotate?

<details>
<summary>Show answer</summary>

**Answer:** Rotate eligible logs weekly and retain up to four rotated copies.

**Explanation:** This is not a guaranteed four-week history: size limits, manual rotation and missing runs can affect retention.

</details>

### 108.2.28 — What do compress and delaycompress do?

<details>
<summary>Show answer</summary>

**Answer:** `compress` compresses rotated logs; `delaycompress` postpones compression of the newest rotated copy until the next rotation.

**Explanation:** Useful when a process may still write briefly to the old file.

</details>

### 108.2.29 — Where is logrotate configured?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/logrotate.conf` and typically `/etc/logrotate.d/` for service-specific snippets.

**Explanation:** The main file usually includes the directory. Settings in a log-specific block override applicable global defaults.

</details>

### 108.2.30 — Why might logrotate need a postrotate script?

<details>
<summary>Show answer</summary>

**Answer:** To signal or reload the service so it reopens its log file after rotation.

**Explanation:** A process can continue writing to a renamed inode. `postrotate ... endscript` defines the action; `sharedscripts` runs it once per matching block instead of once per rotated file.

</details>

### 108.2.31 — What do missingok and notifempty do?

<details>
<summary>Show answer</summary>

**Answer:** `missingok` ignores missing logs; `notifempty` skips empty logs.

**Explanation:** Both are common in service-specific rotation rules.

</details>

### 108.2.32 — What does a basic logrotate stanza look like?

<details>
<summary>Show answer</summary>

**Answer:** 
```conf
/var/log/backup.log {
    weekly
    rotate 4
    compress
    delaycompress
    missingok
    notifempty
    create 0640 root root
}
```

**Explanation:** Adjust owner, group and mode for the writer and readers. A continuously running writer may need an appropriate `postrotate` action to reopen the new file.

</details>

### 108.2.33 — How do you safely validate or force logrotate?

<details>
<summary>Show answer</summary>

**Answer:** `sudo logrotate -d /etc/logrotate.conf` for a dry run; `sudo logrotate -f /etc/logrotate.conf` forces rotation.

**Explanation:** `-v` enables verbose output. Unlike `-d`, `-f` can change files and retention. Use force only when intentional.

</details>


---

## Querying and writing the systemd journal

### 108.2.34 — How do you show logs from the current boot?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl -b`

**Explanation:** Equivalent: `journalctl --boot=0`.

</details>

### 108.2.35 — How do you inspect the previous boot?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl -b -1`

**Explanation:** `journalctl --list-boots` lists available boots. Previous records must still exist, usually in persistent storage.

</details>

### 108.2.36 — How do you filter journal messages by severity?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl -p err` (equivalent to `journalctl -p 3`).

**Explanation:** Includes errors and more severe records. Use `-p err..err` for exactly err.

</details>

### 108.2.37 — How do you view logs for the SSH service?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl -u ssh.service`

**Explanation:** RHEL-family systems commonly use `sshd.service`. Combine `-u` with `-b`, priority and time filters.

</details>

### 108.2.38 — How do you filter journal entries by time?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl --since today`

**Explanation:** Example: `journalctl --since '2026-12-04 09:00' --until '2026-12-04 10:00'`. Relative times such as `1 hour ago` also work.

</details>

### 108.2.39 — How do you follow new journal entries live?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl -f`

**Explanation:** `-n 20` shows the last 20 entries, `-r` reverses order, `-k` selects kernel messages; Ctrl+C stops following.

</details>

### 108.2.40 — Who can read the entire system journal?

<details>
<summary>Show answer</summary>

**Answer:** Root and members of `systemd-journal`; distributions may also grant access to groups such as `adm` or `wheel`.

**Explanation:** Permissions and ACLs determine access. Users may see their own journal where per-user journals exist; not every configuration provides these.

</details>

### 108.2.41 — How do you send text to the journal with systemd-cat?

<details>
<summary>Show answer</summary>

**Answer:** `echo 'Backup started' | systemd-cat -t backup -p info`

**Explanation:** `-t` specifies the identifier and `-p` the priority. Default severity is info for standard input/output.

</details>

### 108.2.42 — What is the difference between systemd-cat df -h / and systemd-cat "Text"?

<details>
<summary>Show answer</summary>

**Answer:** The first runs `df` and captures its output; the second tries to execute a command named `Text`.

**Explanation:** For literal text use a pipe or `logger 'Text'`. A command's stdout and stderr can be captured with systemd-cat.

</details>

### 108.2.43 — How do you combine journal filters and select a structured field?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl -b -u ssh.service -p warning --since today` combines filters; `journalctl SYSLOG_IDENTIFIER=backup` matches a journal field.

**Explanation:** Use `journalctl -o json` for structured output or `--utc` for cross-host time correlation.

</details>


---

## Journal storage retention and recovery

### 108.2.44 — Which Storage modes are available in journald.conf?

<details>
<summary>Show answer</summary>

**Answer:** `volatile` (runtime storage), `persistent` (prefer disk), `auto` (persistent if the directory exists), `none` (no storage).

**Explanation:** Configure `[Journal]` in `/etc/systemd/journald.conf` or a drop-in under `/etc/systemd/journald.conf.d/`. Restart `systemd-journald` after edits. Persistent storage may fall back to runtime storage early in boot.

</details>

### 108.2.45 — Where are volatile and persistent journals stored?

<details>
<summary>Show answer</summary>

**Answer:** `/run/log/journal/` is volatile; `/var/log/journal/` is persistent.

**Explanation:** Machine-specific subdirectories are typically named using `/etc/machine-id`.

</details>

### 108.2.46 — How do you make the journal persistent with Storage=auto?

<details>
<summary>Show answer</summary>

**Answer:** Create the persistent directory and flush the journal:

```bash
sudo mkdir -p /var/log/journal
sudo systemd-tmpfiles --create --prefix /var/log/journal
sudo journalctl --flush
```

**Explanation:** Alternatively set `Storage=persistent` and restart journald; check disk availability and effective configuration.

</details>

### 108.2.47 — How do you limit persistent journal usage to around 500 MiB?

<details>
<summary>Show answer</summary>

**Answer:** Set `SystemMaxUse=500M` in `[Journal]`.

**Explanation:** `RuntimeMaxUse=` controls volatile storage. Active files and other retention settings affect the actual space used; the limit is not an exact hard cap.

</details>

### 108.2.48 — How do you check the disk usage of the journal?

<details>
<summary>Show answer</summary>

**Answer:** `journalctl --disk-usage`

**Explanation:** Includes both active and archived journal files.

</details>

### 108.2.49 — How do you remove archived journal files to target 100 MiB?

<details>
<summary>Show answer</summary>

**Answer:** `sudo journalctl --vacuum-size=100M`

**Explanation:** Other options: `--vacuum-time=2weeks`, `--vacuum-files=5`. This deletes historical records; preserve required logs before cleanup.

</details>

### 108.2.50 — How does journal vacuuming differ from SystemMaxUse?

<details>
<summary>Show answer</summary>

**Answer:** Vacuuming is a one-time cleanup of archived files; `SystemMaxUse=` is an ongoing storage policy.

**Explanation:** Active files are not removed by vacuuming. If needed, use `journalctl --rotate --vacuum-size=100M` to archive active files first. Journal files use journald's own rotation, not logrotate.

</details>

### 108.2.51 — How do you read the journal from a filesystem mounted at /mnt in a rescue system?

<details>
<summary>Show answer</summary>

**Answer:** `sudo journalctl -D /mnt/var/log/journal`

**Explanation:** `-D` selects another journal directory; `--file` selects a specific journal file. The default query reads the current system's journals, not an arbitrary mounted filesystem. `-e` jumps to the end.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/108-2_SYSTEM_LOGGING.md#1082--system-logging)
