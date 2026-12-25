---
title: "Creating Virtual Machines"
---

## 1. Overview

Now that our Ubuntu HomeLab is ready to run virtual machines using KVM, QEMU and libvirt, it's time to create virtual machines.

A virtual machine (VM) behaves like an independent computer. It has its own operating system, virtual CPU, memory, disk and network interface.

For our HomeLab, we will create two Ubuntu Server virtual machines:

- **k8s-control-plane:** Will run the Kubernetes control-plane components.
- **k8s-worker-1:** Will run application workloads.

Our objective is not just to create two VMs, but also to understand what happens behind the scenes when a virtual machine is created.

## 2. What do we need before creating a VM?

Before creating a virtual machine, we need to decide how much of our physical hardware should be allocated to it.

A virtual machine requires the following resources:

| Resource | Purpose |
|---|---|
| vCPU | Virtual processor used by the guest OS |
| RAM | Memory allocated to the guest OS |
| Virtual disk | Stores the guest OS, applications and files |
| ISO image | Used to install the guest operating system |
| Network interface | Allows the VM to communicate with other systems |

These resources are provided by the host through QEMU and managed using libvirt.

## 3. Understanding VM Resource Allocation

Our HomeLab has limited physical resources, so we need to allocate them carefully.

### 3.1 Virtual CPUs

A vCPU is a virtual processor presented to the guest operating system.

For example, if we allocate two vCPUs to a VM, Ubuntu inside that VM will see two processors.

However, this does not mean that we physically reserve two CPU cores exclusively for that VM.

The host Linux scheduler manages CPU execution across the host and virtual machines.

Check the physical CPU information:

```bash
lscpu
```

Check how many logical CPUs are available:

```bash
nproc
```

### 3.2 Virtual Memory

RAM is allocated to the virtual machine so that its guest operating system and applications can run.

For example, if we allocate 2 GB RAM to a VM, that memory becomes available to the guest.

However, the host also needs memory for Ubuntu Desktop, QEMU processes and other applications.

Check available memory:

```bash
free -h
```

We need to monitor memory usage carefully because our HomeLab has limited usable RAM.

### 3.3 Virtual Disk

A virtual disk is a file on the host that behaves like a physical disk inside the guest operating system.

For example, a VM may see a 20 GB disk even though the host stores it as a QCOW2 file.

Our virtual disks are stored under:

```bash
/var/lib/libvirt/images/
```

Check the available storage:

```bash
df -h /
```

List existing virtual disk images:

```bash
sudo ls -lh /var/lib/libvirt/images/
```

### 3.4 ISO Image

An ISO image is a file containing the installation media for an operating system.

We use the Ubuntu Server ISO to install Ubuntu inside our virtual machines.

Our installation ISO is stored under:

```bash
/var/lib/libvirt/boot/
```

Check the available ISO images:

```bash
sudo ls -lh /var/lib/libvirt/boot/
```

## 4. Understanding Virtual Machine Networking

Every VM needs a network interface to communicate with other systems.

libvirt provides virtual networks that connect virtual machines to the host and, depending on the network configuration, external networks.

For our HomeLab, we use the default libvirt NAT network.

Its configuration uses:

- Virtual bridge: `virbr0`
- Gateway: `192.168.122.1`
- Network: `192.168.122.0/24`
- DHCP: Assigns IP addresses to connected VMs.

The VMs can communicate through this virtual network.

We'll explore the networking configuration in more detail in a separate document.

## 5. Creating Virtual Machines with virt-install

`virt-install` is a command-line tool used to create virtual machines through libvirt.

It allows us to define:

- VM name
- CPU allocation
- Memory allocation
- Virtual disk
- Installation ISO
- Network interface
- Operating system installation options

Instead of manually creating a QEMU process, we provide the VM configuration to libvirt.

### 5.1 Example: Creating a Control Plane VM

The following is an example command for creating a VM:

```bash
sudo virt-install \
  --name k8s-control-plane \
  --memory 2048 \
  --vcpus 2 \
  --disk path=/var/lib/libvirt/images/k8s-control-plane.qcow2,size=20,format=qcow2 \
  --cdrom /var/lib/libvirt/boot/ubuntu-24.04.3-live-server-amd64.iso \
  --network network=default,model=virtio \
  --os-variant ubuntu24.04 \
  --graphics spice \
  --noautoconsole
```

