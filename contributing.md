# Contributing to Home Lab

Thank you for your interest in contributing to this project!

This repository documents my journey of building and managing a personal home lab. It covers Linux administration, virtualization, networking, Kubernetes, observability, automation, and other infrastructure-related topics.

The goal is to keep the documentation practical, beginner-friendly, and based on real implementation and troubleshooting experiences.

Contributions are welcome, whether you want to fix a typo, improve an explanation, add a troubleshooting guide, or suggest an improvement to the website.

## Ways to Contribute

You can contribute in several ways:

- **Documentation:** Fix errors, improve explanations, or add new technical guides.
- **Troubleshooting:** Share solutions to common infrastructure problems.
- **Website:** Improve the layout, navigation, accessibility, or responsiveness.
- **Code:** Fix bugs or improve the website implementation.
- **Suggestions:** Report missing topics or propose improvements.

If you find something that can be improved, feel free to open an issue before starting work.

## Getting Started

### 1. Fork the Repository

Fork the repository to your GitHub account:

https://github.com/08abhinav/homelab-infrastructure

Clone your fork:

```bash
git clone https://github.com/<your-username>/homelab-infrastructure.git
cd homelab-infrastructure
```

Add the original repository as an upstream remote:

```bash
git remote add upstream https://github.com/08abhinav/homelab-infrastructure.git
```

### 2. Understand the Branch Structure

This project uses two permanent branches:

| Branch | Purpose |
|---|---|
| `site` | Integration branch for documentation and website changes |
| `main` | Stable branch used for production deployment |

Contributors should create their working branches from `site` and submit pull requests back to `site`.

The `main` branch is updated after changes have been reviewed and tested in `site`.

### 3. Create a Working Branch

First, fetch the latest changes:

```bash
git fetch upstream
```

Switch to the `site` branch:

```bash
git switch -c site --track upstream/site
```

Create a separate branch for your contribution:

```bash
git switch -c docs/improve-networking-guide
```

Use a descriptive branch name that reflects the work you are doing.

## Branch Naming Convention

Use the following prefixes:

| Prefix | Purpose | Example |
|---|---|---|
| `docs/` | Documentation changes | `docs/kubernetes-networking` |
| `site/` | Website UI or layout changes | `site/update-homepage` |
| `fix/` | Bug fixes | `fix/broken-navigation` |
| `feature/` | New functionality | `feature/search-functionality` |
| `chore/` | Maintenance and tooling | `chore/update-dependencies` |
| `refactor/` | Code restructuring | `refactor/navigation-components` |

## Documentation Guidelines

Documentation is maintained inside:

```text
src/
└── content/
    └── docs/
        ├── index.mdx
        ├── prerequisites/
        ├── virtualization/
        ├── kubernetes/
        └── ...
```

Please follow these guidelines when contributing documentation:

1. Keep explanations clear and easy to follow.
2. Explain why a particular command or configuration is required, not just what to execute.
3. Include prerequisites where necessary.
4. Use code blocks for commands and configuration examples.
5. Include expected output when it helps readers verify their work.
6. Add troubleshooting steps for common problems.
7. Avoid presenting untested commands or configurations as verified solutions.
8. Use relative links when linking to other documentation pages.

For technical guides, a useful structure is:

- Overview
- Prerequisites
- Concepts
- Implementation
- Verification
- Troubleshooting
- References

You do not have to follow this structure strictly. Adapt it to the topic.

### Accuracy Matters

This project is based on a personal home lab, so some configurations may depend on specific hardware, network setups, or resource limitations.

If your contribution introduces a different approach, explain the assumptions and requirements. Do not remove existing limitations or troubleshooting details just to make a guide look simpler.

## Website Development

The website uses Astro with Starlight.

To work on the website locally:

```bash
npm install
npm run dev
```

Open the local development URL shown in your terminal.

Before submitting website changes, run:

```bash
npm run build
```

Make sure the build completes successfully and that your changes do not introduce broken links, layout issues, or MDX errors.

## Submitting Your Contribution

Once your changes are ready:

### 1. Check Your Changes

```bash
git status
git diff
```

Review the files you have modified and make sure no unrelated changes are included.

### 2. Commit Your Changes

Use clear and descriptive commit messages.

Examples:

```bash
git add .
git commit -m "docs: improve virtual machine networking guide"
```

```bash
git commit -m "fix: correct broken documentation links"
```

### 3. Push Your Branch

```bash
git push -u origin <your-branch-name>
```

### 4. Open a Pull Request

Open a pull request on GitHub with:

- **Base branch:** `site`
- **Compare branch:** your working branch

Include the following information in your pull request:

- What did you change?
- Why was this change needed?
- How did you test or verify it?
- Screenshots, if the contribution changes the website UI.

Keep pull requests focused. If you are working on multiple unrelated changes, consider submitting separate pull requests.

## Pull Request Review

Every contribution will be reviewed before it is merged.

During review, we may request changes to improve accuracy, readability, consistency, or maintainability.

Please be open to feedback and update your pull request when required.

Once approved, the changes can be merged into `site`.

Changes from `site` are promoted to `main` after integration checks and review. Production deployment happens from `main`.

## Reporting Issues

If you find a problem or have an idea for improvement, open an issue:

https://github.com/08abhinav/homelab-infrastructure/issues

When reporting a bug, try to include:

- A clear description of the problem.
- Steps to reproduce it.
- Expected behaviour.
- Actual behaviour.
- Relevant logs, screenshots, or error messages.
- Environment details, if relevant.

For documentation issues, mention the affected page and explain what is incorrect or missing.

## Code of Conduct

Be respectful and constructive when interacting with other contributors.

- Respect different approaches and opinions.
- Give feedback that helps improve the contribution.
- Avoid personal attacks or inappropriate language.
- Keep discussions focused on the project.

## Questions

If you are unsure where to start or want to discuss an idea before implementing it, open an issue or start a discussion in the repository.

Thank you for helping make this project better!

---

**Project:** [Home Lab Infrastructure](https://github.com/08abhinav/homelab-infrastructure)

**Documentation:** [homelab.abhinavnegi.site](https://homelab.abhinavnegi.site)
