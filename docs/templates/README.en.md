# New project README · English

Copy the block below into `README.en.md` at the project root. Pair it with the [Chinese template](README.md) and place the shared banner in `docs/assets/banner.png`. Existing repositories can keep their default language and filenames. Adjust both language links if needed.

Replace every `{{…}}` and remove unused sections and links. Keep commands identical in both languages. For a graphical app, describe the clicks instead. Link to the actual license file or state that no license has been chosen.

````markdown
![{{Project name and a short description of the scene}}](docs/assets/banner.png)

# {{Project name}}

{{Describe a typical user, task and outcome in one sentence.}}

[简体中文](README.md) · English

## Quick start

Tested on {{platforms and versions}}. Before you begin, prepare {{dependencies, permissions or input files}}.

{{Explain what the example changes and whether to make a backup first.}}

```sh
{{Installation command}}
{{Shortest command that completes a typical task}}
```

{{Describe the expected output, visible change or resulting file.}}

## Limitations and recovery

- {{Known limitation, when it occurs and what it affects}}
- {{How to undo the example and verify the original state}}

## Development and verification

Run these commands from the repository root.

```sh
{{Development setup command}}
{{Command to verify a change}}
```

{{Describe the expected result and any remaining manual checks.}}

[Design](docs/DESIGN.md) · [Credits](docs/credits.md) · [{{License name}}]({{LICENSE_PATH}})
````
