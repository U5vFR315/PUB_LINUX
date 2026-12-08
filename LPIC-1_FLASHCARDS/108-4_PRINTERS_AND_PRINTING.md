# 108.4 — Manage printers and printing

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 2 | **Flashcards:** 30

## Contents

- [CUPS architecture and configuration](#cups-architecture-and-configuration)
- [Submitting and managing print jobs](#submitting-and-managing-print-jobs)
- [Printer administration and troubleshooting](#printer-administration-and-troubleshooting)

---

## CUPS architecture and configuration

### 108.4.01 — What is the typical CUPS print job workflow?

<details>
<summary>Show answer</summary>

**Answer:** Client (`lpr` or `lp`) → CUPS scheduler → queue → optional filters → backend or IPP transport → printer.

**Explanation:** Filters transform the document into a suitable format; backends deliver it. Driverless printing may simplify this pipeline.

</details>

### 108.4.02 — What are CUPS, cupsd and cups.service?

<details>
<summary>Show answer</summary>

**Answer:** CUPS (Common UNIX Printing System) is the printing system; `cupsd` is the scheduler daemon; `cups.service` is a common systemd unit name.

**Explanation:** The server package is often named `cups`. Check with `systemctl status cups`.

</details>

### 108.4.03 — Where is CUPS configuration stored?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/cups/`

**Explanation:** Common files in CUPS 2.x include `cupsd.conf`, `printers.conf`, `cups-files.conf`, `client.conf` and legacy PPDs in `ppd/`.

</details>

### 108.4.04 — Which CUPS configuration file can you edit directly, and which should be managed through tools?

<details>
<summary>Show answer</summary>

**Answer:** Edit `cupsd.conf` for scheduler settings; manage `printers.conf` through `lpadmin` or the web interface.

**Explanation:** CUPS maintains printer and class configuration internally. Validate changes with `sudo cupsd -t`, then restart the service if required.

</details>

### 108.4.05 — How do you access the local CUPS web interface?

<details>
<summary>Show answer</summary>

**Answer:** `http://localhost:631`

**Explanation:** IPP (Internet Printing Protocol) uses TCP port 631 by default. Web administration and remote access depend on the scheduler's configuration and authorization policy.

</details>

### 108.4.06 — Where do you look for CUPS errors?

<details>
<summary>Show answer</summary>

**Answer:** `/var/log/cups/error_log` or the journal (`journalctl -u cups`).

**Explanation:** Traditional CUPS log files include `access_log` and `page_log`. `LogLevel` controls verbosity; actual logging destinations are configurable.

</details>

### 108.4.23 — What is a PPD file?

<details>
<summary>Show answer</summary>

**Answer:** PostScript Printer Description: describes a printer's capabilities and supported options for traditional drivers.

**Explanation:** Common location: `/etc/cups/ppd/`. PPD-based drivers are legacy; modern IPP Everywhere queues discover capabilities via IPP.

</details>

### 108.4.28 — Which Debian package provides the Berkeley-compatible print commands?

<details>
<summary>Show answer</summary>

**Answer:** `sudo apt install cups-bsd`

**Explanation:** The package names vary by distribution; RHEL-family distributions commonly provide client tools in `cups-client`. Administrative privileges also depend on CUPS policy and configured groups.

</details>

### 108.4.29 — Which commands are Berkeley/LPD-compatible and which are System V-style?

<details>
<summary>Show answer</summary>

**Answer:** Berkeley: `lpr`, `lpq`, `lprm`, `lpc`. System V: `lp`, `lpstat`, `cancel`, `lpadmin`, `lpmove`.

**Explanation:** CUPS implements these interfaces; using `lpr` does not mean that a legacy LPD daemon or port 515 is in use.

</details>


---

## Submitting and managing print jobs

### 108.4.07 — How do you print a file using the default queue?

<details>
<summary>Show answer</summary>

**Answer:** `lpr report.txt` or `lp report.txt`.

**Explanation:** `lp` normally reports the job ID; `lpr` normally produces no output on success.

</details>

### 108.4.08 — How do you print to a specific queue named WAREHOUSE using lpr or lp?

<details>
<summary>Show answer</summary>

**Answer:** `lpr -P WAREHOUSE report.txt` or `lp -d WAREHOUSE report.txt`.

**Explanation:** Case matters for the options: `lpr -P` versus `lp -d`.

</details>

### 108.4.10 — How do you request two printed copies?

<details>
<summary>Show answer</summary>

**Answer:** `lpr -#2 report.txt` or `lp -n 2 report.txt`.

**Explanation:** Both create a print job with a requested copy count.

</details>

### 108.4.11 — How is a CUPS job identifier represented?

<details>
<summary>Show answer</summary>

**Answer:** Destination name plus a numeric job ID, e.g. `OFFICE-7`.

**Explanation:** `cancel` accepts the full identifier; `lprm` commonly accepts the numeric ID. Moving a job can change the destination component.

</details>

### 108.4.12 — How do you inspect a print queue with lpq?

<details>
<summary>Show answer</summary>

**Answer:** `lpq` for the default queue; `lpq -P WAREHOUSE` for a selected queue; `lpq -a` for all queues.

**Explanation:** Output normally includes rank, owner, job number, filename and size. Visibility depends on authorization policy.

</details>

### 108.4.13 — What does active mean in the Rank column of lpq?

<details>
<summary>Show answer</summary>

**Answer:** The job is being processed; numbered ranks are waiting jobs.

**Explanation:** Processing does not prove that physical pages have been printed. Check destination status and logs for errors.

</details>

### 108.4.14 — What does lpstat display, and how do you select different status views?

<details>
<summary>Show answer</summary>

**Answer:** Without options it shows active jobs for the current user. `-o` lists pending jobs, `-p` printers, `-d` the default, `-v` device URIs, `-a` accepting status.

**Explanation:** `lpstat -t` gives a broad scheduler, printer and queue status summary; `lpstat -r` checks the scheduler.

</details>

### 108.4.16 — How do you cancel print job number 7 using lprm?

<details>
<summary>Show answer</summary>

**Answer:** `lprm 7`

**Explanation:** Use `-P WAREHOUSE` when a specific destination is required. Cancellation rights depend on ownership and scheduler policy.

</details>

### 108.4.17 — How do you cancel the job OFFICE-7 using System V syntax?

<details>
<summary>Show answer</summary>

**Answer:** `cancel OFFICE-7`

**Explanation:** CUPS also accepts a numeric job ID. Use the full identifier when possible to avoid ambiguity.

</details>

### 108.4.18 — What does lprm - do, and why should you use it carefully?

<details>
<summary>Show answer</summary>

**Answer:** Requests cancellation of all jobs in its applicable scope, optionally restricted with `-P destination`.

**Explanation:** Bulk cancellation is subject to server authorization; it is not guaranteed to cancel every job for every user. Prefer targeting the intended job or queue explicitly.

</details>

### 108.4.19 — How do you move job WAREHOUSE-2 to queue OFFICE?

<details>
<summary>Show answer</summary>

**Answer:** `lpmove WAREHOUSE-2 OFFICE`

**Explanation:** May require administrative authorization depending on policy. Check the new destination using `lpstat -o`.

</details>

### 108.4.30 — How do you hold and release an existing CUPS job?

<details>
<summary>Show answer</summary>

**Answer:** `lp -i OFFICE-7 -H hold` and `lp -i OFFICE-7 -H resume`.

**Explanation:** Holding a job affects that job, not the entire printer queue. Availability depends on server support and permissions.

</details>

### 108.4.31 — How do you print double-sided or select pages?

<details>
<summary>Show answer</summary>

**Answer:** `lp -d OFFICE -o sides=two-sided-long-edge -P 1-3 report.pdf`

**Explanation:** CUPS `lp -P` selects pages; `lpr -P` selects a printer. Supported options depend on the device; `lpoptions -p OFFICE -l` lists options.

</details>


---

## Printer administration and troubleshooting

### 108.4.20 — How do you add and enable an IPP Everywhere queue?

<details>
<summary>Show answer</summary>

**Answer:** `sudo lpadmin -p COLOR -E -v ipp://192.0.2.41/ipp/print -m everywhere`

**Explanation:** Replace the example URI with the real device. `-E` after `-p` enables and accepts jobs; before `-p`, `-d` or `-x` it requests encryption for the scheduler connection. `-m everywhere` queries a compatible IPP printer.

</details>

### 108.4.21 — How do you remove a configured print queue?

<details>
<summary>Show answer</summary>

**Answer:** `sudo lpadmin -x COLOR`

**Explanation:** Removing a destination can cancel pending jobs and abort printing. It does not merely remove one print job.

</details>

### 108.4.22 — What is the device URI of a print queue?

<details>
<summary>Show answer</summary>

**Answer:** The address and transport used to reach the printer, e.g. `ipp://`, `ipps://`, `socket://` or `usb://`.

**Explanation:** `lpstat -v` shows configured URIs; `lpinfo -v` lists available devices in CUPS 2.x. Raw socket printing commonly uses TCP 9100.

</details>

### 108.4.24 — How do you set a personal default printer versus a server default?

<details>
<summary>Show answer</summary>

**Answer:** Personal: `lpoptions -d WAREHOUSE`. Server: `sudo lpadmin -d WAREHOUSE`.

**Explanation:** Personal options are commonly stored in `~/.cups/lpoptions`; `lpstat -d` reports the effective default. Root's `lpoptions` settings are system-wide client defaults, not the same as the scheduler default.

</details>

### 108.4.25 — What is the difference between rejecting jobs and disabling printing?

<details>
<summary>Show answer</summary>

**Answer:** `cupsreject OFFICE` refuses new jobs; `cupsdisable OFFICE` stops processing queued jobs.

**Explanation:** Reverse the operations with `cupsaccept OFFICE` and `cupsenable OFFICE`. These are independent states; administrative authorization is required.

</details>

### 108.4.27 — What is a practical troubleshooting sequence when a printer does not print?

<details>
<summary>Show answer</summary>

**Answer:** Check `systemctl status cups` → `lpstat -t` → `lpq -P OFFICE` → device URI and connectivity → CUPS error log or journal.

**Explanation:** Distinguish a stopped scheduler, a disabled or rejecting queue, a held job, an unreachable printer and a filter failure. Validate scheduler config using `cupsd -t`.

</details>

### 108.4.32 — How do you query or submit jobs to a remote CUPS server?

<details>
<summary>Show answer</summary>

**Answer:** `lpstat -h printserver:631 -t` or `lp -h printserver:631 -d OFFICE report.pdf`.

**Explanation:** The `-h` option selects the scheduler; `-E` requests encryption. System-wide client settings may use `ServerName` in `/etc/cups/client.conf`.

</details>

### 108.4.33 — Where are CUPS queued job files stored?

<details>
<summary>Show answer</summary>

**Answer:** Typically `/var/spool/cups/` in CUPS 2.x.

**Explanation:** Use queue commands rather than manually deleting spool files. Print jobs may contain confidential documents; restrict access to spool data and printer administration.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/108-4_PRINTERS_AND_PRINTING.md#1084--manage-printers-and-printing)
