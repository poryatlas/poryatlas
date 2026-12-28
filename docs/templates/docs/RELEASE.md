# Release notes template

Copy the block into a release page, an entry in an existing changelog or a versioned document under `docs/`. Keep only relevant sections. Link the result from the [roadmap](ROADMAP.md).

````markdown
# {{Project name}} {{Version}} · {{Release status and date}}

{{Highlight the most important change for existing users.}}

## Availability

{{Platforms, runtime requirements, compatible versions and known limitations.}}

{{Artifacts, source commit, download or installation instructions and verification steps.}}

## Upgrade and rollback

1. {{Identify files or settings to back up and any irreversible effects before upgrading.}}
2. {{Explain how to install or migrate, then verify the new version and behavior.}}
3. {{Explain how to restore the previous version and verify recovery. Note any limits on rollback.}}

## Verification

| Environment and version | What to check and how | Result or reason for skipping |
| --- | --- | --- |
| {{Platform and tool versions}} | {{Command, manual steps or CI run}} | {{Observed result}} |
````
