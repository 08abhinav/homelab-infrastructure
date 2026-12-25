---
title: "Virtual Machine Networking"
---

This document explains how networking is configured for the virtual
machines (VMs) in the Home lab. It covers the Libvirt default NAT
network, IP address allocation, DHCP reservations, connectivity,
verification, and common troubleshooting steps.

The goal is to make the networking design understandable and
reproducible---not just to record commands.

> **Environment note:** The examples below describe the current Home lab
> configuration. Confirm live values with the verification commands
> before applying changes, because interface names, DHCP ranges, and
> network settings can change.

## 1. Overview

The Home lab runs Ubuntu and uses KVM/QEMU with Libvirt to host the
virtual machines. Libvirt provides a virtual network named `default`.
This network uses NAT (Network Address Translation) and connects the VMs
to each other, to the host, and---through the host---to external
networks.

The current virtual machines are:

  VM                    MAC address           Reserved IPv4 address
  --------------------- --------------------- -----------------------
  `k8s-control-plane`   `52:54:00:a1:63:ad`   `192.168.122.82`
  `k8s-worker-1`        `52:54:00:d0:99:bb`   `192.168.122.186`

The addresses above are DHCP reservations in Libvirt's virtual network.
They are not addresses assigned to the host's physical Wi-Fi interface.

## 2. Understanding Libvirt's Default NAT Network

### 2.1 What is a virtual network?

A virtual network connects VM network interfaces to one another and to
other networks. A VM has a virtual network interface card (vNIC), just
as a physical computer has a network interface card. The hypervisor
presents this virtual interface to the guest operating system.

In our setup, the VM's virtual interface is connected to a host-side TAP
interface. That TAP interface is attached to the Linux bridge `virbr0`.

### 2.2 What is a Linux bridge?

A Linux bridge operates like a virtual Layer 2 switch. It forwards
Ethernet frames between interfaces attached to it.

Libvirt creates `virbr0` for its default virtual network. The VMs' TAP
interfaces connect to this bridge. The bridge provides connectivity
within the virtual network; it is not the same thing as bridging the
host's physical Wi-Fi connection directly into the VMs.

### 2.3 What is NAT?

Network Address Translation (NAT) allows multiple devices on a private
network to communicate with external networks using an address
associated with the host's external interface.

In the default Libvirt NAT arrangement:

1.  A VM sends traffic through its virtual network interface.
2.  The traffic reaches the host through its TAP interface and `virbr0`.
3.  The host routes the traffic and applies NAT for connections leaving
    the virtual network.
4.  Replies return through the host and are forwarded to the originating
    VM.

This is why VMs can normally initiate connections to the internet
without each VM having a directly reachable address on the physical LAN.

### 2.4 Supporting services

  -----------------------------------------------------------------------
  Component                           Responsibility
  ----------------------------------- -----------------------------------
  `virbr0`                            Linux bridge for the Libvirt
                                      virtual network

  TAP interface                       Host-side interface connected to a
                                      VM's virtual NIC

  NAT                                 Translates guest traffic when it
                                      leaves the private virtual network

  DHCP                                Provides IP configuration to guests

  `dnsmasq`                           Commonly provides DHCP and DNS
                                      services for Libvirt virtual
                                      networks

  Default gateway                     Next hop used by VMs to reach
                                      destinations outside their subnet
  -----------------------------------------------------------------------

Libvirt's exact implementation and generated firewall rules can vary
with the host's networking and firewall stack. Inspect the live
configuration rather than assuming every host is identical.

## 3. Network Architecture

The logical traffic path for an outbound connection from a VM is:

``` text
                    External network / Internet
                               |
                         Home router
                               |
                  Home lab physical interface
                               |
                     Host routing + NAT
                               |
                    Libvirt virtual network
                         virbr0
                      192.168.122.1
                               |
                  +------------+------------+
                  |                         |
              TAP interface             TAP interface
                  |                         |
          k8s-control-plane             k8s-worker-1
           192.168.122.82              192.168.122.186
```

The VM-to-bridge path is:

``` text
Guest operating system
        |
Virtual NIC (vNIC)
        |
Host TAP interface
        |
Linux bridge (virbr0)
        |
Libvirt virtual network
```

### 3.1 Current network values

  Setting                     Current value
  --------------------------- -----------------------------------------
  Libvirt network name        `default`
  Network mode                NAT
  Linux bridge                `virbr0`
  Virtual subnet              `192.168.122.0/24`
  Host-side gateway address   `192.168.122.1`
  DHCP range                  Verify with `virsh net-dumpxml default`
  Control-plane VM            `192.168.122.82`
  Worker VM                   `192.168.122.186`

