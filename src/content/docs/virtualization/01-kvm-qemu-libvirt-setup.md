---
title: "KVM, QEMU and libvirt Setup"
---

## 1. Overview

In this stage, we prepare our Ubuntu HomeLab to run virtual machines.

Our goal is to understand and configure three important technologies:

- **KVM:** Provides virtualization support through the Linux kernel.
- **QEMU:** Creates and runs virtual machines.
- **libvirt:** Provides a management layer to create, start, stop and manage virtual machines.

Instead of directly creating virtual machines, we'll first understand how these tools work together.

By the end of this stage, our Ubuntu host should be ready to run virtual machines.

## 2. Understanding Hardware Virtualization

Before installing virtualization tools, we need to understand whether our physical machine supports virtualization.

Modern processors provide special features that allow multiple operating systems to run inside virtual machines.

These features are called hardware virtualization extensions.

There are two common names:

- **AMD-V:** Hardware virtualization support provided by AMD processors.
- **Intel VT-x:** Hardware virtualization support provided by Intel processors.

Our HomeLab uses an AMD processor, so we'll be checking for AMD-V support.

### Check CPU virtualization support

Run:

```bash
lscpu
```

Look for the `Virtualization` field in the output.

On our AMD system, we expect something similar to:

```text
Virtualization: AMD-V
```

We can also check whether the processor exposes virtualization extensions to Linux:

```bash
grep -E -c '(vmx|svm)' /proc/cpuinfo
```

Here:

- `vmx` represents Intel VT-x.
- `svm` represents AMD-V.
- A result greater than `0` means virtualization extensions are visible to the operating system.

**Why is this important?**

Without hardware virtualization support, running virtual machines can be slower because the system may need to rely on software emulation.

Hardware virtualization allows the virtual machine to execute more efficiently using the processor's virtualization capabilities.

> Note: Having a supported processor is not enough. Virtualization must also be enabled in the system firmware (BIOS/UEFI).

## 3. Understanding KVM

KVM stands for **Kernel-based Virtual Machine**.

It is a virtualization technology built into the Linux kernel.

KVM allows Linux to use hardware virtualization features provided by the processor.

In simple terms:

- The processor provides virtualization capabilities.
- The Linux kernel uses those capabilities through KVM.
- Virtualization software such as QEMU uses KVM to run virtual machines efficiently.

### Check KVM kernel modules

Run:

```bash
lsmod | grep kvm
```

On our AMD system, we expect modules similar to:

```text
kvm_amd
kvm
```

What do these modules do?

- `kvm`: Provides the core KVM functionality.
- `kvm_amd`: Provides AMD-specific virtualization support.

### Check the KVM device

Run:

```bash
ls -l /dev/kvm
```

Expected output will look similar to:

```text
crw-rw---- 1 root kvm ... /dev/kvm
```

`/dev/kvm` is the interface through which userspace applications such as QEMU communicate with the KVM subsystem in the Linux kernel.

If this device is missing, QEMU cannot use KVM acceleration through the normal KVM interface.

**Important:** KVM is not a separate operating system or a standalone application. It is part of the Linux kernel.

## 4. Understanding QEMU

QEMU is a machine emulator and virtualizer.

It creates the virtual hardware that a guest operating system sees.

For example, when we create an Ubuntu Server VM, QEMU provides virtual components such as:

- Virtual CPU
- Virtual RAM
- Virtual disk
- Virtual network interface
- Other virtual devices

The guest operating system interacts with these virtual devices as if they were physical hardware.

### How does QEMU work with KVM?

QEMU can run virtual machines using software emulation, but it can also use KVM to accelerate execution.

The difference is:

- **QEMU:** Creates and manages the virtual machine's hardware environment.
- **KVM:** Allows the virtual machine to use the physical CPU's virtualization capabilities efficiently.

This combination gives us both flexibility and performance.

### Check QEMU installation

Run:

