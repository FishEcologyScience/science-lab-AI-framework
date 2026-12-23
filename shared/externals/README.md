# shared/externals/

*Authors: [Bzonek]. Later additions carry their author's tag beside the paragraph; see shared/CONTRIBUTORS.md.*

External skill sets (for example obra/superpowers) are used by reference, not copied. Each person pulls the sources they want into their personal layer at a pinned commit, so upstream updates stay available and sets can be mixed, matched, or swapped without touching lab files.

## Layers

| File | Tracked | Purpose |
|---|---|---|
| `shared/externals/skillsets.json` | yes | Lab-wide sources everyone gets. Starts empty. Add a source here only after the lab agrees on it. |
| `shared/externals/skillsets.example.json` | yes | Reference for the format. Not read by the script. |
| `personal/externals/skillsets.json` | no | Your own sources, enables, disables, and swaps. Merged on top of the shared file. |
| `personal/externals/sources/` | no | Git clones of each source at its pinned commit. Never edit these. |
| `personal/externals/INDEX.md` | no | Generated list of active external skills. AI tools read this via `AGENTS.md`. |

## Format

```json
{
  "sources": {
    "<source-name>": {
      "repo": "https://github.com/<owner>/<repo>",
      "ref": "main or a tag or a commit sha",
      "skills_path": "skills",
      "enable": ["skill-a", "skill-b"],
      "disable": []
    }
  }
}
```

- `ref`: a branch name tracks upstream on every sync; a commit sha pins it. Pin anything in the shared file.
- `skills_path`: folder in the source repo that holds `<skill>/SKILL.md` folders. Defaults to `skills`.
- `enable`: skill folder names, or `["*"]` for all. Empty means nothing is active.
- In the personal file, a source with the same name as a shared one overrides its fields. `"disabled": true` removes a shared source for you only.

## Commands

```
node tools/sync-skillsets.js              clone or fetch, check out refs, write INDEX.md
node tools/sync-skillsets.js --list       show every available skill per source
node tools/sync-skillsets.js --check      show upstream commits newer than your ref, and which enabled skills changed
node tools/sync-skillsets.js --positron   also link active skills into Positron Assistant (~/.posit/assistant/skills)
node tools/sync-skillsets.js --unlink     remove only the Positron links this script created
```

## Precedence

1. A native skill in `personal/skills/` or `shared/skills/` with the same name always wins. To adapt an external skill (R examples, lab voice), create a same-named skill in the native layer; the external one is marked overridden and keeps receiving updates.
2. External skills with the same name in two sources are both listed; refer to them as `<source>/<skill>`.
3. Lab conventions in `AGENTS.md` apply to external skills and win on conflict.

## Updating

Run `--check` to see what changed upstream. For a pinned source, move `ref` to the new sha after reading the diff. Updating a shared pin is a normal reviewed commit.
