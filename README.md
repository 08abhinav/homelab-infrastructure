# Homelab Infrastructure

A hands-on infrastructure lab built using an old laptop to explore Linux, networking, virtualization, Kubernetes, and DevOps practices.

## Introduction

This repository documents my journey of building and managing my own homelab from scratch.

The idea is simple: instead of only learning concepts through courses and documentation, I want to build things, experiment with them, break them, troubleshoot failures, and understand what is actually happening under the hood.

I'm using an old HP laptop as my home server and running virtual machines on top of it to create an environment where I can experiment with infrastructure without depending entirely on cloud platforms.

The goal isn't just to get things running. It's to understand how different components work together, how they communicate, where things fail, and how to diagnose and fix those failures.

## What I'm Working On

This homelab is a continuously evolving project. Some of the areas I'm exploring include:

- **Linux & System Administration:** User and permission management, services, processes, storage, resource monitoring, and troubleshooting.
- **Networking:** IP addressing, routing, DNS, firewalls, NAT, SSH, and virtual networking.
- **Virtualization:** Understanding KVM, QEMU, libvirt, virtual machines, and resource allocation.
- **Kubernetes:** Building a cluster using kubeadm, understanding cluster components, networking, workloads, and storage.
- **DevOps & Automation:** Working with Docker, Terraform, Ansible, CI/CD pipelines, and infrastructure automation.
- **Observability:** Setting up monitoring, metrics, dashboards, logging, and learning how to investigate system behaviour.

## Why This Homelab?

I believe the best way to understand infrastructure is to work with it directly.

Cloud platforms and managed services make it easier to deploy applications, but they can also hide many of the underlying concepts. I want to understand what happens beneath those abstractions.

This lab gives me a place to:

- Get comfortable working with Linux systems.
- Understand networking beyond just running commands.
- Learn how virtual machines and containers actually work.
- Build and troubleshoot a Kubernetes cluster.
- Simulate infrastructure problems and investigate their root causes.
- Practice skills that are relevant to System Administration, DevOps, SRE, and Platform Engineering.

I'm also working with limited hardware resources, which makes resource allocation, performance monitoring, and troubleshooting part of the learning experience.

## Infrastructure Overview

The current setup uses an old HP laptop running Ubuntu as the host machine. KVM/QEMU and libvirt provide the virtualization layer, with separate Ubuntu Server virtual machines for the Kubernetes control plane and worker.

| Component | Setup |
|---|---|
| Host machine | HP 15s laptop |
| Host OS | Ubuntu |
| Virtualization | KVM / QEMU |
| VM management | libvirt |
| Virtual machines | Ubuntu Server |
| VM networking | Libvirt NAT |
| Kubernetes | kubeadm (planned / in progress) |

This setup will evolve as I add more services and experiment with different infrastructure components.

## Repository Structure

The repository is organized by topic so that configurations, notes, experiments, and troubleshooting records are easy to find.

```text
homelab-infrastructure/
├── prerequisites/
├── docs/
├── virtualization/
├── networking/
├── kubernetes/
├── automation/
├── observability/
├── scripts/
└── README.md
```

### Table of Contents

| Directory | Description |
|---|---|
| [Prerequisites](./prerequisites/) | Initial setup, hardware details, software requirements, and preparation. |
| [Documentation](./docs/) | Architecture decisions, learning notes, setup guides, and technical explanations. |
| [Virtualization](./virtualization/) | KVM, QEMU, libvirt, VM creation, storage, and resource management. |
| [Networking](./networking/) | Host and VM networking, NAT, routing, DNS, firewalls, and SSH. |
| [Kubernetes](./kubernetes/) | kubeadm cluster setup, cluster architecture, workloads, networking, and storage. |
| [Automation](./automation/) | Infrastructure automation, configuration management, and CI/CD experiments. |
| [Observability](./observability/) | Monitoring, metrics, dashboards, logging, and troubleshooting. |
| [Scripts](./scripts/) | Useful scripts and commands developed during experiments. |

*Directories and documentation will be added as the project evolves.*

## How I Document Things

I don't want this repository to be just a collection of commands that worked once.

Whenever possible, I'll document:

1. **The problem:** What am I trying to solve?
2. **The concept:** What is happening behind the scenes?
3. **The implementation:** How did I configure or build it?
4. **The troubleshooting:** What went wrong, and how did I investigate it?
5. **The outcome:** What worked, what didn't, and what did I learn?

The intention is to keep the documentation practical, honest, and useful to anyone trying to understand similar infrastructure concepts.

## Current Status

<details>
<summary>Homelab progress</summary>

- [x] Prepare the HP laptop as a dedicated Ubuntu host.
- [x] Configure secure remote access using Tailscale.
- [x] Install KVM, QEMU, and libvirt.
- [x] Create the Kubernetes control-plane VM.
- [x] Create the Kubernetes worker VM.
- [ ] Configure and verify VM networking.
- [ ] Install and configure the container runtime.
- [ ] Bootstrap a Kubernetes cluster using kubeadm.
- [ ] Deploy sample applications.
- [ ] Set up monitoring and observability.
- [ ] Experiment with automation and CI/CD.

</details>

## A Note

This is a personal learning and experimentation environment, not a production infrastructure setup. Configurations may change, experiments may fail, and some implementations may be intentionally simplified because of hardware limitations.

If you're learning Linux, networking, Kubernetes, or infrastructure engineering, feel free to explore the repository. Hopefully, some of these experiments and troubleshooting notes will help you along the way.

**Build it. Break it. Understand it. Fix it. Repeat.**