```bash
qemu-system-x86_64 --version
```

This should display the installed QEMU version.

### What is QCOW2?

When we create a virtual machine, it needs a virtual disk to store its operating system, applications and files.

QEMU supports different virtual disk formats. One of them is QCOW2.

QCOW2 stands for QEMU Copy On Write version 2.

Some useful features include:

- Dynamically allocated disk space.
- Snapshots.
- Support for backing files.
- Efficient storage management.

For our HomeLab, we use QCOW2 disk images to store the virtual machines.

## 5. Understanding libvirt

We now understand KVM and QEMU, but managing virtual machines directly through QEMU commands can become difficult.

Imagine managing multiple virtual machines. We would need to remember their configurations, processes, disks and networking details.

This is where libvirt comes in.

**libvirt is a virtualization management layer.**

It provides a common interface to manage virtual machines without requiring us to manually manage every QEMU process.

Using libvirt, we can:

- Create virtual machines.
- Start and stop virtual machines.
- View VM configurations.
- Manage virtual networks.
- Inspect VM status.
- Connect to different virtualization environments.

### Important libvirt tools

| Tool | Purpose |
|---|---|
| libvirtd | Background daemon that manages virtualization resources in traditional libvirt setups |
| virsh | Command-line interface for managing virtual machines |
| virt-install | Command-line tool for creating virtual machines |
| virt-manager | Graphical application for managing virtual machines |

### Understanding virsh connections

We use the following command to connect to the system libvirt instance:

```bash
virsh -c qemu:///system
```

But what does `qemu:///system` mean?

libvirt supports different connection types.

- `qemu:///system`: Connects to the system-wide QEMU/libvirt instance. Virtual machines are managed through the system service.
- `qemu:///session`: Connects to a user-specific QEMU/libvirt instance.

We use `qemu:///system` because we want our virtual machines to be managed at the host level rather than being limited to an individual user's session.

### Explore libvirt

Run:

```bash
virsh -c qemu:///system list --all
```

This displays all virtual machines managed by the system instance, including stopped ones.

To check the libvirt service:

```bash
sudo systemctl status libvirtd
```

The service name can vary with the libvirt packaging and daemon configuration. On systems using modular daemons, the relevant services may include `virtqemud` and `virtnetworkd`.

## 6. How KVM, QEMU and libvirt Work Together

Now let's connect everything we have learned.

Consider what happens when we start a virtual machine:

1. The physical processor provides hardware virtualization support.
2. The Linux kernel provides KVM functionality.
3. QEMU creates the virtual machine and its virtual hardware.
4. QEMU uses KVM to accelerate CPU execution.
5. libvirt manages the virtual machine configuration and lifecycle.

### Architecture diagram

```mermaid
flowchart TB
    HW["Physical Hardware<br/>AMD CPU, RAM and SSD"]
    HOST["Ubuntu Host Operating System"]

    subgraph Kernel["Linux Kernel"]
        KVM["KVM<br/>kvm and kvm_amd"]
    end

    subgraph Userspace["Userspace"]
        LIBVIRT["libvirt<br/>Management Layer"]
        QEMU["QEMU<br/>Virtual Machine Process"]
    end

    VM["Ubuntu Server Virtual Machine"]

    HW --> HOST
    HOST --> Kernel
    HOST --> Userspace
    LIBVIRT --> QEMU
    QEMU --> VM
    KVM -. Hardware Acceleration .-> QEMU
```

The important thing to remember:

- KVM provides kernel-level virtualization support.
- QEMU runs the virtual machine.
- libvirt manages the virtual machine.

They are different components working together, not three names for the same technology.

## 7. Installing the Virtualization Stack

Now that we understand the components, let's look at the packages required to set up virtualization on Ubuntu.

Run:

```bash
sudo apt update
```

Install the required packages:

```bash
sudo apt install qemu-system-x86 qemu-utils libvirt-daemon-system libvirt-clients virtinst
```

