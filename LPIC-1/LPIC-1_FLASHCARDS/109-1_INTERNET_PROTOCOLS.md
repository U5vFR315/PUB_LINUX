# 109.1 — Fundamentals of internet protocols

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 4 | **Flashcards:** 47

## Contents

- [IPv4 addressing and subnetting](#ipv4-addressing-and-subnetting)
- [Address scopes and packet forwarding](#address-scopes-and-packet-forwarding)
- [Transport protocols and common ports](#transport-protocols-and-common-ports)
- [IPv6 addressing and protocol differences](#ipv6-addressing-and-protocol-differences)

---

## IPv4 addressing and subnetting

### 109.1.01 — How is an IPv4 address represented?

<details>
<summary>Show answer</summary>

**Answer:** 32 bits, four 8-bit octets written as decimal numbers from 0 to 255, separated by dots.

**Explanation:** Example: `192.168.1.20`.

</details>

### 109.1.02 — Convert binary `10101000` to decimal and decimal 20 to binary.

<details>
<summary>Show answer</summary>

**Answer:** 168 and `00010100`.

**Explanation:** Octet weights: 128, 64, 32, 16, 8, 4, 2, 1.

</details>

### 109.1.03 — What does an IPv4 subnet mask identify?

<details>
<summary>Show answer</summary>

**Answer:** Contiguous leading 1 bits identify the network prefix; remaining 0 bits identify the host portion.

**Explanation:** Valid mask octet values: 0, 128, 192, 224, 240, 248, 252, 254, 255. Ones must not be separated by zeros.

</details>

### 109.1.04 — Convert `255.255.255.0` to CIDR notation.

<details>
<summary>Show answer</summary>

**Answer:** `/24` — 24 leading 1 bits.

**Explanation:** `/8`, `/16` and `/24` have one, two and three full mask octets.

</details>

### 109.1.05 — What is the dotted-decimal mask for `/26`?

<details>
<summary>Show answer</summary>

**Answer:** `255.255.255.192`.

**Explanation:** The last octet is `11000000`; `/25` = 128, `/27` = 224, `/28` = 240.

</details>

### 109.1.06 — What prefix length corresponds to `255.255.240.0`?

<details>
<summary>Show answer</summary>

**Answer:** `/20` (16 + 4 bits).

</details>

### 109.1.07 — How do you calculate network and broadcast addresses?

<details>
<summary>Show answer</summary>

**Answer:** Network = IP bitwise AND mask. Broadcast = network with every host bit set to 1.

**Explanation:** For `192.168.1.100/26`: network `192.168.1.64`, broadcast `192.168.1.127`.

</details>

### 109.1.08 — What is the network address of `10.0.0.77/27`?

<details>
<summary>Show answer</summary>

**Answer:** `10.0.0.64`.

**Explanation:** The block size is 32; 77 belongs to the block 64–95.

</details>

### 109.1.09 — What is the broadcast address of `10.0.0.77/27`?

<details>
<summary>Show answer</summary>

**Answer:** `10.0.0.95` (next subnet starts at 96).

</details>

### 109.1.10 — How many usable host addresses does a conventional IPv4 `/27` subnet have?

<details>
<summary>Show answer</summary>

**Answer:** 30: `2^(32-27) - 2`.

**Explanation:** Common values: /24 = 254, /25 = 126, /26 = 62, /27 = 30, /30 = 2. Exceptions: /31 point-to-point links use both addresses; /32 identifies one address.

</details>

### 109.1.11 — Why are `192.168.1.0/24` and `192.168.1.255/24` not ordinary host addresses?

<details>
<summary>Show answer</summary>

**Answer:** They are the network and directed broadcast addresses of that subnet.

**Explanation:** The reserved endpoints depend on the prefix; /31 and /32 have special semantics.

</details>

### 109.1.12 — Split a `/24` into `/26` networks. How many subnets and usable hosts result?

<details>
<summary>Show answer</summary>

**Answer:** Four subnets starting at .0, .64, .128 and .192, each with 62 usable hosts (248 total).

**Explanation:** Borrowing two bits creates four equal subnets.

</details>

### 109.1.13 — What were the historic class A, B and C address ranges and default masks?

<details>
<summary>Show answer</summary>

**Answer:** A: first octet 1–126, /8; B: 128–191, /16; C: 192–223, /24.

**Explanation:** 0 and 127 are special. Classful addressing is obsolete; modern routing uses CIDR.

</details>

### 109.1.14 — Calculate the network, broadcast and usable host count for `192.168.10.200/21`.

<details>
<summary>Show answer</summary>

**Answer:** Network `192.168.8.0`, broadcast `192.168.15.255`, 2046 usable hosts.

**Explanation:** Mask `255.255.248.0`; third-octet block size 8; 11 host bits.

</details>

### 109.1.15 — How can you calculate subnet boundaries without converting to binary?

<details>
<summary>Show answer</summary>

**Answer:** In the first partially masked octet, block size = 256 − mask octet. Round the address octet down to a block boundary.

**Explanation:** Set following octets to zero for the network; use the last address before the next block for broadcast. For octet-aligned prefixes, simply zero the host octets or fill them with 255.

</details>

---

## Address scopes and packet forwarding

### 109.1.16 — How does a client reach a web server outside its local IPv4 subnet?

<details>
<summary>Show answer</summary>

**Answer:** Resolve the name, select a route, resolve the next-hop link-layer address, and send the packet toward the gateway. Routers forward it to the destination; the service receives traffic on its port.

**Explanation:** For `192.168.1.20/24` to `203.0.113.10:443`, a default route may be used. NAT may translate the source at the edge; NAT is not required for routing itself.

</details>

### 109.1.17 — Which RFC 1918 private IPv4 range uses `/12`?

<details>
<summary>Show answer</summary>

**Answer:** `172.16.0.0/12` (172.16.0.0–172.31.255.255).

</details>

### 109.1.18 — What distinguishes private and public IPv4 addressing?

<details>
<summary>Show answer</summary>

**Answer:** RFC 1918 reserves `10.0.0.0/8`, `172.16.0.0/12` and `192.168.0.0/16` for private use; they are not globally routed.

**Explanation:** Globally routable addresses normally require unique allocation. Not every non-private address is public: loopback, link-local, multicast, documentation and other special ranges exist.

</details>

### 109.1.19 — What is NAT and how does a typical home router use it?

<details>
<summary>Show answer</summary>

**Answer:** Network Address Translation rewrites IP addresses; source NAT with port translation (NAPT/PAT) lets multiple private clients share a public address.

**Explanation:** Connection state maps replies back to the original client. Destination NAT can rewrite destinations. NAT is not itself a firewall.

</details>

### 109.1.20 — What are the IPv4 and IPv6 loopback addresses?

<details>
<summary>Show answer</summary>

**Answer:** `127.0.0.1` and `::1`.

**Explanation:** IPv4 reserves `127.0.0.0/8` for loopback; traffic stays local.

</details>

### 109.1.21 — What is a default route?

<details>
<summary>Show answer</summary>

**Answer:** A fallback route used when no more specific applicable route matches.

**Explanation:** IPv4 `0.0.0.0/0`, IPv6 `::/0`. Other explicit routes can reach remote networks without a default route.

</details>

### 109.1.22 — Which IPv4 range is used for automatic link-local addressing?

<details>
<summary>Show answer</summary>

**Answer:** `169.254.0.0/16`.

**Explanation:** A host may self-assign such an address if configured to do so and DHCP is unavailable. It is not globally routed.

</details>

---

## Transport protocols and common ports

### 109.1.23 — What is a TCP or UDP port and how is it written with an IP address?

<details>
<summary>Show answer</summary>

**Answer:** A 16-bit transport-layer identifier (0–65535). Example `203.0.113.10:443` or `[2001:db8::10]:443`.

**Explanation:** Clients usually use ephemeral source ports; TCP and UDP have separate port namespaces. Port 0 is reserved for ordinary service use.

</details>

### 109.1.24 — What is a privileged port on Linux?

<details>
<summary>Show answer</summary>

**Answer:** By default, binding a port below 1024 requires `CAP_NET_BIND_SERVICE` (normally available to root).

**Explanation:** The threshold is configurable with `net.ipv4.ip_unprivileged_port_start` per network namespace. A low port does not grant system privileges.

</details>

### 109.1.25 — Where are service names mapped to ports and protocols?

<details>
<summary>Show answer</summary>

**Answer:** `/etc/services`.

**Explanation:** `getent services ssh` or `getent services 53/udp` queries the configured services database. This mapping does not open ports.

</details>

### 109.1.26 — Which common services use TCP ports 20, 21, 22 and 23?

<details>
<summary>Show answer</summary>

**Answer:** 20 FTP data (classic active mode), 21 FTP control, 22 SSH, 23 Telnet.

**Explanation:** Passive FTP uses a negotiated data port. SSH encrypts traffic; Telnet and plain FTP do not.

</details>

### 109.1.27 — Which ports are associated with SMTP, POP3 and IMAP?

<details>
<summary>Show answer</summary>

**Answer:** TCP 25 SMTP relay, 465 implicit TLS submission, 587 submission (often STARTTLS), 110 POP3, 995 POP3S, 143 IMAP, 993 IMAPS.

**Explanation:** STARTTLS can also protect connections on non-implicit-TLS ports.

</details>

### 109.1.28 — Which port and transports does DNS normally use?

<details>
<summary>Show answer</summary>

**Answer:** 53/UDP and 53/TCP.

**Explanation:** TCP is used for zone transfers and when needed for queries, including truncated UDP replies.

</details>

### 109.1.29 — Which transport and port does NTP use?

<details>
<summary>Show answer</summary>

**Answer:** UDP 123 (server destination port).

</details>

### 109.1.30 — Which ports are used by SNMP queries and notifications?

<details>
<summary>Show answer</summary>

**Answer:** 161/UDP for SNMP requests; 162/UDP for traps and notifications.

</details>

### 109.1.31 — Which port is used for LDAPS?

<details>
<summary>Show answer</summary>

**Answer:** 636/TCP for LDAP over implicit TLS.

**Explanation:** LDAP normally uses 389; STARTTLS may also secure LDAP on 389.

</details>

### 109.1.32 — What are the traditional meanings of TCP and UDP port 514?

<details>
<summary>Show answer</summary>

**Answer:** 514/TCP = shell (rsh); 514/UDP = syslog.

**Explanation:** TCP syslog is also commonly configured on 514; TLS syslog commonly uses 6514/TCP. A port number does not prove which application is running.

</details>

### 109.1.33 — Which services normally use ports 80, 139, 389 and 443?

<details>
<summary>Show answer</summary>

**Answer:** 80 HTTP, 139 NetBIOS session service, 389 LDAP, 443 HTTPS (traditionally TCP).

**Explanation:** Modern SMB commonly uses 445/TCP; HTTP/3 uses QUIC on UDP 443. CLDAP can use UDP 389.

</details>

### 109.1.34 — How do TCP and UDP differ?

<details>
<summary>Show answer</summary>

**Answer:** TCP provides a connection-oriented, reliable, ordered byte stream with retransmission and flow/congestion control. UDP sends independent datagrams without built-in delivery or ordering guarantees.

**Explanation:** UDP has lower protocol overhead, not a guarantee of higher application speed.

</details>

### 109.1.35 — What is ICMP used for?

<details>
<summary>Show answer</summary>

**Answer:** IP-layer control and diagnostic messages: Echo Request/Reply, Destination Unreachable and Time Exceeded.

**Explanation:** ICMP has types and codes, not TCP/UDP ports. `ping` uses ICMP echo; IPv6 uses ICMPv6.

</details>

### 109.1.36 — What happens to IPv4 TTL at each router?

<details>
<summary>Show answer</summary>

**Answer:** TTL is decremented; a packet that reaches zero is discarded, normally generating ICMP Time Exceeded.

**Explanation:** IPv6 calls the analogous field Hop Limit. Traceroute uses this behavior.

</details>

### 109.1.37 — What is the TCP three-way handshake?

<details>
<summary>Show answer</summary>

**Answer:** SYN → SYN-ACK → ACK.

**Explanation:** It establishes connection state and synchronizes sequence numbers before normal data exchange.

</details>

### 109.1.38 — Which UDP ports does DHCPv4 use?

<details>
<summary>Show answer</summary>

**Answer:** 67 for the server and 68 for the client.

**Explanation:** Initial DHCP exchanges may use broadcast because the client has not yet been configured.

</details>

---

## IPv6 addressing and protocol differences

### 109.1.39 — How is an IPv6 address represented?

<details>
<summary>Show answer</summary>

**Answer:** 128 bits written as eight colon-separated groups of 16 bits in hexadecimal.

**Explanation:** A /64 is usual for SLAAC LANs, but not every IPv6 prefix is /64. Example `2001:db8:0:1::20/64`.

</details>

### 109.1.40 — Compress `2001:0db8:0000:0000:0000:0000:0000:0001`.

<details>
<summary>Show answer</summary>

**Answer:** `2001:db8::1`.

**Explanation:** Remove leading zeros in each group and compress one longest consecutive zero run. Canonical notation uses lowercase and does not compress a single zero group.

</details>

### 109.1.41 — Why is `2001:db8::1::1` invalid?

<details>
<summary>Show answer</summary>

**Answer:** `::` can occur only once because otherwise the omitted group counts would be ambiguous.

</details>

### 109.1.42 — What are unicast, multicast and anycast in IPv6?

<details>
<summary>Show answer</summary>

**Answer:** Unicast targets one interface; multicast targets all members of a group; anycast delivers to one member selected by routing (typically nearest by routing metric).

</details>

### 109.1.43 — How does IPv6 address all nodes on a local link?

<details>
<summary>Show answer</summary>

**Answer:** `ff02::1` (link-local all-nodes multicast).

**Explanation:** IPv6 has no broadcast addresses.

</details>

### 109.1.44 — What is the IPv6 link-local prefix?

<details>
<summary>Show answer</summary>

**Answer:** `fe80::/10`.

**Explanation:** Link-local addresses are not forwarded by routers. A scope identifier may be necessary, e.g. `fe80::1%enp0s3`.

</details>

### 109.1.45 — What are the key differences between IPv4 and IPv6?

<details>
<summary>Show answer</summary>

**Answer:** IPv6 has 128-bit addresses, no broadcast, Neighbor Discovery (ICMPv6) rather than ARP, Hop Limit rather than TTL, and SLAAC support.

**Explanation:** TCP/UDP still use ports; bracket IPv6 literals in URLs with ports. ICMPv6 is essential for neighbor discovery and path MTU discovery.

</details>

### 109.1.46 — What are the common IPv6 address ranges and special addresses?

<details>
<summary>Show answer</summary>

**Answer:** `2000::/3` global unicast allocation space, `fc00::/7` unique local (commonly `fd00::/8`), `fe80::/10` link-local, `ff00::/8` multicast, `::1` loopback, `::` unspecified.

**Explanation:** `2001:db8::/32` is reserved for documentation; not all addresses in `2000::/3` are globally routable.

</details>

### 109.1.47 — How does SLAAC configure IPv6?

<details>
<summary>Show answer</summary>

**Answer:** The host uses Router Advertisements to learn prefixes and default-router information and forms an address locally.

**Explanation:** DHCPv6 may supply additional configuration or addresses; IPv6 default gateways normally come from Router Advertisements, not DHCPv6.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/109-1_INTERNET_PROTOCOLS.md#1091--fundamentals-of-internet-protocols)