### Understanding the command

| Option | Purpose |
|---|---|
| `--name` | Name of the virtual machine |
| `--memory` | RAM allocated in MiB |
| `--vcpus` | Number of virtual CPUs |
| `--disk` | Defines the virtual disk |
| `--cdrom` | Specifies the operating system ISO |
| `--network` | Connects the VM to a libvirt network |
| `--os-variant` | Describes the guest operating system |
| `--graphics` | Configures graphical console access |
| `--noautoconsole` | Prevents automatic console attachment |

**Important:** This is an example of the command structure. Our actual VM configuration should be documented using the commands and settings we used when creating the existing machines.

## 6. Installing Ubuntu Server

Once the VM is created, it boots from the Ubuntu Server ISO.

During installation, we configure:

1. Language and keyboard layout.
2. Network configuration.
3. Storage configuration.
4. User account and hostname.
5. OpenSSH server, if required.
6. Additional packages, if required.

After installation, the VM boots into its own Ubuntu Server operating system.

At this point, the VM behaves like an independent Linux machine.

## 7. Managing Virtual Machines

After creating a VM, we can manage it using `virsh`.

### List all virtual machines

```bash
virsh -c qemu:///system list --all
```

### Start a VM

```bash
virsh -c qemu:///system start k8s-control-plane
```

### Shut down a VM gracefully

```bash
virsh -c qemu:///system shutdown k8s-control-plane
```

### Forcefully stop a VM

```bash
virsh -c qemu:///system destroy k8s-control-plane
```

**Note:** `destroy` immediately stops the VM. It does not delete the virtual machine or its disk.

### Get VM information

```bash
virsh -c qemu:///system dominfo k8s-control-plane
```

### View VM configuration

```bash
virsh -c qemu:///system dumpxml k8s-control-plane
```

The XML output contains the VM's configuration, including CPU, memory, disk, network and device information.

### Access the VM console

```bash
virsh -c qemu:///system console k8s-control-plane
```

To exit the console session, use:

```text
Ctrl + ]
```

## 8. Understanding Our VM Architecture

Our HomeLab now contains two virtual machines running on a single physical laptop.

```mermaid
flowchart TB
    HW["HP 15s Physical Laptop"]
    HOST["Ubuntu Host OS"]
    KVM["KVM + QEMU + libvirt"]

    subgraph VMS["Virtual Machines"]
        CP["k8s-control-plane<br/>Ubuntu Server"]
        WK["k8s-worker-1<br/>Ubuntu Server"]
    end

    HW --> HOST
    HOST --> KVM
    KVM --> CP
    KVM --> WK
```

Both virtual machines share the physical resources of the HomeLab.

This allows us to simulate a multi-node infrastructure without purchasing separate physical machines.

## 9. Understanding the Limitations

Virtualization gives us flexibility, but it does not create additional physical resources.

Our HomeLab has limited RAM and CPU resources.

Running multiple VMs can cause:

- High memory consumption.
- CPU contention.
- Slower application performance.
- Increased disk usage.

We should monitor the host while running both VMs.

Useful commands:

```bash
free -h
```

```bash
top
```

```bash
virsh -c qemu:///system list
```

## 10. Final Setup

Our virtualization environment now contains:

| VM | Purpose | Operating System |
|---|---|---|
| k8s-control-plane | Kubernetes control plane | Ubuntu Server |
| k8s-worker-1 | Kubernetes workloads | Ubuntu Server |

Both VMs are managed through libvirt and run using QEMU with KVM acceleration.

### What have we learned?

- How virtual CPUs and RAM are allocated.
- How virtual disks work.
- Why ISO images are required.
- How `virt-install` creates virtual machines.
- How Ubuntu Server is installed inside a VM.
- How to manage VMs using `virsh`.
- How multiple VMs share physical resources.

## 11. Next Step

Continue to:

**[03 - Virtual Machine Networking](./03-virtual-machine-networking.md)**

In the next stage, we'll understand how our virtual machines communicate with each other, how libvirt NAT works, how `virbr0` is created, and how the host provides network connectivity to the VMs.
