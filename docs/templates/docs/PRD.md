# Product requirements template

When requirements need separate tracking, copy the block into `docs/PRD.md`. Give each requirement a short, stable identifier that design notes and tests can cite. Keep small projects' requirements in the [design notes](DESIGN.md).

````markdown
# {{Project name}} product requirements

[Design](DESIGN.md) · [Roadmap](ROADMAP.md)

## Problem and scope

{{Identify the users, a typical task, the current obstacle and the evidence for it.}}

{{Describe the intended outcome and the cases left to other tools.}}

## R1 · {{Observable user behavior}}

- **Prerequisites and action** — {{Inputs, environment, permissions and user action.}}
- **Success** — {{Visible result, output, exit status or data change.}}
- **Failure and recovery** — {{State preserved on failure and how to retry or recover.}}
- **Compatibility** — {{Affected workflows, platforms, data or plugins.}}
- **Acceptance** — {{Test case, reproduction steps or link to a test.}}

## Open questions

{{Assumptions to verify, choices they affect and evidence needed to decide.}}
````
