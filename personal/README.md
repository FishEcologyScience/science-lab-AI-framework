# personal/

*Authors: [Bzonek]. Later additions carry their author's tag beside the paragraph; see shared/CONTRIBUTORS.md.*

Your own agents, skills, conventions, knowledge-base topics, and hooks. Everything in this folder except this README and the `.gitkeep` placeholders is gitignored, so it never reaches the lab repo.

The layout mirrors `shared/`:

```
personal/
  agents/            personal specialist agents (same format as shared/agents/)
  skills/simple/     personal single-job skills (<name>/SKILL.md)
  skills/workflows/  personal multi-phase skills
  conventions/       personal additions to shared conventions (same filename = layered on top)
  knowledge_base/    personal topics
  hooks/             personal automation scripts
  externals/         your external skill sets (skillsets.json, cloned sources, generated INDEX.md)
```

## External skill sets

To use skills from repos like obra/superpowers without copying them, list them in `personal/externals/skillsets.json` (format in `shared/externals/README.md`) and run `node tools/sync-skillsets.js`. Add `--positron` to make them appear in Positron Assistant too. Swap sets by editing the JSON and re-running.

## How the AI finds these files

`AGENTS.md` instructs every AI tool to scan both `shared/` and `personal/` before routing. You do not need to register personal files anywhere. Give each agent and skill a YAML frontmatter `name` and `description`; the description is what the AI matches against your request.

Precedence:

- Agents and skills: a personal file with the same name as a shared one replaces it, for you only.
- Conventions: a personal file with the same name is loaded after the shared one and wins on conflict. Start the file with `<!-- replace -->` to replace the shared file entirely.

When a personal item is used, it appears in the AI's `**Using:**` line with a `personal/` prefix. If it never appears, check the frontmatter description.

## Backing up as a private repo

Gitignored files are not versioned by the lab repo. To keep a history, make `personal/` its own private git repo. The lab repo ignores it, including its `.git` folder, so the two never conflict.

1. Add `personal/.gitignore` that ignores the lab-owned files (`README.md`, `**/.gitkeep`) and rebuildable ones (`externals/sources/`, `externals/INDEX.md`, `externals/.positron-links.json`). Every file then belongs to exactly one repo.
2. Run `git init` inside `personal/` and commit.
3. In GitHub Desktop: File > Add local repository > choose `personal/`, then Publish as a private repo.

To restore on a new machine: clone the lab repo, delete its `personal/` skeleton, clone your personal repo into `personal/`, run `git checkout -- personal` from the lab root to restore the skeleton files, then `node tools/sync-skillsets.js`.

## Promoting to shared

To share something with the lab, move it into the matching `shared/` folder and commit it on a branch for review.
