# Coding agent instructions template

Copy the block into `AGENTS.md` at the project root. Focus on project constraints that are easy to miss. Keep shared workflows in the [contributing guide](CONTRIBUTING.md).

````markdown
# Working on {{Project name}}

Read the [contributing guide](CONTRIBUTING.md), [design notes](docs/DESIGN.md) and [roadmap](docs/ROADMAP.md) first. {{If the project has a separate requirements document, link it and explain its scope.}}

- {{Behavior or compatibility guarantees to preserve and where to verify them.}}
- {{Local settings, runtime state and temporary files to keep out of commits.}}
- {{Documentation and tests that must change with a specific module.}}
- Before committing, run `{{minimum verification command}}`. Report local tests, live checks and CI results separately. Mention skipped checks and the reasons.
````
