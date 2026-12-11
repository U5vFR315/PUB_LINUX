# 107.3 — Localisation and internationalisation

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 3 | **Flashcards:** 29

## Contents

- [Time zones and system configuration](#time-zones-and-system-configuration)
- [Locale variables and precedence](#locale-variables-and-precedence)
- [Persistent locale configuration](#persistent-locale-configuration)
- [Character encodings and conversion](#character-encodings-and-conversion)

---

## Time zones and system configuration

### 107.3.01 — How does a program determine its local time zone?

<details>
<summary>Show answer</summary>

**Answer:** The `TZ` environment variable overrides the default system zone, normally configured through `/etc/localtime`.

**Explanation:** The system clock represents absolute time; the zone determines its local representation. `/etc/localtime` is usually a symlink to a zoneinfo file, but it can also be a copied file.

</details>

### 107.3.02 — Where is the system time zone database stored?

<details>
<summary>Show answer</summary>

**Answer:** `/usr/share/zoneinfo/`

**Explanation:** Example: `/usr/share/zoneinfo/Europe/Berlin`. The `tzdata` package supplies compiled zone information, including historical offsets and daylight-saving transitions.

</details>

### 107.3.03 — What is `/etc/timezone` and how does it differ from `/etc/localtime`?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/timezone` is a distribution-specific text file containing a zone name; `/etc/localtime` provides the actual system zone data.

**Explanation:** Older Debian systems use `/etc/timezone`; it may be absent on newer installations. Editing the text file alone does not generally change libc's time zone calculations.

</details>

### 107.3.04 — Why use an IANA zone name rather than a fixed UTC offset?

<details>
<summary>Show answer</summary>

**Answer:** A zone such as `Europe/Berlin` includes daylight-saving and historical offset rules.

**Explanation:** Berlin normally uses CET (UTC+1) in winter and CEST (UTC+2) in summer. A fixed offset does not automatically follow seasonal changes.

</details>

### 107.3.05 — How do you show the time in Tokyo for a single command?

<details>
<summary>Show answer</summary>

**Answer:** `TZ=Asia/Tokyo date`

**Explanation:** The assignment affects this invocation, not the system zone. Use `export TZ=Asia/Tokyo` to pass the zone to subsequent child processes; `unset TZ` returns to the system default.

</details>

### 107.3.06 — How do you configure a persistent personal time zone?

<details>
<summary>Show answer</summary>

**Answer:** Add `export TZ=Asia/Tokyo` to the applicable login startup file, such as `~/.profile`.

**Explanation:** Bash reads only the first available readable personal login profile. GUI applications may inherit settings from a different session startup mechanism.

</details>

### 107.3.07 — What does `tzselect` do?

<details>
<summary>Show answer</summary>

**Answer:** Interactively selects a time zone and prints the resulting zone name to standard output.

**Explanation:** It does not configure the system zone. Use its result in `TZ` or `timedatectl set-timezone`.

</details>

### 107.3.08 — What information does `timedatectl` display?

<details>
<summary>Show answer</summary>

**Answer:** Local time, universal time, RTC time, configured zone and time-synchronization status, where available.

**Explanation:** On systemd hosts, `timedatectl status` is equivalent to invoking it without arguments. Setting the zone is not the same as synchronizing the clock.

</details>

### 107.3.09 — How do you set the system time zone to Europe/Berlin?

<details>
<summary>Show answer</summary>

**Answer:** `sudo timedatectl set-timezone Europe/Berlin`

**Explanation:** Updates `/etc/localtime` on systemd systems. The absolute system time is unchanged; the local representation changes. On a non-systemd system, use its supported configuration mechanism or configure the `/etc/localtime` symlink.

</details>

### 107.3.10 — How do you list available system time zones?

<details>
<summary>Show answer</summary>

**Answer:** `timedatectl list-timezones`

**Explanation:** `tzselect` helps select a suitable zone interactively. On systems without timedatectl, inspect `/usr/share/zoneinfo/`.

</details>

### 107.3.11 — How do you display UTC and format a timestamp explicitly?

<details>
<summary>Show answer</summary>

**Answer:** `date -u` shows UTC; `date -u '+%Y-%m-%dT%H:%M:%SZ'` prints an explicit UTC timestamp.

**Explanation:** `date '+%F %T %z'` shows local date, time and numeric offset. Explicit UTC and a stable format help correlate logs from multiple systems.

</details>

---

## Locale variables and precedence

### 107.3.12 — How do you interpret the locale name `de_DE.UTF-8`?

<details>
<summary>Show answer</summary>

**Answer:** German language, Germany territory, UTF-8 character encoding.

**Explanation:** Typical syntax: `language_TERRITORY.codeset@modifier`. The modifier is optional. Locale names and availability vary by implementation.

</details>

### 107.3.13 — What is the purpose of `LANG`?

<details>
<summary>Show answer</summary>

**Answer:** Sets the default locale for categories not overridden by a nonempty `LC_*` or `LC_ALL` value.

**Explanation:** Example: `export LANG=de_DE.UTF-8`. The locale must be available on the system.

</details>

### 107.3.14 — How do you display active locale settings?

<details>
<summary>Show answer</summary>

**Answer:** `locale` (commonly `/usr/bin/locale`).

**Explanation:** It prints LANG, the effective category values and LC_ALL. Quoted category values generally indicate derived settings rather than explicit environment assignments. `locale -a` lists available locales.

</details>

### 107.3.15 — What do the main locale categories control?

<details>
<summary>Show answer</summary>

**Answer:** `LC_TIME`: date/time; `LC_NUMERIC`: nonmonetary numeric formats; `LC_COLLATE`: sorting; `LC_MESSAGES`: message locale; `LC_MONETARY`: currency; `LC_CTYPE`: character classification and encoding.

**Explanation:** GNU systems also provide categories such as `LC_PAPER`. Individual categories can differ from LANG.

</details>

### 107.3.16 — How do you make one `date` invocation use US English formatting?

<details>
<summary>Show answer</summary>

**Answer:** `LC_TIME=en_US.UTF-8 date`

**Explanation:** Requires an installed locale and no nonempty `LC_ALL` overriding it. `LC_TIME` changes formatting, not the time zone; `TZ` changes the time zone.

</details>

### 107.3.17 — What is the locale precedence order?

<details>
<summary>Show answer</summary>

**Answer:** Nonempty `LC_ALL` > the relevant nonempty `LC_*` variable > nonempty `LANG` > implementation default (normally `C` for a standard shell environment).

**Explanation:** `LC_ALL=C LC_TIME=de_DE.UTF-8 date` uses the C locale. Unset LC_ALL to allow per-category settings to take effect.

</details>

### 107.3.18 — Why use `LANG=C` or `LC_ALL=C` in scripts?

<details>
<summary>Show answer</summary>

**Answer:** To reduce locale-dependent output and obtain predictable character classification, collation and numeric formats.

**Explanation:** `LC_ALL=C sort file.txt` overrides all categories. `LANG=C` does not override existing LC variables. C/POSIX does not guarantee identical output across tool versions or remove time-zone differences; it is not a UTF-8 locale.

</details>

### 107.3.19 — What is the difference between internationalization and localization?

<details>
<summary>Show answer</summary>

**Answer:** Internationalization (i18n) makes software adaptable to different languages and regions; localization (l10n) provides the actual translations and regional settings.

**Explanation:** Locale variables choose installed regional conventions; UTF-8 enables representation of many scripts without selecting a language.

</details>

### 107.3.20 — How do you list installed locales and display the active character encoding?

<details>
<summary>Show answer</summary>

**Answer:** `locale -a` lists available locales; `locale charmap` displays the active character map.

**Explanation:** `locale -m` lists available charmaps on glibc systems. Names such as `C.utf8` and `C.UTF-8` can differ by platform; verify before using them.

</details>

### 107.3.21 — What is the GNU gettext `LANGUAGE` variable?

<details>
<summary>Show answer</summary>

**Answer:** A colon-separated preference list for message translations, e.g. `LANGUAGE=de:en`.

**Explanation:** It is a GNU gettext extension rather than a general POSIX locale category. It can affect translated messages in non-C locales, but does not set date, number or character formats. C/POSIX locale disables this translation preference.

</details>

---

## Persistent locale configuration

### 107.3.22 — Which files commonly store system-wide locale settings?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/locale.conf` on systemd-based distributions such as Fedora; `/etc/default/locale` on older Debian-family systems.

**Explanation:** Distribution/version conventions differ. Use the native configuration utility. For a personal login environment, set exported LANG or individual categories in the appropriate profile; do not put LC_ALL in systemd's locale.conf.

</details>

### 107.3.23 — How do you configure the default system locale with localectl?

<details>
<summary>Show answer</summary>

**Answer:** `sudo localectl set-locale LANG=de_DE.UTF-8`

**Explanation:** `localectl status` displays the settings; `localectl list-locales` lists available locales. The new setting generally applies to new sessions, not all running programs. The requested locale must exist.

</details>

### 107.3.24 — How do you generate a missing locale on Linux?

<details>
<summary>Show answer</summary>

**Answer:** On Debian, enable the desired entry in `/etc/locale.gen` and run `sudo locale-gen`; `sudo dpkg-reconfigure locales` provides an interactive alternative.

**Explanation:** On glibc systems with locale source data installed, `sudo localedef -i de_DE -f UTF-8 de_DE.UTF-8` generates it. Some distributions provide language packs instead. Verify using `locale -a`.

</details>

---

## Character encodings and conversion

### 107.3.25 — How do ASCII, ISO-8859-1 and UTF-8 differ?

<details>
<summary>Show answer</summary>

**Answer:** ASCII represents 128 code values in 7 bits; ISO-8859-1 is a single-byte Western European encoding with 256 code positions; UTF-8 represents Unicode scalar values in one to four bytes.

**Explanation:** ASCII bytes retain their meaning in UTF-8. For example, U+00FC (u with diaeresis) is byte FC in ISO-8859-1 and bytes C3 BC in UTF-8. ISO-8859 is a family, not a single encoding.

</details>

### 107.3.26 — What is the difference between Unicode and UTF-8?

<details>
<summary>Show answer</summary>

**Answer:** Unicode defines code points and character properties; UTF-8 encodes Unicode scalar values as byte sequences.

**Explanation:** UTF-16 and UTF-32 are other encodings. A visible grapheme can consist of multiple code points; one displayed character is not necessarily one byte or one code point.

</details>

### 107.3.27 — How do you convert a Latin-1 text file to UTF-8?

<details>
<summary>Show answer</summary>

**Answer:** `iconv -f ISO-8859-1 -t UTF-8 old.txt > new.txt`

**Explanation:** `-f` specifies source encoding; `-t` specifies target. `-o new.txt` is an alternative on GNU iconv. Use different input and output paths; redirection to the original file truncates it before conversion.

</details>

### 107.3.28 — How do you list encodings supported by iconv?

<details>
<summary>Show answer</summary>

**Answer:** `iconv -l` or `iconv --list` on GNU iconv.

**Explanation:** The supported names depend on the implementation. Confirm the source encoding before converting; iconv does not reliably autodetect it.

</details>

### 107.3.29 — What happens when UTF-8 text contains characters that cannot be represented in ASCII?

<details>
<summary>Show answer</summary>

**Answer:** A normal `iconv -f UTF-8 -t ASCII file` conversion fails at the unrepresentable character; earlier output may already have been written.

**Explanation:** GNU iconv supports `ASCII//TRANSLIT` for approximate transliteration and `-c` to discard unconvertible input characters. Both can lose information; inspect the result and exit status.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/107-3_LOCALIZATION_AND_INTERNATIONALIZATION.md#1073--localisation-and-internationalisation)
