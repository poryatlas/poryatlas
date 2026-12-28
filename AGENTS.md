# Maintaining Pory Atlas

Read the [project guide](docs/PROJECT_GUIDE.md) and [artwork catalog](docs/ARTWORK.md). For new projects, see the [repository layout and templates](docs/PROJECT_STRUCTURE.md).

- Keep English first in `README.md` and Simplified Chinese second in `README.zh-CN.md`. Update both together. Maintain existing translations when editing guides.
- Each profile listing needs one matching 52 px emblem in `assets/<key>.svg`. Projects can use their own visual identity. Extra icon sizes and project banners are optional. Use the [art brief](docs/templates/ART.md) when helpful.
- Run `node scripts/check-profile.mjs`. For template or tool changes, also run `node --test scripts/*.test.mjs`. Review both themes, small screens and actual links. See [project checks](docs/PROJECT_GUIDE.md#check-a-project) for individual repositories.