The `/24` prefix represents the subnet mask `255.255.255.0`. The gateway
address belongs to the host-side virtual bridge.

## 4. Understanding IP Address Allocation

### 4.1 IP address and subnet

An IPv4 address identifies an interface on an IP network. A subnet
defines the range of addresses that belong to that network.

For our virtual network:

``` text
Network:       192.168.122.0/24
Subnet mask:   255.255.255.0
Gateway:       192.168.122.1
```

The subnet is private IPv4 address space. It is separate from the Home
lab's physical LAN subnet.

### 4.2 Default gateway

A guest uses its default gateway when it needs to communicate with an IP
address outside its local subnet.

For our VMs, the default gateway is normally `192.168.122.1`, the
address assigned to `virbr0` on the host.

Check the gateway from inside a VM:

``` bash
ip route
```

A default route should resemble:

``` text
default via 192.168.122.1 dev <guest-interface>
```

The guest interface name may differ.

### 4.3 DHCP and MAC addresses

DHCP (Dynamic Host Configuration Protocol) provides network
configuration to a guest, including its IP address, subnet information,
gateway, and DNS settings.

A MAC address identifies a network interface at Layer 2. Libvirt can use
a VM's MAC address to reserve a consistent IP address for that VM.

This is useful for infrastructure because administration scripts, SSH
configuration, and cluster configuration can rely on predictable VM
addresses.

## 5. Configuring Static DHCP Leases

We use DHCP reservations (also called static DHCP leases) so that each
VM receives a predictable IP address while the guest still obtains its
network configuration through DHCP.

A reservation associates a VM's MAC address with an IP address in the
Libvirt network configuration.

### 5.1 Why use DHCP reservations?

There are two common ways to give a VM a predictable IP address:

-   **Static address inside the guest:** Configure the address directly
    in the guest operating system.
-   **DHCP reservation:** Configure the DHCP server to offer a specific
    address to a known MAC address.

We use DHCP reservations because the address assignment is managed
centrally by Libvirt, while the guest can continue using DHCP.

### 5.2 Inspect the current configuration

Run these commands on the Home lab host:

``` bash
# List all Libvirt virtual networks
virsh net-list --all

# Display information about the default network
virsh net-info default

# Display the complete network XML
virsh net-dumpxml default

# Display current DHCP leases
virsh net-dhcp-leases default
```

The network XML contains the bridge, IP configuration, DHCP range, and
any configured host reservations.

### 5.3 Example DHCP configuration

The relevant part of a network XML configuration can look like this:

``` xml
<ip address='192.168.122.1' netmask='255.255.255.0'>
  <dhcp>
    <range start='192.168.122.2' end='192.168.122.254'/>

    <host mac='52:54:00:a1:63:ad'
          name='k8s-control-plane'
          ip='192.168.122.82'/>

    <host mac='52:54:00:d0:99:bb'
          name='k8s-worker-1'
          ip='192.168.122.186'/>
  </dhcp>
</ip>
```

> This is an illustrative excerpt, not a complete replacement for the
> network XML. Preserve the existing network definition and its other
> settings when editing it.

### 5.4 Editing the network definition

To edit the persistent definition:

``` bash
virsh net-edit default
```

Add or update the appropriate `<host>` entries inside the existing
`<dhcp>` element. Do not create duplicate reservations for the same MAC
address or IP address.

After editing, inspect the saved definition:

``` bash
virsh net-dumpxml default
```

Applying network changes can briefly interrupt guest connectivity. Plan
the change when the VMs can tolerate a network interruption, and
understand the effect of restarting the virtual network before doing so.
Do not restart the network casually on a running cluster.

If the network definition was changed persistently but the running
network has not picked up the change, schedule an appropriate
reload/restart or use a supported live network update. Verify the result
with `virsh net-dumpxml default` and `virsh net-dhcp-leases default`.

### 5.5 Verify the VM's MAC address

On the host:

``` bash
virsh domiflist k8s-control-plane
virsh domiflist k8s-worker
```

The MAC address in the VM interface listing must match the MAC address
in the DHCP reservation. Use the actual domain name shown by:

``` bash
virsh list --all
```

Then check the assigned address inside each guest:

``` bash
ip addr
ip route
```

## 6. Connecting Virtual Machines to the Network

A VM must have a virtual network interface connected to the intended
Libvirt network.

Inspect the interfaces attached to a VM:

``` bash
virsh domiflist k8s-control-plane
virsh domiflist k8s-worker
```

