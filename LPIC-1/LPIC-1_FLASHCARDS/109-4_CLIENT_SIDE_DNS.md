# 109.4 — Configure client side DNS

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 2 | **Flashcards:** 33

## Contents

- [Name resolution and NSS configuration](#name-resolution-and-nss-configuration)
- [Resolver configuration](#resolver-configuration)
- [DNS query tools and records](#dns-query-tools-and-records)
- [Systemd-resolved and DNS troubleshooting](#systemd-resolved-and-dns-troubleshooting)

---

## Name resolution and NSS configuration

### 109.4.01 — How does a typical glibc application resolve a hostname with `hosts: files dns`?

<details>
<summary>Show answer</summary>

**Answer:** Application calls the system resolver → NSS reads `/etc/nsswitch.conf` → checks `/etc/hosts` → if needed, DNS using `/etc/resolv.conf`.

**Explanation:** Other NSS sources or applications with their own resolver may follow different paths. A successful files lookup normally stops the search.

</details>

### 109.4.02 — How do `getent hosts NAME` and `host NAME` differ?

<details>
<summary>Show answer</summary>

**Answer:** `getent hosts` uses NSS; `host` and `dig` issue DNS queries.

**Explanation:** DNS tools do not directly consult `/etc/hosts`, but a local DNS stub can synthesize answers from it. Compare against a known upstream DNS server when isolating a discrepancy.

</details>

### 109.4.03 — What are `/etc/hosts`, `/etc/resolv.conf` and `/etc/nsswitch.conf` used for?

<details>
<summary>Show answer</summary>

**Answer:** Static address/name mappings; DNS resolver settings; and name service source ordering, respectively.

</details>

### 109.4.04 — Configure NSS to check files before DNS.

<details>
<summary>Show answer</summary>

**Answer:** In `/etc/nsswitch.conf`, set `hosts: files dns`.

**Explanation:** The sources are evaluated left to right with status-dependent actions.

</details>

### 109.4.05 — How do you check DNS before local host-file entries?

<details>
<summary>Show answer</summary>

**Answer:** Set `hosts: dns files` in `/etc/nsswitch.conf`.

**Explanation:** Usually no reboot is required; application caches and older glibc versions may delay changes. Consider impacts on local aliases.

</details>

### 109.4.06 — What does `[NOTFOUND=return]` mean in an NSS hosts line?

<details>
<summary>Show answer</summary>

**Answer:** Stop lookup if the immediately preceding source returns NOTFOUND.

**Explanation:** Example `hosts: files mdns4_minimal [NOTFOUND=return] dns`. Statuses: SUCCESS, NOTFOUND, UNAVAIL, TRYAGAIN. Normally SUCCESS returns and others continue; `!` negates a status. mDNS behavior depends on its module and domain.

</details>

### 109.4.07 — How do you map `nas` to `192.168.1.30` locally?

<details>
<summary>Show answer</summary>

**Answer:** Add `192.168.1.30 nas.example.test nas` to `/etc/hosts`.

**Explanation:** IP first, then canonical name and aliases. The NSS order determines precedence.

</details>

### 109.4.08 — How do you test resolution through the system NSS path?

<details>
<summary>Show answer</summary>

**Answer:** `getent hosts nas`.

**Explanation:** For address selection resembling getaddrinfo-based applications, use `getent ahosts nas`; `getent ahostsv4` and `getent ahostsv6` select address families. Results can contain multiple entries.

</details>

### 109.4.09 — How do you query only the NSS files backend?

<details>
<summary>Show answer</summary>

**Answer:** `getent -s files hosts www.example.org` (glibc getent).

**Explanation:** Exit code 2 means the requested key was not found. This is useful to isolate `/etc/hosts`.

</details>

---

## Resolver configuration

### 109.4.10 — Configure a traditional resolver to use DNS server `192.168.1.1`.

<details>
<summary>Show answer</summary>

**Answer:** Add `nameserver 192.168.1.1` to `/etc/resolv.conf` if the file is statically managed.

**Explanation:** Use the owning network manager instead if generated.

</details>

### 109.4.11 — How do you configure DNS suffix search for short names?

<details>
<summary>Show answer</summary>

**Answer:** `search example.test` in `/etc/resolv.conf`.

**Explanation:** A short name such as `printer` may be tried as `printer.example.test`. Multiple suffixes are supported. `domain` is the older single-domain form; the last search/domain directive takes effect.

</details>

### 109.4.12 — How many nameserver entries does the traditional glibc resolver use?

<details>
<summary>Show answer</summary>

**Answer:** Up to three, normally tried in order when servers fail to answer or certain failures occur.

**Explanation:** A valid NXDOMAIN response is not a reason to try another server for the same query. `options rotate` changes server selection; systemd-resolved has its own server-selection logic. With no nameserver, the traditional default is local DNS.

</details>

### 109.4.13 — How do you set a two-second resolver timeout?

<details>
<summary>Show answer</summary>

**Answer:** `options timeout:2` in `/etc/resolv.conf`.

**Explanation:** This is a resolver retry timing parameter, not a strict maximum for the entire lookup. `options attempts:2` sets retry attempts.

</details>

### 109.4.14 — Why might manual edits to `/etc/resolv.conf` disappear?

<details>
<summary>Show answer</summary>

**Answer:** NetworkManager, systemd-resolved, DHCP tooling or another resolver manager can regenerate it.

**Explanation:** Inspect `ls -l /etc/resolv.conf` and its comments. Modify the persistent profile or relevant service configuration instead of repeatedly editing generated files.

</details>

### 109.4.15 — What does `options ndots:1` control?

<details>
<summary>Show answer</summary>

**Answer:** Names containing at least one dot are normally tried as absolute first; names below the threshold use search suffixes first.

**Explanation:** A trailing dot explicitly marks an absolute DNS name. Search-list behavior varies between resolver tools.

</details>

---

## DNS query tools and records

### 109.4.16 — How do you query a domain's common DNS records with host?

<details>
<summary>Show answer</summary>

**Answer:** `host example.org`.

**Explanation:** By default BIND host normally queries A, AAAA and MX records for names.

</details>

### 109.4.17 — How do you perform a reverse DNS lookup?

<details>
<summary>Show answer</summary>

**Answer:** `host 203.0.113.10` or `dig -x 203.0.113.10`.

**Explanation:** IPv4 PTR lookup uses reversed octets under `in-addr.arpa`; IPv6 uses reversed hexadecimal nibbles under `ip6.arpa`. Documentation addresses are examples, not live test targets.

</details>

### 109.4.18 — How do you query only MX records with host?

<details>
<summary>Show answer</summary>

**Answer:** `host -t MX example.org`.

**Explanation:** Other types include `A`, `AAAA`, `NS` and `SOA`.

</details>

### 109.4.19 — How do you query a specific DNS server with host?

<details>
<summary>Show answer</summary>

**Answer:** `host www.example.org 203.0.113.53`.

**Explanation:** Server argument comes last. Replace the documentation address with an authorized DNS server for testing.

</details>

### 109.4.20 — How do you query a specific DNS server with dig?

<details>
<summary>Show answer</summary>

**Answer:** `dig @203.0.113.53 www.example.org A`.

**Explanation:** The `@` prefix selects the server; default query type is A.

</details>

### 109.4.21 — How do you request compact DNS output with dig?

<details>
<summary>Show answer</summary>

**Answer:** `dig +short www.example.org`.

**Explanation:** For MX records: `dig example.org MX +short`. Output can include aliases as well as addresses; use full output for diagnosis.

</details>

### 109.4.22 — What do DNS response codes NOERROR, NXDOMAIN and SERVFAIL mean?

<details>
<summary>Show answer</summary>

**Answer:** NOERROR: query processed without protocol error; NXDOMAIN: queried name does not exist; SERVFAIL: server could not complete the query.

**Explanation:** NOERROR with no answer may mean the name exists but the requested record type is absent (NODATA). A timeout is not a DNS response code; REFUSED indicates refusal by the server.

</details>

### 109.4.23 — What do the dig flags qr, rd, ra and aa mean?

<details>
<summary>Show answer</summary>

**Answer:** Response, recursion desired, recursion available and authoritative answer.

**Explanation:** `ad` indicates authenticated data according to the validating resolver; it is not proof that the connection to the resolver is encrypted.

</details>

### 109.4.24 — How do you read the answer and authority sections of dig?

<details>
<summary>Show answer</summary>

**Answer:** ANSWER contains returned resource records; AUTHORITY can contain NS referrals or SOA data for negative responses.

**Explanation:** Record format: name, TTL (seconds), class (usually IN), type and data. DNS TTL controls caching lifetime, unlike packet TTL.

</details>

### 109.4.25 — What are the common DNS resource record types?

<details>
<summary>Show answer</summary>

**Answer:** A = IPv4; AAAA = IPv6; MX = mail exchanger; PTR = reverse mapping; NS = nameserver; SOA = zone metadata; CNAME = alias; TXT = text.

**Explanation:** Lower MX preference is tried first. A trailing dot denotes a fully qualified absolute DNS name.

</details>

### 109.4.26 — Which packages provide host and dig?

<details>
<summary>Show answer</summary>

**Answer:** Debian: `bind9-host` and `bind9-dnsutils` (historically `dnsutils`); Red Hat family: `bind-utils`.

**Explanation:** Package names may vary by release.

</details>

### 109.4.27 — How do you force TCP DNS queries and follow delegation with dig?

<details>
<summary>Show answer</summary>

**Answer:** `dig +tcp example.org A` uses TCP; `dig +trace example.org` follows DNS delegation from the root.

**Explanation:** Trace requires direct access to relevant authoritative servers and is not the same as a normal recursive lookup.

</details>

---

## Systemd-resolved and DNS troubleshooting

### 109.4.28 — What is systemd-resolved and what is its typical stub address?

<details>
<summary>Show answer</summary>

**Answer:** A local resolving and caching service; the normal full-featured DNS stub listens on `127.0.0.53`.

**Explanation:** In stub mode `/etc/resolv.conf` usually links to `/run/systemd/resolve/stub-resolv.conf`. Other modes exist, so the service being active does not guarantee this address is configured. NSS may use the `resolve` module directly.

</details>

### 109.4.29 — Where can you configure global DNS servers for systemd-resolved?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/systemd/resolved.conf` or a drop-in under `/etc/systemd/resolved.conf.d/`, with `DNS=` in `[Resolve]`.

**Explanation:** Per-link DNS and routing domains can also be supplied by network managers. Apply changes according to local service policy, e.g. restart systemd-resolved.

</details>

### 109.4.30 — Why might getent and host return different addresses for the same name?

<details>
<summary>Show answer</summary>

**Answer:** A local `/etc/hosts` entry, NSS ordering, different DNS servers, split DNS, or caches may explain it.

**Explanation:** Check `/etc/hosts`, the `hosts:` line, and compare `getent -s files hosts NAME` with `dig @SERVER NAME`. Remove a stale mapping only after confirming the intended address.

</details>

### 109.4.31 — Why might an FQDN resolve but its short name fail?

<details>
<summary>Show answer</summary>

**Answer:** Missing or incorrect DNS search suffix, resolver configuration, or different search behavior.

**Explanation:** Check `search` in `/etc/resolv.conf` or per-link domains with `resolvectl status`. BIND `dig` normally needs `+search` to apply the search list.

</details>

### 109.4.32 — How do you inspect systemd-resolved settings and query its resolver?

<details>
<summary>Show answer</summary>

**Answer:** `resolvectl status`; `resolvectl query example.org`.

**Explanation:** `resolvectl dns` displays per-link DNS servers; `resolvectl domain` shows search/routing domains. These are useful for VPN and split-DNS diagnosis.

</details>

### 109.4.33 — How do you clear the systemd-resolved cache?

<details>
<summary>Show answer</summary>

**Answer:** `sudo resolvectl flush-caches`.

**Explanation:** `resolvectl statistics` shows resolver statistics. This does not clear other applications' caches or upstream DNS caches.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/109-4_CLIENT_SIDE_DNS.md#1094--configure-client-side-dns)