### Why are we installing these packages?

| Package | Why we need it |
|---|---|
| qemu-system-x86 | Runs x86 virtual machines |
| qemu-utils | Provides utilities for managing virtual disk images |
| libvirt-daemon-system | Provides system-wide libvirt management |
| libvirt-clients | Provides commands such as `virsh` |
| virtinst | Provides `virt-install` for creating VMs |

We also need to make sure the required services are running.

On traditional libvirt installations:

```bash
sudo systemctl enable --now libvirtd
```

On installations using modular libvirt daemons, the relevant services may be managed separately.

### User permissions

Linux uses groups to control access to certain system resources.

For virtualization, two commonly used groups are:

- `libvirt`: Allows users to manage system libvirt resources.
- `kvm`: Provides access to the KVM device when its permissions are configured for this group.

Add your user to these groups if required:

```bash
sudo usermod -aG libvirt,kvm $USER
```

Log out and log back in for the new group membership to take effect.

Check your groups:

```bash
groups
```

**Security note:** Membership in the `libvirt` group can provide powerful access to host virtualization resources. Only add trusted users.

## 8. Verifying the Installation

After installation, we should verify each component individually.

### 8.1 Verify hardware virtualization

```bash
lscpu | grep Virtualization
```

### 8.2 Verify KVM modules

```bash
lsmod | grep kvm
```

### 8.3 Verify KVM device

```bash
ls -l /dev/kvm
```

### 8.4 Verify QEMU

```bash
qemu-system-x86_64 --version
```

### 8.5 Verify libvirt

```bash
sudo systemctl status libvirtd
```

### 8.6 Verify virsh connectivity

```bash
virsh -c qemu:///system list --all
```

If these checks pass, our virtualization stack is ready to manage virtual machines.

We can also run a host validation tool if it is installed:

```bash
sudo virt-host-validate
```

This checks whether the host meets requirements for virtualization. Some warnings may be unrelated to the KVM/QEMU setup we are using, so inspect each result rather than assuming every warning is a failure.

## 9. Troubleshooting

Some common problems we may encounter:

| Problem | Possible reason |
|---|---|
| `/dev/kvm` does not exist | KVM modules are not loaded or virtualization is unavailable |
| Permission denied on `/dev/kvm` | User does not have the required device permissions |
| `virsh` cannot connect | libvirt daemon is not running or connection URI is incorrect |
| KVM acceleration unavailable | Hardware virtualization is disabled or KVM is not available |
| VM runs slowly | QEMU may be using software emulation instead of KVM acceleration |

Useful commands for initial investigation:

```bash
lscpu
lsmod | grep kvm
ls -l /dev/kvm
groups
sudo systemctl status libvirtd
```

Always investigate the error before reinstalling packages. Reinstalling everything does not necessarily solve a hardware, firmware or permission problem.

## 10. HomeLab Setup Summary

Here is the virtualization stack used in our HomeLab:

| Component | Our setup |
|---|---|
| Physical machine | HP 15s Laptop |
| Host operating system | Ubuntu |
| Processor | AMD x86_64 |
| CPU virtualization | AMD-V |
| Kernel virtualization | KVM |
| Virtual machine execution | QEMU |
| VM management | libvirt |
| CLI management | virsh |
| VM creation | virt-install |
| Virtual disk format | QCOW2 |

### What have we achieved?

We have prepared our Ubuntu host to run virtual machines using KVM, QEMU and libvirt.

Instead of manually managing virtual machine processes, we can use libvirt and its command-line tools to manage our infrastructure.

Our next step is to understand how virtual machines are created, how CPU and memory are allocated, and how virtual disks and operating system installation work.

## 11. Next Step

Continue to:

**[02 - Creating Virtual Machines](./02-creating-virtual-machines.md)**

In the next stage, we will create and understand our Kubernetes control-plane and worker virtual machines.
