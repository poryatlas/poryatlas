# Maintaining Pory Atlas projects

**English** · [简体中文](PROJECT_GUIDE.zh-CN.md)

The profile and project repositories use English first and Simplified Chinese second. Projects choose their own visual identity. To join the profile, a project needs just one 52 px emblem that matches the [existing series](ARTWORK.md).

| Task | Start here |
| --- | --- |
| Start a project | [Required documents](PROJECT_STRUCTURE.md#required-documents) · [Generate drafts](PROJECT_STRUCTURE.md#start-from-the-templates) · [Optional documents](PROJECT_STRUCTURE.md#when-to-add-documents) |
| Maintain a project | [Change checklist](PROJECT_STRUCTURE.md#change-checklist) · [Project checks](#check-a-project) |
| List a repository | [Listing steps](#add-a-project) · [Example entry](#profile-entry) |
| Design artwork | [Profile requirements and suggestions](#artwork) · [Art brief](templates/ART.md) |
| Review a change | [Checks](#checks) |

## Add a project

1. **Choose a public repository.** Confirm that a signed-out reader can understand its purpose. Keep private names and screenshots out of the profile. Experimental projects can describe maturity and limits in their own README.
2. **Choose a display name, repository path and asset key.** For example, `Azalea.nvim` uses `poryatlas/azalea.nvim` and the key `azalea`. Pick an unused key made of lowercase letters and digits with single hyphens between words.
3. **Pick one recognizable feature.** Look for a shape, object or action associated with the tool or its existing logo. If designing a background, the [art brief](templates/ART.md) can help place it in a scene.
4. **Make the profile emblem.** Save a standard SVG as `assets/<key>.svg`. Record the defining feature and source in the [catalog](ARTWORK.md). If supplied, put detailed and micro variants under `assets/icons/detail/<key>.svg` and `assets/icons/micro/<key>.svg`. Store optional PNG banners in `assets/banners/<key>.png` or link to a fixed commit in the project's own art collection. Link only the files provided.
5. **Add both entries.** Use the same position in [README.md](../README.md) and [README.zh-CN.md](../README.zh-CN.md). Group related projects together. Keep installation details in the project repository.
6. **Verify before publishing.** Run the checks below and review both themes at small widths. Keep status changes in sync. On rename, update labels, links and alt text, retaining the asset key where possible. Before removing assets, check the catalog and other references.

### Website and release links

When adding a tool to the [website](https://github.com/poryatlas/poryatlas.github.io), use the same repository path and asset key in its project list. Check the English and Chinese site links and the main-branch workflow links in both profile READMEs. Add a build link once a workflow runs on the default branch. Include a project in release listings after its first public, non-prerelease version. The website builds the light and dark release images from public GitHub Releases. Keep the text link to the release archive usable when images are cached or unavailable. Verify the deployed URLs before linking them from the profile.

Keep the [activity chart](https://poryatlas.github.io/activity/) between the project list and recent releases. It counts non-merge commits by all authors on each listed project's public `main` branch in profile order, using committer timestamps for the last 28 complete UTC days. The image links to 90 days of history. Check the localized links and both themes at wide and narrow widths. Put the width-only source first. Its SVG adapts to the theme internally, so GitHub can rewrite the separate dark-mode condition without changing the layout.

For GitHub About and Topics, include proposed changes in the PR description for review. Keep the description within the supported use cases in the README and retain relevant existing topics. Repository settings are applied and verified separately after review.

## Repository layout

The profile maintains the index, shared artwork and guidelines. Each repository documents its behavior, installation, code, tests and releases.

- **New projects.** See the [repository layout](PROJECT_STRUCTURE.md) for the README pair, contribution guide, reporting policy, design, roadmap and PR template. Start with requirements and acceptance criteria in the design. Split out a PRD when the scope grows. Include the full license when chosen.
- **Existing projects.** Keep the directory structure, asset formats and collaboration rules. Use `README.md` for English and `README.zh-CN.md` for Simplified Chinese. Follow the [change checklist](PROJECT_STRUCTURE.md#change-checklist). Put the smallest example or a direct link near the top. Align prerequisites, sign-in requirements, options, versions and limitations. Explain backup and recovery before persistent changes.
- **Artwork records.** Keep applicable editable files, unlettered backgrounds, sources and export instructions. For generated layers, record prompts, references and manual edits. Leave scratch files and caches out of the repository. Credit one icon in the README pair or design document. Use the [credits template](templates/docs/credits.md) for larger collections.

## Profile entry

Give each entry a name, primary language and one line about what it does. During design, use `Design` in English and `设计中` in Chinese until the implementation has a primary language. Distinguish similar tools with specific wording, such as per-app proxy settings versus per-session routing. Keep character dialogue and artwork lore out of the description.

Replace both repository links, both occurrences of the name, the asset key, language and description. Preserve the repository's capitalization and leave a blank line between paragraphs.

```html
<p>
  <a href="https://github.com/poryatlas/azalea.nvim"><img align="left" width="52" height="52" src="assets/azalea.svg" alt="Azalea.nvim"></a>
  <strong><a href="https://github.com/poryatlas/azalea.nvim">Azalea.nvim</a></strong> &nbsp; <code>Lua</code><br>
  A Neovim setup for remote development
</p>
```

Use the same markup for the Chinese entry, replacing the description with `面向远程开发的 Neovim 配置`. Keep the order, links and icons identical.

For an optional night emblem, wrap the 52 px image in a `<picture>` inside the repository link. Place a single `<source media="(prefers-color-scheme: dark)" srcset="assets/alola-moon.svg">` before the fallback image, as in [Alola](../README.md). Use both SVGs in both languages and keep a single project entry.

## Artwork

| Where the art appears | What applies |
| --- | --- |
| Project repositories, apps and releases | Keep the current branding or explore a new style suited to the project. The ukiyo-e treatment, silhouettes, circular emblems, red seals and palette below are suggestions |
| Personal profile listing | Every entry needs one standard SVG emblem that matches the series. It can coexist with a different project logo |
| Additional catalog artwork | Detailed and micro icons and a project banner are independently optional |

For example, a pixel-art app can keep its logo and banner. To list it, adapt its distinctive silhouette into a profile emblem. Credit the sources and record usage terms regardless of the style.

### Profile emblem

At 52 px, match the series with a paper-colored ground, indigo silhouettes, a fine rim and restrained woodcut lines. Use vermilion and local accents where they help identify the subject.

- Use a transparent square SVG with `viewBox="0 0 256 256"`. Center the circle at (128, 128) with an outer radius near 121. Leave the corners transparent. Compare against [Sheba](../assets/sheba.svg) and give ears, eyes, horns and handheld objects room inside the rim.
- Compare at 52 px on light and dark backgrounds. If making a small variant, test at 24 and 16 px. Sheba shows a terminal and gear at 52 px. Ears, eyes and tiny teeth can carry the design at 16 px.
- Export a self-contained SVG with a title like `<title>Sheba · Munchlax</title>`. Use paths, grouped elements and local gradients. Avoid scripts, external images and local font dependencies.

### Choosing variants for a project

If using these emblems, choose by rendered width, then export at the required pixel density. A 72 px image may use an existing 512 or 1024 px PNG. Compare the variants available.

| Rendered width | Start with | What to look for |
| --- | --- | --- |
| 16–32 px | Micro | Keep the outline and one identifying feature. Drop small lettering and dense lines |
| 33–47 px | Compare micro and standard | Check gaps around eyes and objects. LapraShift's 36 px header should show the ear and neck |
| 48–64 px | Standard | Check the action and props. Compare the profile emblems at 52 px |
| 65–79 px | Compare standard and detailed | Inspect fine lines in both themes. At 72 px Sheba's terminal reads well in the standard version. Devon.nvim's roof and red eye remain clear in the detailed version |
| 80 px and up | Detailed | Consider texture and distant scenery. Review edges at actual size |

Record the source, export size, rendered width and rationale. For a shared emblem include the source commit and variant. Before replacing an original at the same path, pin its attribution to a commit containing the original. Fixed vermilion motifs such as LapraShift's sun and cap are decorative. Give changing states their own labels or symbols.

For desktop apps, check headers, windows, trays, system icons, installers and uninstallers where applicable. High-density layers with the same pixel count can serve different logical sizes. Record ICO or ICNS decoding, resource compilation and native testing separately. Historical mockups can retain their original artwork with a version label.

### Banners

These suggestions are for projects that want the ukiyo-e treatment. Reuse print textures, paper, indigo shadows and seals. Give each project a distinct setting, action and light source. Waves suit Lapras's crossing. Hoopa's ring connects two places.

1. The profile catalog uses **3:1** artwork, currently **2172 × 724**. Projects may choose other proportions for their own banners. Start with unlettered artwork. Keep the subject around 70–80% across and leave the 6–55% area quiet enough for a title.
2. Use a bold, slightly slanted sans serif on the left with a small vermilion seal. Start at about 6% of the width, with a baseline near 52% of the height. A seal about 9% of the height can carry a simplified project symbol. Preserve capitalization, spaces and suffixes such as `.nvim`. Outline the finished lettering.
3. Use broad light and shadow with a few lines following the form. Try indigo `#102F4B`, sea blue `#427893`, blue gray `#92B4BD`, paper `#FFF1D5` and vermilion `#C34430`. Add a local color such as grass green. Use light lettering on dark grounds or indigo on paper.
4. Check the subject's gaze, hands, props, posture and contact shadows. Watch for brims covering eyes, ears touching the frame or fingers crossing objects. Catch light on the silhouette with a narrow edge.
5. The profile uses separate day and night scenes. A single project banner can work in both themes. Check the name and subject at phone width before adding detail.

## Checks

Run these offline commands from the profile repository with Node.js. They use only built-in modules.

### Check the profile

```sh
node scripts/check-profile.mjs
node --test scripts/*.test.mjs
```

The [profile check](../scripts/check-profile.mjs) compares names, links, order and 52 px dimensions. It checks standard SVG titles, canvases and external references, both profile banners, localized activity links and image variants, and relative paths in maintenance documents. It validates extra SVGs and 3:1 catalog banners when present. Run the tests after editing templates, tools or entry markup.

### Check a project

```sh
node scripts/check-project.mjs ../my-tool --docs
node scripts/check-project.mjs ../Hoopa --docs --design docs/PRD.md
node scripts/check-project.mjs ../sheba --icon assets/icon.svg --width 72 --source-ref faef3e520bc75c57fa13937e981eac817a015389
```

The [project checker](../scripts/check-project.mjs) reads a working tree without installing dependencies. Substitute the actual paths and source commit.

- By default it checks the English and Chinese READMEs for text, language links, local paths and unfilled prompts. Use `--primary` and `--translation` for custom paths.
- `--docs` includes the [required documents](PROJECT_STRUCTURE.md#required-documents), local links and full-line command placeholders. The roadmap may live at the root or under `docs/`. Use `--design` for an existing equivalent, such as Hoopa's `docs/PRD.md` or LapraShift's `docs/architecture.md`.
- Optionally use `--icon` for an adopted SVG or square PNG shown in both READMEs. `--width` checks the declared HTML width. Review app icons and banners separately.
- `--source-ref` looks for a link to the artwork or catalog at a specific profile commit in the READMEs, design or `docs/credits.md`. Compare the actual artwork separately.

### Manual review

- [ ] Open both languages in both themes at about 360 and 850 px. Check wordmarks, seals, wrapping and icon alignment.
- [ ] Open each public repository. Verify purpose, primary language, installation and recovery. Check section anchors and translation accuracy.
- [ ] Compare the new profile emblem at 52 px with the rest on light and dark grounds. Confirm style, recognizability and transparent edges. Review any other supplied variants at their intended sizes.
- [ ] Check attribution and usage terms. Remove leftover prompts, personal paths, scratch files and private data.
