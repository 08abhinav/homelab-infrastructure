---
title: "Networking and Remote Setup"
---

## Overview

After completing the initial HomeLab setup, the next step is to establish basic network connectivity and remote administration.

In this stage, we will configure the HomeLab machine to communicate with other devices on the local network and allow remote administration from our Mac.

We will install and configure essential networking tools, understand how devices discover each other on a network, configure SSH access, and introduce basic firewall management.

### Objectives

By the end of this stage, we should be able to:

- Identify the HomeLab's network interfaces and IP addresses.
- Understand basic network configuration and routing.
- Discover neighboring devices on the local network.
- Install and configure OpenSSH Server.
- Configure UFW to manage incoming network traffic.
- Establish an SSH connection from Mac to HomeLab.
- Understand how SSH traffic travels across the local network.
- Troubleshoot basic network connectivity issues.

---

## 1. Installing Essential Networking Tools

Before configuring remote access, we need a few essential utilities.

### 1.1 Update package repositories

First, update the package repositories and upgrade existing packages.

```bash
sudo apt update
sudo apt upgrade -y
```

### 1.2 Install OpenSSH Server

OpenSSH allows us to remotely access and administer the HomeLab machine through an encrypted connection.

Install the OpenSSH server:

```bash
sudo apt install openssh-server -y
```

Verify the SSH client version:

```bash
ssh -V
```

**Note:** This command checks the installed SSH client version. It does not verify whether the SSH server is running.

Check the SSH server service:

```bash
sudo systemctl status ssh
```

Enable SSH to start automatically during system boot:

```bash
sudo systemctl enable ssh
```

Start the SSH service:

```bash
sudo systemctl start ssh
```

Alternatively, both operations can be performed using a single command:

```bash
sudo systemctl enable --now ssh
```

#### Understanding systemctl enable vs start vs enable --now

Before moving forward, it is important to understand what these commands actually do.

**1. `sudo systemctl enable ssh`**

- Configures the SSH service to start automatically during system boot.
- It does not immediately start the service.
- Systemd generally creates the necessary symbolic link in the appropriate target's `.wants` directory.

**2. `sudo systemctl start ssh`**

- Starts the SSH service immediately.
- The service continues running even after the current terminal session or user login ends.
- It does not configure the service to start automatically during the next system boot.

**3. `sudo systemctl enable --now ssh`**

- Enables the service for automatic startup during boot.
- Starts the service immediately.
- Combines the functionality of `enable` and `start`.

The important distinction is that system services are managed by systemd, not by individual terminal sessions.

### 1.3 Install UFW

UFW (Uncomplicated Firewall) provides a simpler interface for managing Linux firewall rules.

Install UFW:

```bash
sudo apt install ufw -y
```

Verify the installation:

```bash
sudo ufw version
```

### 1.4 Install network diagnostic utilities

Install some additional networking utilities:

```bash
sudo apt install iproute2 iputils-ping net-tools dnsutils traceroute -y
```

These utilities will help us:

- Inspect network interfaces and IP addresses.
- Test connectivity between devices.
- Inspect neighboring devices.
- Troubleshoot DNS resolution.
- Trace network paths.

---

## 2. Understanding the HomeLab Network

Before attempting a remote connection, we need to understand how our HomeLab is connected to the network.

### 2.1 Identify network interfaces

Linux provides the `ip` utility to inspect and manage network interfaces.

Display all network interfaces:

```bash
ip link show
```

![Network interfaces using ip link show](./screenshots/Ip-link-show.png)

Display interfaces with their IP addresses:

```bash
ip -br addr
```

![Network interfaces with IP addresses](./screenshots/ip-addr.png)

Display detailed interface configuration:

```bash
ip addr show
```

![Detailed network interface configuration](./screenshots/ip-addr-show.png)

Things to observe:

- Interface name (for example, `wlo1`).
- MAC address.
- IPv4 address.
- Network prefix.
- Interface state.

**Understanding the output:**

- `wlo1`: Represents the wireless network interface in this setup.
- `UP`: Indicates that the interface is administratively enabled.
- `LOWER_UP`: Indicates that the physical/link layer is operational.
- `link/ether`: Represents the MAC address.
- `inet`: Represents the IPv4 address and network prefix.

### 2.2 Identify the current IP address

To quickly retrieve the IP addresses assigned to the HomeLab:

```bash
hostname -I
```

![HomeLab IP address using hostname -I](./screenshots/hostname-I.png)

This command displays the IP addresses assigned to the machine.

We will use the IPv4 address to establish communication between Mac and HomeLab.

### 2.3 Identify the default gateway

Every device needs to know where to send traffic when the destination is outside its local network.

Display the routing table:

```bash
ip route
```

![HomeLab routing table](./screenshots/ip-route.png)

Look for the default route:

```text
default via <gateway-ip> dev <interface>
```

The gateway is generally our router, which forwards traffic between our local network and other networks.

For example:

```text
default via 192.168.31.1 dev wlo1
```

Here:

- `192.168.31.1` is the default gateway.
- `wlo1` is the network interface used to reach the gateway.

### 2.4 Understand DNS configuration

