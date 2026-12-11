# 108.3 — Mail Transfer Agent (MTA) basics

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 3 | **Flashcards:** 29

## Contents

- [Mail architecture and MTA fundamentals](#mail-architecture-and-mta-fundamentals)
- [Sending and reading local mail](#sending-and-reading-local-mail)
- [Queues and delivery diagnostics](#queues-and-delivery-diagnostics)
- [System aliases and user forwarding](#system-aliases-and-user-forwarding)

---

## Mail architecture and MTA fundamentals

### 108.3.01 — What is the typical path of a mail message from submission to delivery?

<details>
<summary>Show answer</summary>

**Answer:** MUA → local submission interface or SMTP → MTA queue → remote MTA or local delivery agent → recipient mailbox.

**Explanation:** For local delivery, aliases and then per-user forwarding may redirect the message. The exact route depends on the MTA and its configuration.

</details>

### 108.3.02 — How do MTA and MUA differ?

<details>
<summary>Show answer</summary>

**Answer:** A Mail Transfer Agent accepts and transports mail; a Mail User Agent lets users compose and read messages.

**Explanation:** Examples: Postfix is an MTA; `mail` and Thunderbird are MUAs. A Mail Delivery Agent (MDA) performs final mailbox delivery.

</details>

### 108.3.03 — Which three MTAs does LPIC-1 require you to recognize?

<details>
<summary>Show answer</summary>

**Answer:** Postfix, Sendmail and Exim.

**Explanation:** Detailed MTA configuration is outside this objective. Know their basic purpose and common Sendmail-compatible commands.

</details>

### 108.3.04 — What is the Sendmail compatibility interface?

<details>
<summary>Show answer</summary>

**Answer:** Compatible commands such as `/usr/sbin/sendmail`, `mailq` and `newaliases` supplied by common MTAs.

**Explanation:** The installed MTA may be Postfix or Exim even though the submission executable is named `sendmail`. Behavior and supported options can vary.

</details>

### 108.3.05 — Which protocol and port are used for mail transfer between MTAs?

<details>
<summary>Show answer</summary>

**Answer:** SMTP over TCP port 25.

**Explanation:** Client message submission commonly uses TCP 587 (submission) or TCP 465 (implicit TLS). SMTP is not a mailbox retrieval protocol.

</details>

### 108.3.06 — Which MTAs are commonly associated with Debian and RHEL systems?

<details>
<summary>Show answer</summary>

**Answer:** Debian commonly uses Exim (`exim4`); RHEL commonly uses Postfix.

**Explanation:** Minimal installations may have no MTA. A traditional `mail` client may require a local submission interface, although some clients support remote SMTP directly.

</details>

### 108.3.07 — How do SMTP, POP3 and IMAP differ?

<details>
<summary>Show answer</summary>

**Answer:** SMTP transports mail; POP3 retrieves messages; IMAP accesses and synchronizes a remote mailbox.

**Explanation:** Common TCP ports: SMTP 25, POP3 110 or 995 with implicit TLS, IMAP 143 or 993 with implicit TLS. More networking details belong to 109.1.

</details>


---

## Sending and reading local mail

### 108.3.08 — How do you send a short message with subject Backup to local user anna?

<details>
<summary>Show answer</summary>

**Answer:** `echo 'Backup completed.' | mail -s 'Backup' anna`

**Explanation:** `-s` sets the subject; the message body is read from standard input. A working mail submission and delivery setup is required.

</details>

### 108.3.09 — How do you finish typing the body of an interactive mail message?

<details>
<summary>Show answer</summary>

**Answer:** Press Ctrl+D at the start of a line to signal end of input.

**Explanation:** Some mail implementations also accept a line containing only a dot or prompt for Cc. Behavior varies with client configuration.

</details>

### 108.3.10 — What does mail without a recipient do?

<details>
<summary>Show answer</summary>

**Answer:** Typically opens the invoking user's mailbox for reading.

**Explanation:** Select a message by number; `q` quits. Moving read messages to `~/mbox` depends on the mail client and settings.

</details>

### 108.3.11 — How do you submit a message directly through sendmail?

<details>
<summary>Show answer</summary>

**Answer:** `sendmail anna < message.txt`

**Explanation:** The input contains RFC-style headers such as `Subject: Backup`, a blank line and the message body. The command-line address is an envelope recipient. A terminating dot may be recognized depending on options.

</details>

### 108.3.12 — How do you send a message using recipient headers instead of a command-line recipient?

<details>
<summary>Show answer</summary>

**Answer:** `sendmail -t -i < message.txt`

**Explanation:** `-t` reads recipients from message headers such as `To:`. `-i` prevents a lone dot from terminating input. Verify the supported compatibility options for the installed MTA.

</details>


---

## Queues and delivery diagnostics

### 108.3.13 — How do you inspect pending mail in the MTA queue?

<details>
<summary>Show answer</summary>

**Answer:** `mailq`

**Explanation:** Typical output includes queue ID, sender, recipient and delivery failure reason. Access depends on the MTA's policy.

</details>

### 108.3.14 — Which sendmail command is equivalent to mailq?

<details>
<summary>Show answer</summary>

**Answer:** `sendmail -bp`

**Explanation:** The compatibility option prints the mail queue; `-bi` initializes aliases instead.

</details>

### 108.3.15 — What is the difference between the mail queue and a mailbox?

<details>
<summary>Show answer</summary>

**Answer:** The queue contains messages awaiting processing or delivery; a mailbox contains delivered messages.

**Explanation:** A queued message can be deferred, active or held; its presence is not proof of delivery to the intended recipient.

</details>

### 108.3.16 — Where is a traditional local mbox mailbox for user anna stored?

<details>
<summary>Show answer</summary>

**Answer:** `/var/mail/anna`

**Explanation:** Some distributions use `/var/spool/mail/anna` or a symlink between the locations. Maildir and other mailbox layouts are also possible.

</details>

### 108.3.17 — Why might a message remain queued?

<details>
<summary>Show answer</summary>

**Answer:** A temporary delivery failure, such as DNS trouble, a refused connection or a remote server returning a temporary SMTP error.

**Explanation:** The MTA normally retries deferred messages until its configured queue lifetime expires. Inspect queue output and logs; permanent failures can result in a bounce.

</details>

### 108.3.18 — How do you request immediate processing of a pending mail queue?

<details>
<summary>Show answer</summary>

**Answer:** `sudo sendmail -q` (where supported).

**Explanation:** Postfix also supports `sudo postfix flush`. A queue run does not guarantee delivery, and repeatedly forcing a failing queue is not a fix.

</details>

### 108.3.19 — How do you troubleshoot local mail delivery without changing the MTA configuration?

<details>
<summary>Show answer</summary>

**Answer:** Check the installed MTA and its service status, run `mailq`, then inspect its journal or mail log.

**Explanation:** Common paths: `/var/log/mail.log` on Debian-family and `/var/log/maillog` on RHEL-family systems. Use `journalctl -u postfix` for Postfix when applicable. Check the recipient, aliases and forwarding rules.

</details>


---

## System aliases and user forwarding

### 108.3.20 — Where are traditional system-wide mail aliases configured?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/aliases`

**Explanation:** Typical syntax: `alias: recipient1, recipient2`. The actual alias source is configurable.

</details>

### 108.3.21 — What command is normally required after editing /etc/aliases?

<details>
<summary>Show answer</summary>

**Answer:** `sudo newaliases`

**Explanation:** Postfix and Sendmail commonly rebuild an indexed alias database. Some Exim configurations read the text file directly.

</details>

### 108.3.22 — Which sendmail command rebuilds the alias database?

<details>
<summary>Show answer</summary>

**Answer:** `sudo sendmail -bi`

**Explanation:** Equivalent to `newaliases` in common compatibility interfaces.

</details>

### 108.3.23 — How do you redirect local postmaster mail to root?

<details>
<summary>Show answer</summary>

**Answer:** Add `postmaster: root` to `/etc/aliases`, then run `sudo newaliases`.

**Explanation:** This changes the destination of local mail; no separate postmaster mailbox is necessary.

</details>

### 108.3.24 — How do you create one alias that delivers to two local users?

<details>
<summary>Show answer</summary>

**Answer:** Add `backup: anna, ben` to `/etc/aliases`, then run `sudo newaliases`.

**Explanation:** Mail for `backup` is expanded to both recipients. Separate destinations with commas.

</details>

### 108.3.25 — What destinations can a traditional mail alias contain?

<details>
<summary>Show answer</summary>

**Answer:** Local users, external email addresses, other aliases and, where permitted, files or commands.

**Explanation:** Example: `admins: anna, ben@example.org`. File and command delivery are security-sensitive and MTA-policy dependent; `/dev/null` discards mail if allowed.

</details>

### 108.3.26 — Which file enables per-user mail forwarding?

<details>
<summary>Show answer</summary>

**Answer:** `~/.forward`

**Explanation:** For a simple forward, place `ben@example.org` in the file. The MTA must support and permit local forwarding, and file ownership and permissions must satisfy its checks.

</details>

### 108.3.27 — How do /etc/aliases and ~/.forward differ?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/aliases` is system-wide, uses `alias: destination`, and usually requires `newaliases`; `~/.forward` is per-user, lists destinations and normally takes effect on subsequent delivery without rebuilding an alias database.

**Explanation:** For traditional local delivery, aliases are expanded before `.forward`. Removing `.forward` normally restores default local delivery, unless other rules apply.

</details>

### 108.3.28 — Why can newaliases be unnecessary with some Exim installations?

<details>
<summary>Show answer</summary>

**Answer:** Exim may use a direct text-file lookup for `/etc/aliases`, rather than a separately compiled alias database.

**Explanation:** This depends on its router configuration. For the standard exam workflow, remember to run `newaliases` after editing aliases.

</details>

### 108.3.29 — How do you forward root's administrative mail to a monitored account?

<details>
<summary>Show answer</summary>

**Answer:** Add `root: admin` (or an authorized external address) to `/etc/aliases`, then run `sudo newaliases` and test delivery.

**Explanation:** Useful for cron reports and service alerts. Avoid forwarding sensitive operational mail to unauthorized recipients and check for forwarding loops.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/108-3_MAIL_TRANSFER_AGENTS.md#1083--mail-transfer-agent-mta-basics)
