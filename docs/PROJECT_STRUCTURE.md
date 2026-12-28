# Project documents and layout

**English** · [简体中文](PROJECT_STRUCTURE.zh-CN.md)

[Project guide](PROJECT_GUIDE.md) · [Example layout](#example-layout) · [Change checklist](#change-checklist)

Start with **seven documents** when opening a project to the public. For a private experiment, a short note about its purpose and how to check it can be enough. Existing projects can keep their directory structure and use equivalent documents.

## Required documents

| File | Question it answers | Template |
| --- | --- | --- |
| `README.md` | Who is this for, and how can I complete and verify my first task? | [English](templates/README.md) |
| `README.zh-CN.md` | Can a Chinese reader get the same result with the same prerequisites, commands and versions? | [简体中文](templates/README.zh-CN.md) |
| `CONTRIBUTING.md` | How do I set up, run a quick check and contribute? Which tests need a live environment? | [Contributing](templates/CONTRIBUTING.md) |
| `SECURITY.md` | Which versions receive reports? How can I contact maintainers privately? | [Reporting](templates/SECURITY.md) |
| `docs/DESIGN.md` | What problem do we solve, where are the boundaries and how do we verify the result? | [Requirements and design](templates/docs/DESIGN.md) |
| `docs/ROADMAP.md` | What has shipped, what comes next and what counts as done? | [Roadmap](templates/docs/ROADMAP.md) |
| `.github/PULL_REQUEST_TEMPLATE.md` | What prompted the change, what does it affect and what did the author verify or leave untested? | [Pull request](templates/PULL_REQUEST_TEMPLATE.md) |

**Open-source releases also need a `LICENSE`.** The maintainer chooses the terms. Include the full text at the root and check the attribution, year, package metadata and README links. If undecided, state that in both READMEs and omit license badges and broken links. Record the sources and terms for artwork, fonts and third-party material separately.

**Language.** Use English in `README.md` and Simplified Chinese in `README.zh-CN.md` across the profile and all projects. List English first in both language switches. Link the two project READMEs near the top. Write internal documents in English by default. Chinese translations are optional for those documents. Keep existing `.zh-CN.md` translations current when editing the original.

## Start from the templates

Run this in the profile repository and replace `../my-tool` with the target directory.

```sh
node scripts/init-project.mjs ../my-tool
```

The generator writes only the seven Markdown drafts. If a target file exists, it stops before writing. To use a single template, copy the fenced block from its page.

1. Start the design with one real use case, one explicit limit and one observable outcome. Give the current roadmap item a completion criterion.
2. Run the shortest useful workflow in a clean environment. Put the actual commands, permissions, sign-in requirements, expected result and recovery steps in both READMEs. Use real menu and button names for desktop apps.
3. Record development setup, verification commands and collaboration rules in the contribution guide. Verify the private reporting channel and document support and licensing decisions. Tailor the PR template to the environments available.
4. Replace all `{{…}}` prompts and remove unused sections. Run the following check from the profile repository, then go through the [change checklist](#change-checklist).

```sh
node scripts/check-project.mjs ../my-tool --docs
```

Expect unfinished drafts to fail the placeholder check. A passing result covers file structure and basic links. Verify installation, recovery and private reporting separately.

## Example layout

A small CLI with a license and GitHub CI might look like this.

```text
my-tool/
├── README.md
├── README.zh-CN.md
├── LICENSE
├── CONTRIBUTING.md
├── SECURITY.md
├── .gitignore
├── .editorconfig
├── .github/
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/ci.yml
├── docs/
│   ├── DESIGN.md
│   └── ROADMAP.md
├── src/
└── tests/
```

- **Source and tests.** Follow the toolchain. A Go project might use `cmd/`, `internal/` and package tests. A Neovim plugin might use `lua/` and headless tests. Desktop apps can separate `apps/` from core libraries. Document each package's role, entry point and checks in the root guide.
- **Shared files.** Configure ignore rules, editor settings and lockfiles for the chosen stack. Use minimal, sanitized examples. Keep personal overrides, credentials, runtime state, caches, build outputs and temporary screenshots local. Omit empty example directories.
- **Tests and CI.** Provide at least one repeatable check with an expected result. Run the same offline checks in CI where practical. List prerequisites for platform, live service and manual checks. Distinguish local, live and hosted results and record retries alongside initial failures.
- **Collaboration.** Use a topic branch for each change and worktrees for parallel work. Check the author identity and scope before committing. Link existing branch, commit and release rules from the contribution guide.

## When to add documents

| Situation | Suggested location | What to keep there |
| --- | --- | --- |
| Multiple user roles, requirements or acceptance scenarios | [docs/PRD.md](templates/docs/PRD.md) | Move detailed requirements and acceptance criteria here. Reference them from the technical decisions in the design |
| Coding assistants participate in maintenance | [AGENTS.md](templates/AGENTS.template.md) | Reading order, project constraints, essential checks and excluded files. Link shared procedures in the contribution guide |
| Icons, banners, fonts or other third-party assets | [docs/credits.md](templates/docs/credits.md) · [Art brief](templates/ART.md) | Record sources. Credit a single icon in both READMEs or the design document. Use a separate file for multiple sources |
| Distribution or upgrades | [Release notes](templates/docs/RELEASE.md) | Keep the main record in one place. Include compatibility, migration, rollback and tested artifacts |
| Configuration, APIs or workflows outgrow a small example | `docs/CONFIG.md`, `docs/API.md` or topic guides | Link from the README to the actual definitions, interfaces and runnable examples |

Projects may keep their own art or explore a new style. A profile listing needs just one [52 px emblem in the profile style](PROJECT_GUIDE.md#profile-emblem). The project can keep its own branding.

Existing repositories can keep `ROADMAP.md` at the root. Sheba combines requirements and design. Devon.nvim separates its PRD and design. LapraShift keeps a product plan and architecture guide. Check coverage before adding a new file.

## Change checklist

| Change | Update together |
| --- | --- |
| Command, parameter, menu or platform | Both READMEs, relevant help, examples and tests. Describe current behavior and put plans on the roadmap |
| Installation overwrites files or an operation persists state | Explain where changes go, how to back up, undo and verify recovery. Disclose irreversible effects before the step |
| Requirements, architecture or compatibility | Design or PRD, acceptance cases and roadmap status. Record major decisions, alternatives and when to revisit |
| Release, deprecation or end of support | Release notes, version statements, support scope, upgrade and rollback. Remove stale “coming soon” text from both languages |
| Icon or banner | [Profile requirements and art suggestions](PROJECT_GUIDE.md#artwork), provenance, alt text, display sizes and platform entry points. Keep historical screenshots labeled by version |

Before merging, follow the installation, contribution, design, roadmap and reporting links from both READMEs. Run the shortest example. State what you verified, what remains unchecked and why. When adding the project to the personal profile, follow the [listing steps](PROJECT_GUIDE.md#add-a-project).
