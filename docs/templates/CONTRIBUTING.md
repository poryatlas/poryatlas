# Contributing guide template

Copy the block into `CONTRIBUTING.md` at the project root. Test each command in a clean working tree. Start with the shortest useful check, then list checks for specific changes. See the [project layout](../PROJECT_STRUCTURE.md).

````markdown
# Contributing to {{Project name}}

Read the [design notes](docs/DESIGN.md) and [roadmap](docs/ROADMAP.md). Please [report security concerns privately](SECURITY.md).

## Set up a development environment

{{Specify the platform, toolchain versions, dependencies and working directory.}}

```sh
{{Set up the development environment}}
{{Build or run a minimal example}}
{{Run a quick offline test}}
```

{{Describe the expected result, where the test writes temporary data and how to clean up.}}

## Choose checks for your change

| Change | How to test | Expected result |
| --- | --- | --- |
| {{Behavior or public interface}} | {{Command, example or environment needed}} | {{Observable result}} |
| README updates | Run the affected examples from both language versions | Versions, prerequisites, outcomes and recovery instructions agree |

## Submit a change

1. Create a topic branch from {{default branch}}. Address one issue at a time. {{Describe the project's commit and review conventions.}}
2. Update tests and both READMEs when behavior changes. For compatibility changes, explain the impact on existing users, migration steps and rollback.
3. Review `git diff --check` and `git status --short`. Keep local paths, credentials, runtime state and temporary files out of commits.
4. In the pull request, explain why the change is needed, how to verify it, what passed or failed and what you skipped and why. Link to CI logs for details.
````
