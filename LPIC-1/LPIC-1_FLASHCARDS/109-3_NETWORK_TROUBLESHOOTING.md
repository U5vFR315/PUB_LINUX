# 109.3 — Basic network troubleshooting

**Certification:** LPIC-1 | **Exam:** 102-500 | **Objective weight:** 4 | **Flashcards:** 42

## Contents

- [Interface inspection and manual configuration](#interface-inspection-and-manual-configuration)
- [Routing and next-hop diagnostics](#routing-and-next-hop-diagnostics)
- [Reachability and path diagnostics](#reachability-and-path-diagnostics)
- [Sockets and service connectivity](#sockets-and-service-connectivity)
- [Legacy networking commands](#legacy-networking-commands)

---

## Interface inspection and manual configuration

### 109.3.01 — What is a systematic workflow for troubleshooting network connectivity?

<details>
<summary>Show answer</summary>

**Answer:** Inspect link (`ip link`), address (`ip address`), route (`ip route`), gateway and remote reachability (`ping`, `traceroute`), name resolution (`getent hosts`), then service availability (`ss`, `nc`).

**Explanation:** An ICMP failure is not proof of a broken network. Test the actual service and distinguish DNS failures from transport failures.

</details>

### 109.3.02 — What is the iproute2 command structure?

<details>
<summary>Show answer</summary>

**Answer:** `ip OBJECT [COMMAND]`, e.g. `ip link show`, `ip address show`, `ip route show`.

**Explanation:** `ip a`, `ip addr` and `ip address` are equivalent. Changes require appropriate privileges and normally are not persistent.

</details>

### 109.3.03 — How do you administratively enable or disable `enp0s3`?

<details>
<summary>Show answer</summary>

**Answer:** `sudo ip link set dev enp0s3 up` or `sudo ip link set dev enp0s3 down`.

**Explanation:** Taking a link down may interrupt remote access; administrative UP does not guarantee carrier or IP connectivity.

</details>

### 109.3.04 — What do `UP`, `LOWER_UP` and `state DOWN` mean in ip link output?

<details>
<summary>Show answer</summary>

**Answer:** `UP` is administrative enablement; `LOWER_UP` means the driver reports lower-layer connectivity; `state DOWN` is operationally down.

**Explanation:** `state UNKNOWN` is normal for some interfaces, including loopback. `link/ether` shows the MAC address; `mtu` shows the link MTU.

</details>

### 109.3.05 — Which sysfs directory contains entries for network interfaces?

<details>
<summary>Show answer</summary>

**Answer:** `/sys/class/net/`.

**Explanation:** `ls /sys/class/net` or `ip link` lists them; legacy `ifconfig -a` includes down interfaces.

</details>

### 109.3.06 — Add and remove `192.168.1.21/24` on `enp0s3`.

<details>
<summary>Show answer</summary>

**Answer:** `sudo ip address add 192.168.1.21/24 dev enp0s3` and `sudo ip address del 192.168.1.21/24 dev enp0s3`.

**Explanation:** Adding does not replace existing addresses. Supply the intended prefix; a missing IPv4 prefix defaults to /32.

</details>

### 109.3.07 — What do address scopes `global`, `link` and `host` mean?

<details>
<summary>Show answer</summary>

**Answer:** Global: beyond the local link in principle; link: only the local link; host: only this host.

**Explanation:** Private IPv4 addresses can have `scope global`; it does not mean publicly routable. IPv6 link-local addresses have `scope link`.

</details>

### 109.3.08 — What should you check after bringing an interface down and back up?

<details>
<summary>Show answer</summary>

**Answer:** Addresses, routes, carrier and network-manager state.

**Explanation:** Routes may be removed, marked link-down or restored depending on kernel and manager behavior. Do not assume the default route survives or disappears; inspect `ip route` and reactivate the profile if necessary.

</details>

### 109.3.09 — How do you obtain short and detailed iproute2 help?

<details>
<summary>Show answer</summary>

**Answer:** `ip route help` and `man ip-route`.

**Explanation:** Similarly `ip address help` and `man ip-address`.

</details>

### 109.3.10 — How do you display addresses and packet/error counters for a specific interface?

<details>
<summary>Show answer</summary>

**Answer:** `ip -br address show dev enp0s3` and `ip -s link show dev enp0s3`.

**Explanation:** Look for RX/TX errors and dropped packets; counters alone do not identify their cause.

</details>

---

## Routing and next-hop diagnostics

### 109.3.11 — How do you display the IPv4 routing table?

<details>
<summary>Show answer</summary>

**Answer:** `ip route` or `ip route show`.

**Explanation:** Legacy: `route -n` or `netstat -rn`. Other routing tables may exist; `ip route show table all` displays them.

</details>

### 109.3.12 — Interpret `default via 192.168.1.1 dev enp0s3 proto dhcp src 192.168.1.20 metric 100`.

<details>
<summary>Show answer</summary>

**Answer:** Default gateway 192.168.1.1, outgoing interface enp0s3, DHCP-installed route, preferred source 192.168.1.20, metric 100.

**Explanation:** `proto kernel` often marks connected routes; `proto static` marks static routes. `src` is a preferred source, not a mandatory source for every packet.

</details>

### 109.3.13 — How do you add and delete a default route with iproute2?

<details>
<summary>Show answer</summary>

**Answer:** `sudo ip route add default via 192.168.1.1`; `sudo ip route del default via 192.168.1.1`.

**Explanation:** `ip route replace default via 192.168.1.1` can replace an existing route. The next hop must normally be reachable on-link.

</details>

### 109.3.14 — Add a route to `10.20.30.0/24` through `192.168.1.30`.

<details>
<summary>Show answer</summary>

**Answer:** `sudo ip route add 10.20.30.0/24 via 192.168.1.30`.

**Explanation:** Remove it using `del` instead of `add`. Without the route, another matching route or the default may be used.

</details>

### 109.3.15 — How do you display the IPv6 routing table?

<details>
<summary>Show answer</summary>

**Answer:** `ip -6 route`.

**Explanation:** Legacy `route -6` or `netstat -6r`.

</details>

### 109.3.16 — Which route wins when two default routes have metrics 100 and 600?

<details>
<summary>Show answer</summary>

**Answer:** Normally metric 100, assuming both routes are eligible in the same routing table.

**Explanation:** Longest matching prefix wins before metric comparison. Policy routing and multipath routes can affect selection.

</details>

### 109.3.17 — How can you see the route the kernel would use for a particular destination?

<details>
<summary>Show answer</summary>

**Answer:** `ip route get 203.0.113.10`.

**Explanation:** Shows selected next hop, interface and source address without sending a probe. Use `ip -6 route get` for IPv6; `ip rule show` helps diagnose policy routing.

</details>

### 109.3.18 — How do you inspect the ARP or IPv6 neighbor cache?

<details>
<summary>Show answer</summary>

**Answer:** `ip neigh show` (or `ip -6 neigh show`).

**Explanation:** `REACHABLE` and `STALE` can be normal; `INCOMPLETE` or `FAILED` may indicate unresolved link-layer neighbors. Legacy IPv4 tool: `arp -n`.

</details>

---

## Reachability and path diagnostics

### 109.3.19 — Send exactly three ICMP echo requests to a host.

<details>
<summary>Show answer</summary>

**Answer:** `ping -c 3 nas`.

**Explanation:** Without `-c`, Linux ping usually continues until interrupted. Review packet loss and round-trip time.

</details>

### 109.3.20 — What do `icmp_seq`, `ttl` and `time` mean in ping output?

<details>
<summary>Show answer</summary>

**Answer:** Sequence number, remaining TTL of the received reply, and round-trip time.

**Explanation:** The initial TTL is not necessarily 64; do not infer hop count without knowing it. Missing replies may reflect loss or filtering.

</details>

### 109.3.21 — Does no ping reply prove a host is offline?

<details>
<summary>Show answer</summary>

**Answer:** No. ICMP may be filtered, rate-limited or affected by routing problems.

**Explanation:** Test the expected TCP service using an authorized endpoint, e.g. `nc -vz -w 3 203.0.113.10 80` in a lab. A reply is evidence of reachability, not proof every service works.

</details>

### 109.3.22 — How does traceroute discover intermediate routers?

<details>
<summary>Show answer</summary>

**Answer:** It sends probes with increasing TTL or Hop Limit and receives ICMP Time Exceeded responses from routers.

**Explanation:** Classic Linux traceroute defaults to UDP probes to high ports, with three probes per hop; the destination may return ICMP Port Unreachable.

</details>

### 109.3.23 — What does `2 * * *` mean in traceroute output?

<details>
<summary>Show answer</summary>

**Answer:** No response was received for those probes at hop 2.

**Explanation:** Later responses show the path can continue. Even if all subsequent probes time out, filtering or rate limiting can prevent locating the actual failure.

</details>

### 109.3.24 — How can traceroute use ICMP or TCP instead of default UDP probes?

<details>
<summary>Show answer</summary>

**Answer:** `traceroute -I HOST` uses ICMP echo; `traceroute -T -p 443 HOST` uses TCP probes.

**Explanation:** Privileges or capabilities may be required depending on implementation. Use these on networks you are authorized to test.

</details>

### 109.3.25 — What is tracepath useful for?

<details>
<summary>Show answer</summary>

**Answer:** Tracing a path and discovering its path MTU (`pmtu`), normally without elevated privileges.

**Explanation:** `tracepath -6 HOST` forces IPv6 on modern iputils. Some systems provide the older `tracepath6` command.

</details>

### 109.3.26 — What is MTU and how do you inspect or change it?

<details>
<summary>Show answer</summary>

**Answer:** Maximum Transmission Unit: largest network-layer packet carried by a link without link-level fragmentation. Standard Ethernet IP MTU is typically 1500 bytes.

**Explanation:** `ip link show dev enp0s3`; `sudo ip link set dev enp0s3 mtu 1400`. Path MTU is limited by the smallest relevant MTU on the path.

</details>

### 109.3.27 — Which commands test IPv6 reachability and path?

<details>
<summary>Show answer</summary>

**Answer:** `ping6`, `traceroute6`, `tracepath6` (legacy names); modern equivalents `ping -6`, `traceroute -6`, `tracepath -6`.

**Explanation:** Availability depends on packages and versions. Link-local destinations may require a scope identifier, e.g. `ping -6 fe80::1%enp0s3`.

</details>

---

## Sockets and service connectivity

### 109.3.28 — How can you create a temporary TCP listener using netcat in a lab?

<details>
<summary>Show answer</summary>

**Answer:** `nc -l 1234` (OpenBSD-style nc).

**Explanation:** Connect from another authorized terminal with `nc HOST 1234`. Some versions require `nc -l -p 1234`; `-u` selects UDP. Close the listener after testing.

</details>

### 109.3.29 — How do you test a TCP connection to a known service with netcat?

<details>
<summary>Show answer</summary>

**Answer:** `nc www.example.org 80` connects; `nc -vz -w 3 www.example.org 80` performs a short connection check on compatible versions.

**Explanation:** Success establishes TCP, not application correctness. Refusal may mean no listener or an active reject; timeout has several possible causes.

</details>

### 109.3.30 — Which ss command shows listening TCP and UDP sockets numerically with process details?

<details>
<summary>Show answer</summary>

**Answer:** `ss -tulnp` (use `sudo` to see additional process information).

**Explanation:** `-t` TCP, `-u` UDP, `-l` listening, `-n` numeric, `-p` processes. Legacy `netstat -tulnp`.

</details>

### 109.3.31 — What do `-a`, `-l` and `-n` mean for ss and netstat?

<details>
<summary>Show answer</summary>

**Answer:** All sockets, listening sockets only, and numeric addresses/ports.

**Explanation:** The exact socket families displayed depend on other options.

</details>

### 109.3.32 — What is the difference between `0.0.0.0:22` and `127.0.0.1:25` in socket output?

<details>
<summary>Show answer</summary>

**Answer:** The former binds all local IPv4 addresses, the latter only IPv4 loopback.

**Explanation:** External access still depends on routing, firewalls and service policy. `[::]:22` is an IPv6 wildcard and may also accept IPv4-mapped connections depending on socket settings.

</details>

### 109.3.33 — What do `LISTEN`, `ESTAB` and `UNCONN` mean in ss?

<details>
<summary>Show answer</summary>

**Answer:** TCP waiting for connections, established connection, and unconnected socket (common for UDP).

**Explanation:** UDP has no TCP-style handshake or LISTEN state.

</details>

### 109.3.34 — How do ss and netcat complement each other?

<details>
<summary>Show answer</summary>

**Answer:** `ss` inspects local sockets; `nc` tests a connection from a client to a service.

**Explanation:** Compare server-side listener address/port with client-side reachability to separate binding and network problems.

</details>

### 109.3.35 — How do you list established TCP connections with ss?

<details>
<summary>Show answer</summary>

**Answer:** `ss -tn state established`.

**Explanation:** For a listener on port 22: `ss -ltn 'sport = :22'`. Numeric output avoids DNS/service-name ambiguity.

</details>

---

## Legacy networking commands

### 109.3.36 — Which command prints the current hostname?

<details>
<summary>Show answer</summary>

**Answer:** `hostname`.

**Explanation:** `hostnamectl` provides more information on systemd systems.

</details>

### 109.3.37 — Which legacy net-tools commands correspond to modern iproute2 tools?

<details>
<summary>Show answer</summary>

**Answer:** `ifconfig` ↔ `ip address` / `ip link`; `route` / `netstat -r` ↔ `ip route`; `netstat` ↔ `ss`.

**Explanation:** Legacy commands remain listed in LPIC-1 v5.0; modern tools are generally preferred.

</details>

### 109.3.38 — How do you display all interfaces, including inactive ones, with ifconfig?

<details>
<summary>Show answer</summary>

**Answer:** `ifconfig -a`.

</details>

### 109.3.39 — How do you assign IPv4 address and mask using ifconfig?

<details>
<summary>Show answer</summary>

**Answer:** `sudo ifconfig enp0s3 192.168.1.20 netmask 255.255.255.0`.

**Explanation:** Legacy configuration is temporary; `ifconfig enp0s3 up` enables the interface.

</details>

### 109.3.40 — How do you add the default route with the legacy route command?

<details>
<summary>Show answer</summary>

**Answer:** `sudo route add default gw 192.168.1.1`.

**Explanation:** Legacy uses `gw`; modern `ip route add default via ...` uses `via`.

</details>

### 109.3.41 — What do U and G mean in legacy route output?

<details>
<summary>Show answer</summary>

**Answer:** `U`: route is up; `G`: route uses a gateway.

**Explanation:** `UG` is common for default routes; a directly connected route typically has `U`.

</details>

### 109.3.42 — How do you display routes with netstat?

<details>
<summary>Show answer</summary>

**Answer:** `netstat -r`, or `netstat -rn` to avoid name resolution.

**Explanation:** IPv6: `netstat -6r`. Prefer `ip route` for current Linux administration.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/109-3_NETWORK_TROUBLESHOOTING.md#1093--basic-network-troubleshooting)
