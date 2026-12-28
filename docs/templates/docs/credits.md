# Artwork credits template

Projects choose their own art direction. A Pory Atlas listing requires a matching 52 px profile badge, which may be separate from the project logo. Other variants and project banners are optional. Record the origins of the assets you use, including custom designs.

For a single icon, add a short credit to both READMEs or an existing design document. Pin the source link to the full commit. If reuse terms are unclear, say so.

```markdown
Icon by {{creator}}, adapted from [{{source artwork}}]({{permanent source link}}). {{Describe edits, export size, display width and why this version was chosen.}} {{Note reuse terms and any third-party characters or marks.}}
```

For multiple assets, copy the block into `docs/credits.md`. Adjust paths relative to `docs/` and remove rows that do not apply.

````markdown
# {{Project name}} artwork credits

## Assets

| Asset | Creator and source | Use and changes | Terms and attribution |
| --- | --- | --- | --- |
| [Icon]({{icon path}}) | {{Creator}} · [{{Original artwork}}]({{permanent link or path}}) | {{Variant, placement, export size, display width and edits}} | {{Terms, scope and attribution}} |
| [Banner]({{banner path}}) | {{Creator}} · [{{Original artwork}}]({{permanent link or path}}) | {{Composition, lettering and edits}} | {{Terms, scope and attribution}} |

{{Explain how the artwork relates to the project. Identify third-party characters, fonts or marks and their sources.}}

## Production notes

- **Version** — {{Export path, date, editable source or commit link.}}
- **Generation** — {{Tools, known model versions, generated layers and references used.}}
- **Prompt** — {{Final prompt suitable for publication or a link to the record.}}
- **Manual edits** — {{Changes, export dimensions and steps to reproduce the result.}}

## Reuse

{{Identify which assets may be reused and under what conditions. Document code, original artwork and third-party material separately, with links to the relevant terms.}}
````
