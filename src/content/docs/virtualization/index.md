---
title: "Virtualization"
---

## Overview

After preparing the physical machine and establishing basic network connectivity, the next step is to introduce virtualization into our HomeLab.

The goal is to transform a single physical laptop into an environment capable of hosting multiple independent systems. Instead of installing Kubernetes components directly on the Ubuntu host, we will create separate virtual machines that will eventually act as Kubernetes cluster nodes.

This approach allows us to experiment with infrastructure, simulate multiple servers, understand resource allocation, and troubleshoot distributed systems without requiring multiple physical machines.

We will explore how virtualization works, why it is required, the problems it solves, and why we selected KVM, QEMU and libvirt for our environment.

## 1. Why Virtualization?

Imagine we want to build a Kubernetes cluster consisting of:

- One control-plane node.
- One worker node.

Traditionally, we would need multiple physical machines to represent these independent systems.

Each machine would require its own CPU, RAM, storage, operating system and network connectivity.

For a personal HomeLab, purchasing and maintaining multiple physical machines introduces additional costs, power consumption and hardware requirements.

Virtualization solves this problem by allowing us to create multiple virtual computers on top of a single physical machine.

Each virtual machine behaves like an independent computer with its own:

- Virtual CPU.
- Allocated memory.
- Virtual storage.
- Operating system.
- Network interface.
- Processes and services.

These resources are provided by the underlying physical host through a virtualization layer.

### 1.1 What problem does a virtual machine solve?

A virtual machine solves several infrastructure problems:

**1. Hardware dependency**

We no longer need a separate physical computer for every server we want to run.

Multiple virtual machines can share the resources of a single physical machine.

**2. Isolation**

Each virtual machine operates within its own virtualized environment.

A problem inside one VM does not automatically affect the operating system or processes inside another VM.

**3. Resource allocation**

We can allocate CPU, RAM and storage to individual virtual machines according to their requirements.

**4. Independent operating systems**

We can run multiple operating systems or independent installations without replacing the host operating system.

**5. Reproducibility and experimentation**

We can create, modify, destroy and recreate virtual machines without repeatedly reinstalling the physical host.

**6. Infrastructure simulation**

We can simulate multi-server environments, experiment with networking, deploy distributed applications and practice system administration.

### 1.2 What problem does virtualization solve in our HomeLab?

Our physical machine is an HP 15s laptop running Ubuntu.

Rather than installing Kubernetes directly on the physical host, we will use virtualization to create separate Ubuntu Server instances.

Our intended environment consists of:

| Component | Responsibility |
|---|---|
| Physical host | Provides hardware resources and runs the virtualization stack |
| Control-plane VM | Runs Kubernetes control-plane components |
| Worker VM | Runs application workloads |
| Mac | Acts as our primary management workstation |

This gives us an environment where we can:

- Build a Kubernetes cluster without requiring multiple physical servers.
- Understand communication between independent machines.
- Experiment with node failures and recovery.
- Learn virtual networking, NAT and routing.
- Practice resource allocation and monitoring.
- Troubleshoot infrastructure problems at different layers.

Instead of treating Kubernetes as a black-box managed service, we can understand the infrastructure underneath it.

---

## 2. Advantages and Disadvantages of Virtualization

Virtualization is useful, but it introduces its own trade-offs.

### 2.1 Advantages

| Advantage | Explanation |
|---|---|
| Hardware consolidation | Multiple virtual machines run on a single physical server. |
| Isolation | Each VM has an independent operating system and virtual hardware. |
| Resource management | CPU, RAM and storage can be allocated to individual VMs. |
| Flexibility | VMs can be created, modified, stopped and deleted. |
| Cost efficiency | Reduces the need to purchase additional physical machines. |
| Experimentation | Provides an environment for testing configurations and infrastructure changes. |
| Portability | VM disk images can be transferred between compatible virtualization environments. |

### 2.2 Disadvantages

| Disadvantage | Explanation |
|---|---|
| Resource overhead | The host and virtualization processes consume resources in addition to the VMs. |
| Performance overhead | Virtualization introduces some overhead compared with running directly on physical hardware. |
| Resource contention | Multiple VMs compete for the same physical CPU, memory and storage. |
| Increased complexity | Virtual networking, storage and resource management introduce additional layers. |
| Host dependency | If the physical host fails, all VMs running on it become unavailable. |
| Storage consumption | Each VM requires virtual disk storage. |
| Troubleshooting complexity | Problems can originate from the host, hypervisor, VM operating system or virtual network. |

### 2.3 Advantages and disadvantages in our setup