DNS (Domain Name System) translates human-readable domain names into IP addresses.

Inspect DNS configuration:

```bash
resolvectl status
```

Test DNS resolution:

```bash
nslookup google.com
```

This helps us understand which DNS servers are configured and whether domain name resolution is working.

### 2.5 Understand our network topology

Based on our initial configuration, the basic network topology looks like this:

| Component | Description |
|---|---|
| HomeLab | HP 15s running Ubuntu |
| Management workstation | Mac |
| Network interface | Wi-Fi interface (`wlo1`) |
| IPv4 address | Assigned by the router |
| Default gateway | Local router |
| Network prefix | Based on the assigned subnet |

Record the actual IP address, gateway and network prefix from your own system rather than hardcoding them.

---

## 3. Discovering Neighboring Devices

Devices on a local network need to discover the link-layer addresses of other devices before communicating directly over Ethernet or Wi-Fi.

For IPv4, this is where ARP (Address Resolution Protocol) comes into play.

### 3.1 Inspect the neighbor table

Linux maintains a neighbor table containing IP-to-MAC address mappings.

Display the neighbor table:

```bash
ip neigh show
```

![Neighbor table using ip neigh show](./screenshots/ip-neigh-show.png)

This displays known neighboring IP-to-MAC address mappings and their states.

Copy an IP address belonging to another device on your local network. We will use it in the following steps.

### 3.2 Inspect the ARP table

We can also inspect the ARP table using the `arp` utility:

```bash
arp -a
```

This provides another way to inspect IPv4-to-MAC address mappings.

### 3.3 Test connectivity with another device

Now that we have identified another device on the network, let's test connectivity.

**From HomeLab:**

```bash
ping <mac-ip-address>
```

![Ping from HomeLab to Mac](./screenshots/ping.png)

**From Mac:**

```bash
ping <homelab-ip-address>
```

<!-- ![Ping from Mac to HomeLab](./screenshots/ping-remote.png) -->

Observe whether both devices can communicate.

Press `Ctrl + C` to stop the ping command.

### 3.4 Understand ARP resolution

When a device wants to communicate with another device on its local subnet, it needs the destination MAC address.

If the MAC address is unknown, the sender broadcasts an ARP request asking which device owns the destination IPv4 address.

The device with the matching IP address responds with its MAC address.

The sender can then use this information to construct Ethernet or Wi-Fi frames for communication.

Inspect the neighbor table again:

```bash
ip neigh show
```

Observe how entries are populated and how their states change.

Some common neighbor states include:

- `REACHABLE`: The neighbor was recently confirmed reachable.
- `STALE`: The entry exists, but its reachability has not been recently confirmed.
- `DELAY`: The kernel is waiting before actively probing the neighbor.
- `PROBE`: The kernel is actively checking reachability.
- `FAILED`: Neighbor resolution or reachability confirmation failed.

**Important:** ARP is used for IPv4 communication on a local network. If the destination is outside the local subnet, the sender resolves the MAC address of its default gateway instead of the remote destination.

---

## 4. Configuring OpenSSH Server

SSH (Secure Shell) provides encrypted remote access to the HomeLab.

We have already installed OpenSSH Server. Now let's understand how the SSH daemon operates.

### 4.1 Verify the SSH daemon

Check the SSH service:

```bash
sudo systemctl status ssh
```

The expected service state is:

```text
Active: active (running)
```

### 4.2 Verify the SSH listening port

Check whether SSH is listening on its default TCP port:

```bash
sudo ss -tlnp | grep ':22'
```

By default, OpenSSH listens on TCP port 22.

Understanding the command:

- `-t`: Display TCP sockets.
- `-l`: Display listening sockets.
- `-n`: Display numerical addresses and ports.
- `-p`: Display the process associated with the socket.

### 4.3 Inspect SSH configuration

Open the SSH server configuration file:

```bash
sudo nano /etc/ssh/sshd_config
```

Initially, we will retain the default configuration and understand the important directives before making security-related changes.

Useful directives to understand:

- `Port`
- `PermitRootLogin`
- `PubkeyAuthentication`
- `PasswordAuthentication`

After making any configuration changes, validate the configuration:

```bash
sudo sshd -t
```

If the configuration is valid, reload the SSH service:

```bash
sudo systemctl reload ssh
```

---

## 5. Configuring UFW Firewall

A running SSH service does not automatically mean that incoming connections are permitted by the firewall.

This is where UFW comes into play.

### 5.1 Check firewall status

```bash
sudo ufw status verbose
```

This displays the current firewall state and configured rules.

### 5.2 Configure default firewall policies