For our setup, the interface should be connected to the `default`
network and use the `virtio` model.

A typical listing looks like:

``` text
Interface   Type      Source    Model    MAC
-------------------------------------------------------------
vnet0       network   default   virtio   52:54:00:a1:63:ad
```

The exact host-side interface name (for example, `vnet0` or `vnet1`) can
change when VMs are started or stopped. Do not treat it as a permanent
identifier.

### Why VirtIO?

VirtIO is a paravirtualized device model designed for efficient I/O
between a guest and the hypervisor. It avoids emulating some of the
behavior of older physical network hardware and is commonly used for KVM
guests.

## 7. Verifying Network Configuration

Use these commands on the Home lab host to inspect the virtual network.

### 7.1 Inspect the bridge and interfaces

``` bash
ip addr show virbr0
bridge link
ip link show
```

-   `ip addr show virbr0` displays the bridge's address and state.
-   `bridge link` displays interfaces attached to Linux bridges.
-   `ip link show` lists network interfaces on the host.

### 7.2 Inspect Libvirt network state

``` bash
virsh net-list --all
virsh net-info default
virsh net-dumpxml default
virsh net-dhcp-leases default
```

### 7.3 Inspect VM interfaces

``` bash
virsh domiflist k8s-control-plane
virsh domiflist k8s-worker
```

### 7.4 Inspect networking inside a VM

Run inside each guest:

``` bash
# Show interfaces and assigned addresses
ip addr

# Show routes and default gateway
ip route

# Show DNS resolver configuration
resolvectl status

# Test the virtual gateway
ping -c 4 192.168.122.1

# Test an external IP address
ping -c 4 1.1.1.1

# Test DNS resolution
getent hosts example.com
```

These checks isolate different parts of the connection:

-   If the gateway cannot be reached, investigate the guest interface,
    TAP interface, bridge, and virtual network.
-   If the gateway works but an external IP does not, investigate host
    forwarding, NAT, and firewall rules.
-   If an external IP works but DNS lookup fails, investigate DNS
    configuration.

A failed ping alone does not prove that a network path is broken; some
destinations or firewalls block ICMP. Use additional TCP-based tests
when necessary.

## 8. Network Connectivity and Communication

Understanding which systems can initiate connections is important for
administration and security.

  -----------------------------------------------------------------------
  Source                  Destination             Expected behavior in
                                                  this setup
  ----------------------- ----------------------- -----------------------
  Home lab host           VM                      Host can normally
                                                  initiate connections to
                                                  guests on the virtual
                                                  network

  VM                      Home lab host           Guest can normally
                                                  reach the host-side
                                                  virtual gateway

  VM                      Another VM              Guests on the same
                                                  virtual network can
                                                  normally communicate

  VM                      Internet                Outbound traffic is
                                                  normally allowed
                                                  through NAT

  External LAN machine    VM                      Unsolicited inbound
                                                  connections are not
                                                  directly exposed by
                                                  default
  -----------------------------------------------------------------------

These are expected defaults, not a substitute for checking firewall
rules, guest firewalls, Libvirt network settings, and host routing.

### 8.1 Home lab to VM

The Home lab host is directly connected to the Libvirt virtual network
through `virbr0`. This allows us to administer guests from the host
without connecting to each VM through the physical LAN.

For example:

``` bash
ssh <guest-user>@192.168.122.82
ssh <guest-user>@192.168.122.186
```

Replace `<guest-user>` with the actual username configured inside the
guest.

### 8.2 VM to VM

Both VMs are connected to the same Libvirt default virtual network. They
can normally communicate using their private addresses:

``` bash
ping -c 4 192.168.122.186
```

Run this from the control-plane VM to test connectivity to the worker.
Guest firewalls and network filtering can still affect the result.

### 8.3 VM to internet

The default NAT network normally allows VMs to initiate outbound
connections. The host performs the forwarding and address translation.

Test the route and DNS separately:

``` bash
ip route
ping -c 4 1.1.1.1
getent hosts example.com
```

### 8.4 External machine to VM

NAT does not automatically make a guest directly reachable from other
devices on the physical LAN. Inbound access generally requires an
intentional mechanism such as port forwarding, routing, or a VPN.

For this lab, we use the Home lab as the administration point rather
than exposing VM services directly to the LAN.

## 9. Network Access and Security Considerations

### 9.1 NAT is not a complete security boundary

NAT changes how addresses are presented across network boundaries. It is
not, by itself, a complete firewall or security policy.

Actual access depends on host firewall rules, Libvirt's network
filtering, guest firewall rules, and routing configuration.

