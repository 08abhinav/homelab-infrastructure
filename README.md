# Homelab Infrastructure

**Building, managing and understanding infrastructure through hands-on experiments.**

[![Website](https://img.shields.io/badge/Website-homelab.abhinavnegi.site-blue)](https://homelab.abhinavnegi.site)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-black?logo=github)](https://github.com/08abhinav/homelab-infrastructure)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## Introduction

This repository documents my journey of building and managing a personal homelab from scratch.

The project started with an old HP laptop that I wanted to use for something more than everyday computing. Instead of learning infrastructure only through courses, tutorials and managed cloud services, I wanted an environment where I could build things myself, experiment, break things, troubleshoot failures and understand what is happening under the hood.

The laptop now runs Ubuntu and acts as my home server. On top of it, I run virtual machines that provide an environment for experimenting with Linux, networking, Kubernetes and other infrastructure technologies.

The goal isn't simply to get everything running. I want to understand how different components work together, how they communicate, where things fail and how to investigate and fix those failures.

**This repository is both my learning environment and a record of the engineering decisions I make along the way.**

## Project Goals

Some of the things I want to understand and practice through this project:

- Linux administration, system services, processes, storage and resource management.
- Networking concepts such as IP addressing, routing, DNS, NAT, firewalls and SSH.
- Virtualization using KVM, QEMU and libvirt.
- Container runtimes, container networking and Kubernetes internals.
- Infrastructure automation, configuration management and CI/CD.
- Monitoring, metrics, logging and troubleshooting.
- Understanding failures through investigation rather than blindly applying solutions.

I'm also working with limited hardware resources. Memory, CPU and storage constraints are part of the environment, so resource allocation and performance troubleshooting are important parts of the learning process.

## What This Repository Covers

The project is organised around the different areas of infrastructure that I'm exploring.

| Area | What you'll find |
|---|---|
| Prerequisites | Hardware details, Ubuntu installation, initial configuration and preparation. |
| Linux & System Administration | System configuration, users, permissions, services and troubleshooting. |
| Networking | IP addressing, routing, DNS, firewalls, SSH, NAT and virtual networking. |
| Virtualization | KVM, QEMU, libvirt, virtual machines, storage and resource allocation. |
| Kubernetes | kubeadm, cluster architecture, workloads, networking, storage and cluster administration. |
| Automation | Infrastructure automation, configuration management and CI/CD experiments. |
| Observability | Monitoring, metrics, dashboards, logging and troubleshooting. |

For the complete documentation, visit:

**[homelab.abhinavnegi.site](https://homelab.abhinavnegi.site)**

## Repository Structure

The project uses Astro and Starlight to present its technical documentation as a website.

All published documentation is maintained in one canonical location: `src/content/docs/`. This avoids maintaining separate copies of the same documentation.

```text
homelab-infrastructure/
│
├── public/                     # Static assets
│
├── src/
│   ├── components/             # Reusable website components
│   ├── config/                 # Website configuration
│   ├── content/
│   │   └── docs/               # Technical documentation
│   │       ├── index.mdx
│   │       ├── prerequisites/
│   │       ├── virtualization/
│   │       ├── networking/
│   │       ├── kubernetes/
│   │       ├── automation/
│   │       └── observability/
│   │
│   └── styles/                 # Custom styles
│
├── astro.config.mjs
├── package.json
├── package-lock.json
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

The structure will grow as new areas and experiments are added.

## Open Source & Contributions

This is an open-source project, and contributions are welcome.

You don't need to be an expert in Kubernetes or infrastructure engineering to contribute. If you find an issue, notice an incorrect explanation, have an improvement in mind or want to share a useful learning resource, you're welcome to participate.

Some ways to contribute:

- Improve existing documentation.
- Fix spelling, grammar or technical inaccuracies.
- Add explanations, diagrams or examples.
- Report broken links or website issues.
- Suggest improvements to the website and its navigation.
- Add new guides or troubleshooting experiences.
- Share ideas for improving the homelab architecture.

### Getting started

1. Fork the repository.
2. Clone your fork.
3. Create a working branch from the `site` branch.
4. Make your changes.
5. Test the website locally.
6. Push your branch and open a pull request targeting `site`.

For detailed instructions, read **[CONTRIBUTING.md](CONTRIBUTING.md)**.

### Branching strategy

The project maintains two permanent branches:

| Branch | Purpose |
|---|---|
| `site` | Main development and integration branch. Contains documentation and website changes. |
| `main` | Stable version of the project and production deployment branch. |

Contributors should create short-lived branches based on the type of change.

| Prefix | Purpose | Example |
|---|---|---|
| `docs/` | Documentation changes | `docs/kubernetes-networking` |
| `site/` | Website changes | `site/homepage-improvements` |
| `fix/` | Bug fixes | `fix/broken-navigation` |
| `feature/` | New functionality | `feature/search-integration` |
| `chore/` | Maintenance and tooling | `chore/update-dependencies` |
| `refactor/` | Code restructuring | `refactor/sidebar-component` |

Pull requests should target `site`. Changes are reviewed, validated and integrated before being promoted to `main`.

## Development

To run the documentation website locally:

### Prerequisites

- Node.js
- npm
- Git

### Setup

```bash
# Clone the repository
git clone https://github.com/08abhinav/homelab-infrastructure.git

# Enter the project directory
cd homelab-infrastructure

# Switch to the development branch
git switch site

# Install dependencies
npm install

# Start the development server
npm run dev
```

The local website will be available at the address printed by Astro, usually:

```text
http://localhost:4321
```

### Build the website

To verify that the project can generate the production website:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Project Status

This is a continuously evolving project.

The physical host, virtualization environment and two-node Kubernetes cluster are already running. I'm continuing to explore cluster administration, networking, observability, application deployment and automation.

Some experiments are complete, some are ongoing, and others are still planned. The documentation reflects that progress rather than presenting everything as a finished implementation.

## A Note

This is a personal learning and experimentation environment, not a production infrastructure setup.

Configurations may change, experiments may fail, and some implementations may be simplified because of hardware limitations. I prefer documenting those limitations and failures rather than presenting every experiment as a perfect solution.

If you're learning Linux, networking, Kubernetes or infrastructure engineering, feel free to explore the repository and contribute.

**Build it. Break it. Understand it. Fix it. Repeat.**
