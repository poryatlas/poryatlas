# Pull request template

Copy the block into `.github/PULL_REQUEST_TEMPLATE.md`. Keep the prompts as HTML comments. Fill in the sections that apply and link to existing CI results. See the [project layout](../PROJECT_STRUCTURE.md).

````markdown
## What changed and why

<!-- Briefly describe the problem and the outcome. Link to the relevant requirement, design decision or issue. -->

## Verification

<!-- Give reproducible commands or steps, the environment and actual results. Separate offline tests, live checks and CI. Note any gaps and why they remain. -->

## Impact and recovery

<!-- For changes to configuration, compatibility or stored data, cover migration, backups and rollback. For UI changes, consider sanitized before-and-after screenshots. -->

- [ ] I updated the affected tests, documentation in both languages and artwork credits where applicable.
- [ ] I checked the diff for sensitive data, local settings and temporary files.
````
