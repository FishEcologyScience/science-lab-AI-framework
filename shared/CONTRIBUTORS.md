# Contributors and attribution

*Authors: [Bzonek]. Later additions carry their author's tag beside the paragraph.*

Every file in this framework names its authors near the top. When someone adds to a file later, their tag goes beside what they added. The tags exist so that anyone planning to change a section knows who to talk to first.

## Registry

| Tag | GitHub | Role | Source | Licence | Ask them about |
|---|---|---|---|---|---|
| [Brownscombe] | jakebrownscombe | Original framework author | https://github.com/jakebrownscombe/science-lab-AI-framework | Docs CC BY 4.0, code MIT | Framework architecture; everything tagged [Brownscombe] |
| [Bzonek] | pbzonek | FESL adaptation | https://github.com/FishEcologyScience/science-lab-AI-framework | Same as the repo | Shared/personal layers, external skill sets, FESL conventions and agents, attribution |
| [obra] | obra | External skill set (superpowers) | https://github.com/obra/superpowers | MIT | Content tagged [obra/...] |
| [DietrichGebert] | DietrichGebert | External skill set (ponytail) | https://github.com/DietrichGebert/ponytail | MIT | Content tagged [DietrichGebert/...] |
| [multica-ai] | multica-ai | External skill set (andrej-karpathy-skills, derived from Andrej Karpathy's public observations) | https://github.com/multica-ai/andrej-karpathy-skills | No licence file; paraphrased with attribution | Content tagged [multica-ai/...] |

External authors are identified by GitHub handle only. They did not contribute to this repo; their content was adapted from their public repositories, so questions about it belong on those repos. Licence notices inside adapted files keep the copyright line their licence requires.

## How to tag

- **File level:** near the top, one line: `*Authors: [Tag].*` A file written entirely by one author needs nothing else.
- **Additions:** when you add a paragraph, list, table row, or section to an existing file, put your tag at the end of it, e.g. `... as above. [Bzonek]`. A tag at the end of a new section's first paragraph covers the whole section.
- **Substantial rewrites** of someone else's paragraph carry both tags, e.g. `[Brownscombe + Bzonek]`. Typo fixes, path updates, and formatting need no tag.
- **External content:** tag with the GitHub handle, plus the skill name when a file draws on several skills, e.g. `[obra/writing-plans]`, `[DietrichGebert/ponytail-review]`.
- **New contributors:** add a registry row the first time you tag something. Use your surname as the tag and your GitHub handle in the second column.
- **AI tools** tag on behalf of the person they are working with, never as themselves.
- **Code files** use a comment line. JSON and HTML files are not tagged; use git history for those.
