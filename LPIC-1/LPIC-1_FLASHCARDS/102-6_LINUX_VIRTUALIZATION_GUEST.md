# 102.6 — Linux as a virtualization guest

**Certification:** LPIC-1 | **Exam:** 101-500 | **Objective weight:** 1 | **Flashcards:** 22

## Contents

- [Virtual machines and containers](#virtual-machines-and-containers)
- [Cloning and system identity](#cloning-and-system-identity)
- [Images and deployment](#images-and-deployment)
- [Cloud computing and cloud-init](#cloud-computing-and-cloud-init)

---

## Virtual machines and containers

### 102.6.01 — What are a virtual machine, a host and a guest?

<details>
<summary>Show hint</summary>

Physical system versus virtual system.

</details>

<details>
<summary>Show answer</summary>

**Answer:** A **VM** is a software-defined computer with virtual hardware and its own guest OS/kernel. The **host** runs the VM; the **guest** runs inside it.

**Exam Tip:** The hypervisor allocates CPU, memory, storage and networking.

</details>

### 102.6.02 — What distinguishes Type 1 and Type 2 hypervisors?

<details>
<summary>Show hint</summary>

Bare metal versus hosted.

</details>

<details>
<summary>Show answer</summary>

**Answer:** **Type 1:** runs at the hardware layer (Xen, VMware ESXi, Hyper-V). **Type 2:** runs on a host OS (VirtualBox, VMware Workstation/Fusion).

**Explanation:** KVM integrates virtualization into the Linux kernel and is commonly classified as Type 1.

**Exam Tip:** VirtualBox = Type 2; ESXi = Type 1.

</details>

### 102.6.03 — What is full, para- and hybrid virtualization?

<details>
<summary>Show hint</summary>

Does the guest cooperate with the hypervisor?

</details>

<details>
<summary>Show answer</summary>

**Answer:** **Full:** runs an unmodified guest OS. **Para:** uses guest-aware interfaces to cooperate with the hypervisor. **Hybrid:** full virtualization with paravirtualized devices/drivers.

**Example:** `virtio` provides efficient virtual disk and network I/O.

**Exam Tip:** Paravirtualized I/O can reduce overhead; it is not always faster for every workload.

</details>

### 102.6.04 — Which x86 CPU flags indicate hardware virtualization?

<details>
<summary>Show hint</summary>

Intel versus AMD.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `vmx` = Intel VT-x; `svm` = AMD-V.

**Example:** `grep -E -w "vmx|svm" /proc/cpuinfo`

**Exam Tip:** Missing flags do not prove the physical CPU lacks support: firmware or the host may hide them.

</details>

### 102.6.05 — What is the main difference between a VM and a container?

<details>
<summary>Show hint</summary>

Which kernel is used?

</details>

<details>
<summary>Show answer</summary>

**Answer:** A VM runs its own kernel. A Linux container shares the host Linux kernel.

**Explanation:** Namespaces isolate resources; cgroups account for and limit resource usage.

**Exam Tip:** Containers are not separate guest kernels.

</details>

### 102.6.06 — What distinguishes system containers from application containers?

<details>
<summary>Show hint</summary>

Full userspace versus application workload.

</details>

<details>
<summary>Show answer</summary>

**Answer:** **System container:** OS-like userspace, often with init and multiple services (LXC/Incus). **Application container:** packages an application and its dependencies (Docker/Podman).

**Exam Tip:** Neither requires its own kernel; application containers can run multiple processes.

</details>

### 102.6.07 — What are guest drivers and guest tools?

<details>
<summary>Show hint</summary>

Hypervisor integration.

</details>

<details>
<summary>Show answer</summary>

**Answer:** They improve guest I/O and integration, e.g. networking, storage, time synchronization or graceful shutdown.

**Example:**

- KVM/QEMU: `virtio`, `qemu-guest-agent`
- VMware: `open-vm-tools`
- VirtualBox: Guest Additions
- Hyper-V: `hv_*` drivers and integration services

**Exam Tip:** Guest agents and guest drivers are related but not identical.

</details>

### 102.6.08 — What is live migration?

<details>
<summary>Show hint</summary>

Moving a running VM.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Moving a running VM between hosts with little or no noticeable interruption.

**Exam Tip:** Cold migration requires the VM to be stopped.

</details>

### 102.6.09 — Which command detects whether Linux runs in a VM or container?

<details>
<summary>Show hint</summary>

A systemd utility.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `systemd-detect-virt`

**Example:** `systemd-detect-virt --vm` or `systemd-detect-virt --container`

**Exam Tip:** Supplementary diagnostic command; output may be `kvm`, `docker`, `oracle` or `none`.

</details>

---

## Cloning and system identity

### 102.6.10 — Which properties must be unique when cloning Linux guests?

<details>
<summary>Show hint</summary>

Network and system identity.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Hostname, MAC address, static IP address (if used), machine ID and SSH host keys.

**Explanation:** Ensure unique VM identifiers where required and review copied credentials before deployment.

**Exam Tip:** Identical machine IDs can also cause duplicate DHCP client identifiers.

</details>

### 102.6.11 — Where is the Linux machine ID stored?

<details>
<summary>Show hint</summary>

A file directly under /etc.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/etc/machine-id`; the traditional D-Bus path is `/var/lib/dbus/machine-id`.

**Explanation:** On many systemd systems the D-Bus path links to the same file. The ID contains 32 hexadecimal characters.

**Example:** `cat /etc/machine-id`

**Exam Tip:** A machine ID identifies the installation, not its hostname.

</details>

### 102.6.12 — How is a fresh machine ID initialized on a cloned system?

<details>
<summary>Show hint</summary>

systemd and traditional D-Bus tools.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `systemd-machine-id-setup` initializes a missing or empty `/etc/machine-id`. Traditional D-Bus tool: `dbus-uuidgen --ensure=/etc/machine-id`.

**Explanation:** Prepare the clone/template offline before first boot. Remove or reset copied identity data, including any separate stale D-Bus ID; preserve or restore the expected symlink where applicable. Otherwise the old ID can be reused.

**Exam Tip:** The command does not overwrite a valid existing ID. For generic images, leave the ID empty or absent according to first-boot requirements.

</details>

### 102.6.13 — Why must cloned SSH servers have different host keys?

<details>
<summary>Show hint</summary>

Server authentication.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Host keys prove server identity to SSH clients. Copied private host keys allow another holder of the same keys to impersonate that server.

**Exam Tip:** Clients store trusted host keys in `~/.ssh/known_hosts`.

</details>

### 102.6.14 — Where are SSH server host keys stored?

<details>
<summary>Show hint</summary>

System-wide SSH configuration.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `/etc/ssh/ssh_host_*_key` (private) and `/etc/ssh/ssh_host_*_key.pub` (public).

**Example:** `ls /etc/ssh/ssh_host_*`

**Exam Tip:** These are server keys, not user authentication keys.

</details>

### 102.6.15 — How do you generate missing SSH host keys?

<details>
<summary>Show hint</summary>

The uppercase option for all missing keys.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `sudo ssh-keygen -A`

**Explanation:** On a clone, remove inherited host keys before generating replacements and restart the SSH service if already running. Do this before exposing the clone to the network.

**Example:** `sudo systemctl restart ssh` (Debian) or `sudo systemctl restart sshd` (RHEL).

**Exam Tip:** `-A` creates missing keys; it does not replace existing keys.

</details>

### 102.6.16 — How do SSH host keys differ from user keys?

<details>
<summary>Show hint</summary>

Server versus client authentication.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Host keys authenticate the server; user keys authenticate an account to the server.

**Example:** `/etc/ssh/ssh_host_*` vs. `~/.ssh/id_ed25519` and server-side `~/.ssh/authorized_keys`.

**Exam Tip:** `ssh-copy-id` installs a user public key, not a server host key.

</details>

---

## Images and deployment

### 102.6.17 — What are images and templates used for?

<details>
<summary>Show hint</summary>

Reusable deployment sources.

</details>

<details>
<summary>Show answer</summary>

**Answer:** An image contains a reusable OS or application filesystem; a template is a prepared system or VM configuration used to create new guests.

**Example:** VM disk formats: `raw`, `qcow2`; container images contain application/userspace layers.

**Exam Tip:** `qcow2` supports sparse allocation; raw images can also be sparse. Format alone does not determine thin versus thick provisioning.

</details>

### 102.6.18 — How do you turn a template into an independent guest?

<details>
<summary>Show hint</summary>

Copy, individualize, initialize.

</details>

<details>
<summary>Show answer</summary>

**Answer:** Deploy a copy of the image/template, assign unique identities and network settings, complete first-boot configuration, then verify guest integration.

**Exam Tip:** Cloud-ready images can automate initialization; a plain clone does not necessarily do so.

</details>

---

## Cloud computing and cloud-init

### 102.6.19 — What are the three core IaaS infrastructure components?

<details>
<summary>Show hint</summary>

Compute, storage and connectivity.

</details>

<details>
<summary>Show answer</summary>

**Answer:** **Compute instances:** virtual CPU and RAM. **Block storage:** virtual disks. **Networking:** virtual networks, IPs and firewall rules.

**Exam Tip:** IaaS = Infrastructure as a Service. Volume persistence after instance deletion depends on configuration.

</details>

### 102.6.20 — What does cloud-init do?

<details>
<summary>Show hint</summary>

Automated instance initialization.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `cloud-init` configures cloud guests from instance metadata and user data, often on first boot.

**Explanation:** It can set hostnames, users, SSH authorized keys, packages and networking. Some modules run on subsequent boots.

**Exam Tip:** It runs inside the guest, not as the hypervisor.

</details>

### 102.6.21 — What is the first line of a cloud-config file?

<details>
<summary>Show hint</summary>

A hash followed directly by the format name.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `#cloud-config`

**Explanation:** The following data uses YAML indentation.

**Example:**

```yaml
#cloud-config
hostname: lpic-guest
packages:
  - curl
```

</details>

### 102.6.22 — How do you check cloud-init status and troubleshoot initialization?

<details>
<summary>Show hint</summary>

Status command and log files.

</details>

<details>
<summary>Show answer</summary>

**Answer:** `cloud-init status --long`

**Example:** `/var/log/cloud-init.log` and `/var/log/cloud-init-output.log`

**Exam Tip:** Supplementary diagnostic knowledge; cloud-init awareness is the official requirement.

</details>

---

[Back to Top](https://github.com/U5vFR315/PUB_LINUX/blob/main/LPIC-1_FLASHCARDS/102-6_Linux_Virtualization_Guest.md#1026--linux-as-a-virtualization-guest)
