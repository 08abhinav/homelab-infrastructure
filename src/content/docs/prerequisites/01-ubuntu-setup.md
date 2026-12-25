---
title: "Prerequisites & Initial Setup"
---

Before building the homelab, let's prepare the machine that will run everything.

You don't need an expensive server or enterprise hardware to get started. I'm using an old HP laptop that was previously running Windows. The idea is to reuse the hardware, install Linux, and turn it into a small server where we can experiment with real infrastructure.

This section covers the hardware I'm using, why I chose Ubuntu over Windows, and how to prepare a machine for the same setup.

## 1. Hardware / Devices

Here is the hardware I'm currently using for this homelab.

| Component | Specification |
|---|---|
| Device | HP 15s (15s-gy0xxx) |
| Processor | AMD Ryzen 3 3250U |
| CPU cores / threads | 2 cores / 4 threads |
| Installed RAM | 8 GB DDR4 |
| Usable RAM | 5.2 GiB detected by Ubuntu |
| Storage | 256 GB SSD |
| Usable filesystem size | 233 GB |
| Available disk space | 149 GB (at the time of documentation) |
| Host operating system | Ubuntu |
| Architecture | x86_64 |
| Virtualization support | AMD-V |

### A quick look at resource usage

I ran a couple of commands on the host to understand how much hardware is actually available.

**Memory usage**

```bash
free -h
```

Output:

```text
               total   used   free   shared   buff/cache   available
Mem:           5.2Gi  3.3Gi  228Mi   19Mi      2.0Gi       1.9Gi
Swap:          4.0Gi  548Mi  3.5Gi
```

A small but important observation: although the laptop has 8 GB of installed RAM, Ubuntu currently detects only 5.2 GiB as usable memory.

Also, don't confuse `free` with `available`. Linux uses otherwise-unused memory for caching, so the available column is a better indication of how much memory can be used by new applications without immediately creating memory pressure.

**Storage usage**

```bash
df -h
```

Relevant output:

```text
Filesystem       Size   Used   Avail   Use%
/dev/nvme0n1p2   233G    73G    149G    33%
```

The SSD is advertised as 256 GB, while Linux reports a filesystem size of 233 GB. This is normal because storage manufacturers and operating systems use different capacity units, and some space is also used for partitions and filesystem metadata.

**Why am I mentioning all these details?**

Because hardware limitations are part of this project. I'll be running multiple virtual machines on this laptop, so memory, CPU, and storage management will be important things to understand along the way.

## 2. Why Ubuntu Instead of Windows?

The laptop originally had Windows installed. Before turning it into a homelab server, I decided to remove Windows completely and install Ubuntu.

But why?

Windows is a perfectly capable operating system, and you can run many development tools on it. However, for this particular project, a Linux-based operating system makes more sense.

Here's a quick comparison:

| Area | Windows | Ubuntu (Linux) |
|---|---|---|
| Server administration | Possible, but less common in Linux-based environments | Common in server environments |
| Package management | Multiple installation methods and package managers | Centralized APT package management |
| Container ecosystem | Often uses WSL2 or a Linux VM for Linux containers | Native Linux container support |
| Virtualization | Hyper-V and other tools | KVM/QEMU with libvirt |
| Automation | PowerShell and other tools | Shell scripting, Ansible, and more |
| Resource usage | Depends on edition and installed software | Can be configured with a relatively small footprint |
| Remote administration | PowerShell Remoting / SSH | SSH is widely used |

### Why does this matter for our homelab?

A lot of the infrastructure tools I want to learn are designed around Linux environments.

For example:

- Kubernetes nodes commonly run Linux.
- Docker and container runtimes use Linux kernel features.
- KVM allows us to run virtual machines using hardware virtualization.
- Most server administration tasks involve working with Linux services, processes, permissions, networking, and logs.

Using Ubuntu directly on the host means I can work with these tools without adding another operating system layer just to access Linux functionality.

This doesn't mean Windows is bad or cannot be used for a homelab. It simply means Ubuntu is a more straightforward choice for the environment I'm building.

## 3. Why Ubuntu?

Ubuntu is a Linux distribution based on Debian. It is widely used on personal computers, servers, cloud infrastructure, and development environments.

I chose Ubuntu because:

- It has a large community and plenty of documentation.
- It supports most of the tools needed for this project.
- It provides APT for installing and managing software.
- It works well with KVM, QEMU, libvirt, Docker, and Kubernetes tooling.
- Its LTS releases receive long-term security maintenance.

I'll be using Ubuntu as the host operating system and Ubuntu Server inside the virtual machines.

**One thing to understand:** Ubuntu Desktop and Ubuntu Server are not two completely different operating systems. They share the same Ubuntu base but come with different default software and interfaces.

For this setup:
- **Ubuntu Desktop:** Installed on the physical HP laptop. It gives me a graphical interface when needed.
- **Ubuntu Server:** Installed inside virtual machines. It provides a lightweight, command-line-focused environment for running infrastructure services.