For our initial setup, we can use the following policies:

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
```

This means:

- Incoming connections are denied unless explicitly permitted.
- Outgoing connections are allowed by default.

### 5.3 Allow SSH traffic

Before enabling UFW, we must explicitly allow SSH traffic.

```bash
sudo ufw allow OpenSSH
```

Alternatively, we can specify the port and protocol directly:

```bash
sudo ufw allow 22/tcp
```

### 5.4 Enable UFW

Once the SSH rule is in place, enable the firewall:

```bash
sudo ufw enable
```

### 5.5 Verify firewall rules

```bash
sudo ufw status numbered
```

We should see the SSH rule allowing incoming TCP traffic on port 22.

**Important:** When working remotely, always ensure that your SSH access is permitted before enabling or modifying firewall rules. Otherwise, you could lock yourself out of the machine.

### 5.6 Understand firewall traffic direction

There are three important traffic directions to understand:

- Incoming traffic: Connections initiated by other devices towards our HomeLab.
- Outgoing traffic: Connections initiated by our HomeLab towards other devices.
- Forwarded traffic: Traffic passing through our machine from one network interface to another.

We will use this knowledge later when securing services running inside our Kubernetes cluster.

---

## 6. Establishing SSH Connectivity from Mac

Now that OpenSSH is running and the firewall permits SSH traffic, we can attempt a remote connection.

### 6.1 Identify the HomeLab hostname

Until now, our terminal prompt displays something similar to:

```text
abhinav-negi@homelab
```

Instead of remembering the machine's IP address every time, we can give the machine a hostname.

Set the system hostname:

```bash
sudo hostnamectl set-hostname homelab
```

Verify the change:

```bash
hostnamectl
```

Open a new terminal or start a new login session to see the updated hostname in your shell prompt.

**Note:** Changing the system hostname does not automatically guarantee that other devices on the LAN can resolve it. For that, we need DNS or a working local name-resolution mechanism such as mDNS.

### 6.2 Connect from Mac

First, identify the HomeLab's IP address:

```bash
hostname -I
```

On Mac, initiate an SSH connection:

```bash
ssh <username>@<homelab-ip-address>
```

For example:

```bash
ssh username@192.168.x.x
```

On the first connection, SSH may ask us to verify the server's host key.

After verifying the fingerprint, accept the connection and authenticate.

### 6.3 Verify the remote session

Once connected, execute:

```bash
hostname
whoami
ip -br addr
```

We should now be able to administer the HomeLab from Mac without physically accessing it.

### 6.4 Optional: Use a hostname instead of an IP address

If mDNS is configured and working on both devices, we may be able to connect using:

```bash
ssh <username>@homelab.local
```

Alternatively, we can configure an SSH alias on Mac in `~/.ssh/config`:

```sshconfig
Host homelab
    HostName <homelab-ip-address>
    User <username>
```

Then connect using:

```bash
ssh homelab
```

This avoids repeatedly typing the username and IP address.

For a more reliable setup, we can configure a DHCP reservation on the router so that HomeLab receives the same IP address consistently.

---

## 7. Understanding SSH Traffic Flow

A successful SSH connection involves several networking and operating-system components.

### High-level flow

1. The Mac initiates an SSH connection to the HomeLab's IP address.
2. The operating system determines whether the destination belongs to the local subnet.
3. If it does, the Mac resolves the HomeLab's MAC address using ARP if necessary.
4. The Mac establishes a TCP connection to port 22.
5. The HomeLab receives the incoming traffic.
6. UFW evaluates the firewall rules.
7. The SSH daemon (`sshd`) accepts the connection.
8. SSH performs host verification, key exchange and user authentication.
9. An encrypted remote session is established.

### Important components

| Component | Responsibility |
|---|---|
| ARP | Resolves IPv4 addresses to MAC addresses on the local network |
| IP | Handles logical addressing and routing |
| TCP | Provides reliable transport |
| UFW | Manages firewall rules |
| SSH daemon | Handles incoming SSH connections |
| SSH authentication | Verifies the connecting client |

---

## 8. Troubleshooting

During the initial setup, we may encounter different connectivity problems.

Understanding the underlying cause is more important than simply restarting services.

| Problem | What to investigate |
|---|---|
| Connection timed out | Routing, firewall, connectivity and network isolation |
| Connection refused | SSH service and listening port |
| No route to host | Routing and network reachability |
| Permission denied | Username and SSH authentication |
| ARP incomplete | Local network connectivity and neighbor resolution |
| SSH works locally but not remotely | Firewall, interface binding and network configuration |

Useful diagnostic commands:

```bash
ip route
ip neigh show
sudo ss -tlnp
sudo ufw status verbose
sudo journalctl -u ssh -n 50
```

### Important learning from troubleshooting

A successful SSH connection requires multiple components to work together.

For example:

- The HomeLab must have a reachable IP address.
- The network must provide a valid route.
- The SSH daemon must be running and listening.
- The firewall must permit the connection.
- The SSH authentication process must succeed.

A failure in any one of these components can prevent remote access.

---

## 9. Outcome

At the end of this stage, we should have:

- A working SSH server on the HomeLab.
- UFW configured with an appropriate SSH access rule.
- Basic understanding of IP addressing and routing.
- Knowledge of ARP and neighboring device discovery.
- Successful remote access from Mac to HomeLab.
- A basic understanding of how SSH traffic travels across the network.
- Basic troubleshooting knowledge for network connectivity.

---

## 10. Next Stage

With networking and remote administration established, we can move towards virtualization.

The next stage will focus on preparing the HomeLab to host virtual machines using KVM, QEMU and libvirt, which will eventually become the foundation of our Kubernetes environment.
