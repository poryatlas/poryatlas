# Requirements and design template

Copy the block into `docs/DESIGN.md`. Small projects can keep requirements and acceptance criteria here. If you maintain a separate [product requirements document](PRD.md), link to the relevant requirements and criteria. Resolve relative paths from `docs/`. See the [project layout](../../PROJECT_STRUCTURE.md).

````markdown
# {{Project name}} design

[Getting started](../README.md) · [Roadmap](ROADMAP.md)

## Scope and acceptance criteria

{{Who encounters which problem, and under what conditions?}}

- **Supported behavior** — {{What can users do, and in which environments?}}
- **Out of scope** — {{What is excluded, and why?}}
- Given {{inputs and prerequisites}}, when {{action}}, expect {{observable output or state}}.
- If {{a common failure occurs}}, {{describe what stays intact and how to recover}}.

## From input to result

{{Trace one real operation through the entry point and key modules. Identify where data is read or written and what happens if a step fails.}}

| Responsibility | Implementation | Verification |
| --- | --- | --- |
| {{Module responsibility}} | {{Repository path or symbol}} | {{Test location or reproduction steps}} |

## Design decisions

### {{Date}} · {{A choice that affects future maintenance}}

- **Context** — {{Problem and constraints, with supporting documentation or experiment results.}}
- **Trade-offs** — {{Options considered, chosen approach and costs.}}
- **Impact** — {{Affected components, interfaces, existing data and compatibility.}}
- **Review** — {{Verification steps and observations. Identify conditions for revisiting or reversing this decision.}}
````