### 9.2 Administration through Tailscale

Our administration path is:

``` text
Mac
 |
Tailscale
 |
Home lab (Ubuntu host)
 |
Libvirt virtual network (virbr0)
 |
Kubernetes VMs
```

The Home lab is the jump box for VM administration. Tailscale
connectivity to the host does not automatically make the VMs Tailscale
nodes or advertise the Libvirt subnet to other tailnet devices.

To reach a VM from another Tailscale device, an explicit design is
required---for example, SSH through the Home lab, a subnet router, or
installing Tailscale in the VM. Each option has different routing and
security implications.

### 9.3 Practical security practices

-   Avoid exposing VM services to external networks unless there is a
    clear requirement.
-   Keep host and guest firewall rules intentional.
-   Restrict SSH access to trusted paths.
-   Use key-based SSH authentication where practical.
-   Verify listening services and firewall rules when troubleshooting
    access.
-   Document any port forwarding or subnet routing that is introduced
    later.

## 10. Troubleshooting

### 10.1 VM does not receive an IP address

Check the virtual network state on the host:

``` bash
virsh net-list --all
virsh net-info default
virsh net-dhcp-leases default
```

Check that the VM interface is attached to the expected network:

``` bash
virsh domiflist <vm-name>
```

Inside the guest:

``` bash
ip link
ip addr
ip route
```

Confirm that the guest interface is up and configured to use DHCP. Also
verify that the DHCP reservation MAC address matches the VM's actual MAC
address.

### 10.2 VM cannot reach the gateway

Inside the guest:

``` bash
ip addr
ip route
ping -c 4 192.168.122.1
```

On the host:

``` bash
ip addr show virbr0
bridge link
virsh net-info default
```

Check the VM interface, TAP attachment, bridge state, and
firewall/network filtering.

### 10.3 VM can reach the gateway but not the internet

Check:

``` bash
# Inside the VM
ip route
ping -c 4 1.1.1.1
getent hosts example.com

# On the Home lab host
ip route
virsh net-dumpxml default
```

Investigate host IP forwarding, NAT rules, firewall configuration, and
upstream connectivity. Do not flush firewall rules as a troubleshooting
shortcut.

### 10.4 VM has internet connectivity but DNS fails

Check the guest's resolver configuration:

``` bash
resolvectl status
cat /etc/resolv.conf
getent hosts example.com
```

Investigate the DNS configuration supplied by DHCP and the DNS
forwarding service used by the Libvirt network.

### 10.5 Host cannot SSH into a VM

First distinguish network reachability from an SSH service problem:

``` bash
# From the Home lab host
ping -c 4 192.168.122.82
nc -vz 192.168.122.82 22
```

Inside the guest:

``` bash
sudo systemctl status ssh
sudo ss -lntp | grep ':22'
sudo ufw status
```

Also verify the guest IP address, SSH service, guest firewall, and the
username/key used for authentication.

### 10.6 VM-to-VM communication fails

From one guest, test the other guest's address:

``` bash
ping -c 4 192.168.122.186
```

Then check both guests' IP addresses and routes, guest firewall rules,
and the host's bridge/network filtering.

## 11. Useful Command Reference

  Command                           Purpose
  --------------------------------- ----------------------------------------
  `virsh net-list --all`            List Libvirt networks
  `virsh net-info default`          Show virtual network state and details
  `virsh net-dumpxml default`       Display network XML
  `virsh net-dhcp-leases default`   Display DHCP leases
  `virsh domiflist <vm-name>`       Display a VM's network interfaces
  `ip addr`                         Display interface addresses
  `ip route`                        Display routing table
  `ip neigh`                        Display neighbor cache
  `bridge link`                     Display bridge-connected interfaces
  `ss -lntp`                        Display listening TCP sockets
  `ping`                            Test IP reachability
  `getent hosts`                    Test name resolution

## 12. Summary

The Home lab uses Libvirt's default NAT virtual network to provide
connectivity to its KVM/QEMU virtual machines.

The key pieces are:

-   `virbr0` provides the host-side Linux bridge.
-   VM virtual NICs connect to the bridge through TAP interfaces.
-   DHCP provides guest network configuration.
-   MAC-based DHCP reservations give our VMs predictable IP addresses.
-   NAT allows guests to initiate outbound connections through the Home
    lab host.
-   The Home lab acts as the administration/jump box for the VMs, with
    Tailscale providing remote access to the host.

This networking foundation is used by the Kubernetes control-plane and
worker VMs. Kubernetes pod networking and the Flannel CNI operate at a
separate layer and are documented in the Kubernetes networking section.