Our HomeLab has hardware limitations, so virtualization decisions must consider the available resources.

| Factor | Our environment | Impact |
|---|---|---|
| Physical memory | 8 GB RAM, approximately 5.2 GiB usable | Limits the number and size of VMs. |
| Processor | AMD processor with 4 logical CPUs | Requires careful vCPU allocation. |
| Storage | 256 GB SSD | Limits the number and size of virtual disks. |
| Host OS | Ubuntu Desktop | Host operating system consumes resources alongside VMs. |
| Virtual machines | Control-plane and worker | Both compete for physical resources. |

**Advantages in our setup**

- We can simulate a multi-node Kubernetes environment using one laptop.
- We can practice cluster administration without purchasing additional hardware.
- We can experiment with virtual networking and resource allocation.
- We can deliberately introduce failures and troubleshoot them.
- We can document real infrastructure behavior.

**Disadvantages in our setup**

- Limited RAM restricts how many workloads we can run simultaneously.
- Running two VMs alongside Ubuntu Desktop creates memory pressure.
- CPU-intensive workloads can affect both virtual machines.
- Storage must be managed carefully.
- The physical host is a single point of failure.

One important distinction: two VMs on the same physical machine provide logical separation, not physical high availability. If the laptop loses power or its hardware fails, both nodes become unavailable.

We will treat these hardware limitations as part of the learning experience rather than hiding them.

---

## 3. Understanding Virtualization Architecture

Before selecting our virtualization tools, we need to understand where virtualization fits into the system.

### 3.1 Host and Guest

Virtualization introduces two important terms.

**Host machine**

The physical computer that provides the hardware resources and runs the virtualization infrastructure.

In our case:

- HP 15s laptop.
- Ubuntu operating system.
- AMD processor with hardware virtualization support.

**Guest machine**

An independent virtual computer running on the host.

In our case:

- Kubernetes control-plane VM.
- Kubernetes worker VM.
- Ubuntu Server as the guest operating system.

### 3.2 Type 1 vs Type 2 Hypervisors

Hypervisors are generally categorized into two types.

**Type 1: Bare-metal hypervisor**

A Type 1 hypervisor runs directly on the physical hardware and manages virtual machines without relying on a general-purpose host operating system in the traditional way.

Examples:

- VMware ESXi.
- Microsoft Hyper-V (bare-metal deployment).
- Xen.

**Type 2: Hosted hypervisor**

A Type 2 hypervisor runs on top of an existing operating system.

Examples:

- Oracle VirtualBox.
- VMware Workstation.
- VMware Fusion.

Our setup uses KVM, which is integrated into the Linux kernel.

Although Ubuntu is already installed on the physical machine, KVM provides hardware-accelerated virtualization through the Linux kernel.

It is worth understanding that KVM does not fit neatly into the traditional Type 1 versus Type 2 distinction. It is commonly described as a kernel-based, Type 1-style hypervisor, with the Linux host providing the management environment.

### 3.3 Our virtualization architecture

The following diagram illustrates the relationship between our physical hardware, host operating system, virtualization stack and guest machines.

```mermaid
flowchart TB
    HW["Physical Hardware<br/>HP 15s Laptop<br/>AMD CPU | RAM | SSD"]

    HOST["Host Operating System<br/>Ubuntu"]

    KVM["KVM<br/>Linux Kernel Virtualization"]

    QEMU["QEMU<br/>Virtual Machine Process<br/>Device and Machine Emulation"]

    LIBVIRT["libvirt<br/>VM Management Layer"]

    CP["Control Plane VM<br/>Ubuntu Server"]
    WK["Worker VM<br/>Ubuntu Server"]

    HW --> HOST
    HOST --> KVM
    HOST --> QEMU
    HOST --> LIBVIRT

    QEMU --> CP
    QEMU --> WK
    KVM -. Hardware Acceleration .-> QEMU
    LIBVIRT -. Manages .-> QEMU
```

**Understanding the architecture**

1. Physical hardware provides CPU, memory, storage and network interfaces.
2. Ubuntu runs directly on the physical hardware.
3. KVM uses hardware virtualization support to execute guest operating systems efficiently.
4. QEMU provides the virtual machine process and emulated or paravirtualized devices.
5. libvirt manages the lifecycle and configuration of virtual machines.
6. The control-plane and worker VMs operate as independent guest systems.

---

## 4. Tools Selected for Virtualization

We will use three primary technologies:

1. KVM
2. QEMU
3. libvirt

These tools work together rather than replacing one another.

### 4.1 KVM (Kernel-based Virtual Machine)