## 4. Removing Windows and Installing Ubuntu

If you're using an old laptop that still has Windows installed, you can follow the same approach.

The plan is to completely replace Windows with Ubuntu on the laptop.

Before starting, make sure you understand that this process will erase the existing operating system and data on the selected drive.

### What you'll need

- [ ] A laptop or PC that supports 64-bit Ubuntu.
- [ ] A USB drive (8 GB or larger).
- [ ] A stable internet connection.
- [ ] The Ubuntu Desktop ISO file.
- [ ] A USB bootable media creation tool such as [Rufus](https://rufus.ie/) or [balenaEtcher](https://etcher.balena.io/).
- [ ] A backup of all important files.

### Step 1: Back up your data

Before doing anything, copy your important documents, pictures, videos, browser data, and other files to an external drive or cloud storage.

Do not assume that you'll be able to recover them after installation.

If Windows has BitLocker enabled, make sure you have your recovery key and understand the consequences of erasing the drive.

### Step 2: Download Ubuntu

Download the Ubuntu Desktop ISO from the official website:

https://ubuntu.com/download/desktop

For this project, an Ubuntu LTS release is a sensible choice because it provides a stable base and long-term maintenance.

### Step 3: Create a bootable USB

Download Rufus if you're creating the USB from Windows, or balenaEtcher if you're using macOS or Linux.

1. Connect your USB drive.
2. Open the USB creation tool.
3. Select the downloaded Ubuntu ISO.
4. Select the correct USB drive.
5. Start writing the image.

**Be careful:** Creating the bootable USB will erase everything stored on that USB drive.

### Step 4: Boot from the USB

1. Connect the bootable USB to your laptop.
2. Restart the machine.
3. Open the boot menu during startup.
4. Select the USB device.
5. Choose the option to try or install Ubuntu.

On HP laptops, the startup menu is commonly accessed using `Esc`, followed by `F9` for Boot Device Options. The exact behaviour can vary by model.

You can try Ubuntu first without installing it. This is useful for checking whether Wi-Fi, keyboard, touchpad, and other hardware work correctly.

### Step 5: Install Ubuntu and remove Windows

When you reach the disk setup screen:

1. Select **Erase disk and install Ubuntu**.
2. Make sure the correct internal SSD is selected.
3. Review the installation summary carefully.
4. Confirm the installation and wait for it to finish.
5. Restart the machine and remove the USB drive when prompted.

**Important:** Selecting Erase disk and install Ubuntu removes Windows, its partitions, and existing data from the selected disk. Double-check the target drive before confirming.

### Video walkthrough

If you prefer watching the installation instead of following written instructions, this video walks through replacing Windows with Ubuntu:

[How to Install Ubuntu – Revive Your Old PC (Beginner Friendly Guide)](https://www.youtube.com/watch?v=Irnmqo9XIaM)

You can also refer to the [official Ubuntu installation guide](https://ubuntu.com/desktop/docs/en/24.04/tutorial/install-ubuntu-desktop/).

## 5. First Boot: Prepare Ubuntu

Once Ubuntu is installed, let's make sure the system is ready before installing virtualization tools.

Open the terminal and run:

**Update package information and upgrade installed packages**

```bash
sudo apt update && sudo apt upgrade -y
```

**Check the operating system**

```bash
hostnamectl
```

**Check CPU information**

```bash
lscpu
```

**Check available memory**

```bash
free -h
```

**Check disk space**

```bash
df -h
```

**Check network interfaces**

```bash
ip -br addr
```

These commands give us a quick overview of the machine and help identify any hardware or network issues before moving forward.

## 6. Software Requirements

The following tools will be used throughout this project. We don't need to install everything at once; we'll install each tool when we reach that stage.

| Tool | Purpose |
|---|---|
| Ubuntu | Host operating system |
| OpenSSH | Remote access to the homelab |
| Tailscale | Secure remote connectivity |
| KVM | Hardware-assisted virtualization |
| QEMU | Running virtual machines |
| libvirt | Managing virtual machines and networks |
| virt-install | Creating VMs from the terminal |
| Docker / containerd | Running containers |
| kubeadm | Bootstrapping a Kubernetes cluster |
| kubectl | Managing Kubernetes resources |
| Git | Version control and configuration tracking |

## 7. Before Moving Forward

Let's make sure the basic preparation is complete.

- [ ] Windows has been removed from the selected disk.
- [ ] Ubuntu has been installed successfully.
- [ ] The system is updated.
- [ ] Hardware information has been checked.
- [ ] Internet connectivity is working.
- [ ] Important hardware drivers are working.
- [ ] AMD-V virtualization support is available.
- [ ] SSH and remote access are configured.

Once these checks are complete, we're ready to move to the next stage: setting up secure remote access and preparing the virtualization environment.

---

**Remember:** You don't need powerful hardware to start learning infrastructure. Start with what you have, understand its limitations, and build from there.