KVM is the Linux kernel virtualization infrastructure.

It allows Linux to use hardware virtualization extensions provided by modern processors.

Our AMD processor provides AMD-V virtualization support.

KVM uses these processor capabilities to execute guest operating systems with hardware assistance.

**Why did we choose KVM?**

- It is integrated into the Linux kernel.
- It supports hardware-accelerated virtualization.
- It is open source.
- It works well with Linux-based infrastructure.
- It avoids the need for a separate proprietary hypervisor.

**What problem does it solve?**

KVM provides the virtualization capabilities required to execute guest virtual machines efficiently.

Without hardware virtualization support, QEMU would have to rely on software emulation or other execution mechanisms, which can be significantly slower for general-purpose x86 virtualization.

### 4.2 QEMU (Quick Emulator)

QEMU is a machine emulator and virtualizer.

It provides the userspace process that represents and executes a virtual machine.

It handles components such as:

- Virtual CPUs.
- Virtual machine devices.
- Disk interfaces.
- Network devices.
- Machine configuration.

When integrated with KVM, QEMU uses KVM for hardware-accelerated CPU execution while continuing to provide the virtual machine environment and device emulation.

**Why did we choose QEMU?**

- It integrates directly with KVM.
- It supports different virtual hardware configurations.
- It supports multiple disk formats, including QCOW2.
- It provides flexibility for creating and configuring virtual machines.
- It is widely used in Linux virtualization environments.

**What problem does it solve?**

KVM provides the kernel virtualization infrastructure, but we also need a userspace virtual machine process to provide the virtual hardware and run the guest.

QEMU provides that functionality.

### 4.3 libvirt

libvirt is a virtualization management toolkit.

It provides a consistent management interface for different virtualization technologies.

Instead of manually managing complicated QEMU command-line arguments, we can use libvirt to manage virtual machines through a standardized interface.

It provides tools such as:

- `virsh`: Command-line VM management.
- `virt-install`: Virtual machine creation.
- `virt-manager`: Graphical VM management.
- `libvirtd`: Traditional libvirt management daemon.

Our primary management interface will be the command line.

**Why did we choose libvirt?**

- It simplifies VM lifecycle management.
- It provides a consistent interface for managing virtual machines.
- It supports virtual networking and storage management.
- It integrates with KVM and QEMU.
- It provides automation-friendly command-line tools.
- It avoids managing complex QEMU configurations manually.

**What problem does it solve?**

QEMU can run virtual machines, but managing multiple machines, their storage, networks and configurations manually becomes difficult.

libvirt provides a management layer that makes these operations easier and more consistent.

---

## 5. Why KVM + QEMU + libvirt Instead of Other Tools?

There are multiple virtualization solutions available. We need to understand why we selected this particular combination.

### 5.1 Comparison with other virtualization solutions

| Technology | What it provides | Why we did not select it |
|---|---|---|
| KVM + QEMU + libvirt | Linux-native virtualization and VM management | Selected for our Linux-based HomeLab. |
| VirtualBox | Desktop-oriented hosted virtualization | An additional virtualization layer was unnecessary for our Linux host. |
| VMware Workstation | Desktop virtualization platform | Not necessary for our requirements; KVM provides native Linux integration. |
| VMware ESXi | Dedicated enterprise hypervisor | Requires a different host architecture and is unnecessary for this learning environment. |
| Docker | Containerization rather than full machine virtualization | Does not provide independent guest operating systems and kernels. |
| Cloud VMs | Virtual machines hosted by a cloud provider | Our objective is to understand and operate the underlying infrastructure locally. |

### 5.2 Why not Docker?

This is an important distinction.

Containers and virtual machines solve different problems.

A virtual machine virtualizes hardware and runs its own guest operating system kernel.

A container isolates processes while sharing the host operating system kernel.

| Feature | Virtual Machine | Container |
|---|---|---|
| Kernel | Independent guest kernel | Shares host kernel |
| Isolation | Virtual hardware boundary | OS-level isolation |
| Operating system | Can run a different supported guest OS | Must use a compatible kernel |
| Resource overhead | Generally higher | Generally lower |
| Startup time | Generally slower | Generally faster |
| Typical use | Running independent systems | Packaging and running applications |

We need virtual machines because our objective is to simulate independent Kubernetes nodes, each with its own operating system and kernel.

We will introduce containers later when configuring the container runtime inside our Kubernetes nodes.

### 5.3 Our selection rationale

We selected KVM, QEMU and libvirt because:

- Our physical host already runs Ubuntu.
- Our AMD processor supports hardware virtualization.
- KVM provides native Linux kernel virtualization.
- QEMU provides the virtual machine execution environment.
- libvirt simplifies VM lifecycle and networking management.
- The entire stack is open source.
- It provides practical experience with technologies used in Linux infrastructure environments.

The goal is not simply to choose the easiest virtualization tool. It is to understand the technologies underneath the virtualization abstraction.

---

## 6. Networking Architecture

Virtual machines need network connectivity just like physical machines.

Our initial setup uses libvirt's default virtual network.

By default, libvirt creates a virtual bridge named `virbr0` and configures NAT for the guest network.

The default network typically uses:

- Bridge: `virbr0`
- Gateway: `192.168.122.1`
- Network: `192.168.122.0/24`
- DHCP range: `192.168.122.2` to `192.168.122.254`

The exact configuration should always be verified on the host.

### 6.1 Our initial virtual network topology

```mermaid
flowchart TB
    MAC["Mac<br/>Management Workstation"]

    TAILSCALE["Tailscale<br/>Remote Access"]

    HOST["HP 15s - Ubuntu Host<br/>Physical LAN Interface"]

    VIRBR["libvirt Default Network<br/>virbr0<br/>192.168.122.1/24<br/>NAT + DHCP"]

    CP["Control Plane VM<br/>Ubuntu Server"]

    WK["Worker VM<br/>Ubuntu Server"]

    MAC --> TAILSCALE
    TAILSCALE --> HOST

    HOST --> VIRBR

    VIRBR --> CP
    VIRBR --> WK
```

**Understanding the network**

1. Mac acts as our management workstation.
2. Tailscale provides remote access to the physical HomeLab host (skip for now, it would make sense in upcoming docs).
3. The physical host manages the virtual network through libvirt.
4. `virbr0` connects the virtual machines to the host's virtual network.
5. NAT allows guest machines to communicate with external networks through the host.
6. DHCP provides IP configuration to the virtual machines.

This is a logical representation of our initial architecture. The actual routing and access paths depend on the host firewall and libvirt network configuration.

We will explore the networking configuration in detail in a dedicated document.

---

## 7. Virtualization Implementation Roadmap

This section will contain the actual implementation and experiments performed during the virtualization phase.

| Stage | Documentation | What we will cover |
|---|---|---|
| 01 | KVM, QEMU and libvirt setup | Virtualization prerequisites, AMD-V, KVM modules and installation. |
| 02 | Creating virtual machines | VM creation, CPU, RAM, storage, Ubuntu Server installation and resource allocation. |
| 03 | Virtual machine networking | libvirt networks, bridges, NAT, DHCP, routing and VM connectivity. |
| 04 | VM management and troubleshooting | virsh, virt-install, VM lifecycle, storage management and troubleshooting. |

Each document will cover the concepts, implementation, verification, troubleshooting and lessons learned.

---

## 8. Current Infrastructure

Our virtualization environment currently consists of:

| Component | Configuration |
|---|---|
| Physical machine | HP 15s |
| Host operating system | Ubuntu |
| CPU architecture | x86_64 |
| Processor | AMD with AMD-V support |
| Logical CPUs | 4 |
| Physical RAM | 8 GB |
| Usable RAM | Approximately 5.2 GiB |
| Storage | 256 GB SSD |
| Hypervisor infrastructure | KVM |
| Virtual machine process | QEMU |
| Management layer | libvirt |
| VM disk format | QCOW2 |
| Virtual network | libvirt default NAT |
| Guest operating system | Ubuntu Server |
| Virtual machines | Kubernetes control-plane and worker |

The resource limitations of this machine will influence our VM configuration and workload decisions throughout the project.

---

## 9. Learning Outcomes

By completing this virtualization stage, we aim to understand:

- Why virtualization is required in infrastructure environments.
- How hypervisors work.
- The difference between Type 1 and Type 2 virtualization.
- How KVM uses hardware virtualization support.
- How QEMU provides virtual machine execution and device emulation.
- How libvirt manages virtual machines.
- How virtual CPUs, memory and storage are allocated.
- How virtual networking and NAT work.
- How to create, manage and troubleshoot virtual machines.
- How virtualization provides the foundation for our Kubernetes environment.

---

## 10. Next Step

Now that we understand why virtualization is required and why we selected KVM, QEMU and libvirt, the next step is to prepare the physical host for virtualization.

We will investigate the CPU virtualization capabilities, inspect KVM kernel modules, verify `/dev/kvm`, install the required packages and understand how all three technologies work together on our Ubuntu host.

**The objective is to understand the virtualization stack before creating and managing virtual machines.**
