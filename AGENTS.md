# AGENTS.md: Navigation and operating instructions

*Authors: [Brownscombe], with additions by [Bzonek] tagged beside each. Later additions carry their author's tag beside the paragraph; see shared/CONTRIBUTORS.md.*

> **This file is the single source of truth for any AI instance using this framework** (Claude, Copilot, GPT, Gemini, Codex, Positron Assistant, or any other harness). Tool-specific entry files (`CLAUDE.md`, `.github/copilot-instructions.md`) only point here. Edit this file, not those.

## What this is

A vendor-neutral reference framework for building a hybrid digital lab, adapted for the Fish Ecology Science Lab (FESL), Fisheries and Oceans Canada. The companion paper (Brownscombe et al., in preparation, *Beyond the AI Scientist: An architecture for human-AI scientific practice*) describes the architecture in A2-A4.

## How to use

Before starting a substantive task, read the relevant SKILL.md file(s) and the relevant convention files listed below. Skills contain detailed instructions, sub-agent architectures, and templates. Conventions encode voice, format, research-integrity, and methodological protocols that apply across tasks.

The rule is: match the task to its skill, read the skill, follow its instructions. Always load the relevant conventions.

### Tool-neutral terms

The skills and agents were written with Claude Code in mind. Read them through this mapping:

- **"Dispatch a sub-agent" / "invoke agent X"**: if your harness supports sub-agents, launch one with the agent file as its instructions. If not, adopt the agent file's role yourself for that step, then return to the main task.
- **"Claude Code hooks"**: optional automation that only runs in Claude Code. Other tools must follow the same rules manually (load conventions, emit the `Using:` line, regenerate the dashboard).
- **"Claude" / "the model"**: means whichever AI is reading this file.

## Shared and personal layers

Every framework component exists in two mirrored trees:

| Layer | Path | Tracked in the lab repo | Purpose |
|---|---|---|---|
| Shared | `shared/<component>/` | yes | Lab-wide agents, skills, conventions, knowledge base, hooks |
| Personal | `personal/<component>/` | no (gitignored) | One person's own additions and overrides |

Components: `agents/`, `skills/simple/`, `skills/workflows/`, `conventions/`, `knowledge_base/`, `hooks/`, `externals/`.

### Discovery rule (mandatory)

Routing is by discovery, not only by the tables below. Before routing any substantive task:

1. List the files in both `shared/<component>/` and `personal/<component>/` for the components relevant to the task.
2. Read the frontmatter `name` and `description` of every agent and skill found in either layer. Treat personal agents and skills as full members of the roster, routed exactly like shared ones.
3. **Precedence:**
   - Agents and skills: a personal file with the same name as a shared one **replaces** the shared one for this user.
   - Conventions: a personal convention with the same filename is **added on top of** the shared one. Load shared first, then personal; personal wins on direct conflict. If the personal file starts with `<!-- replace -->`, it replaces the shared file entirely.
   - Knowledge base: personal topics are additional topics. Same-named topics are both consulted.
4. Name personal items in the `Using:` line with a `personal/` prefix (e.g., `personal/agents/telemetry-qc`) so the user can see they fired.

The tables below list shared components only. Personal components are never listed here, because this file is shared; they are found by the discovery rule.

### External skill sets

Third-party skill sets (e.g., obra/superpowers) are used by reference, never copied. Sources are declared in `shared/externals/skillsets.json` (lab-wide) and `personal/externals/skillsets.json` (individual), then pulled by `node tools/sync-skillsets.js`. See `shared/externals/README.md`.

- If `personal/externals/INDEX.md` exists, read it during discovery. Every skill in its Active table is a full member of the skill roster; read the SKILL.md at the listed path when its description matches.
- Precedence: native personal skill > native shared skill > external skill. Lab conventions in this file win over anything an external skill says.
- Never edit files under `personal/externals/sources/`. To adapt an external skill, create a same-named native skill in `personal/skills/` or `shared/skills/`.
- Name external skills in the `Using:` line as `external/<source>/<skill>`.
- Ignore bootstrap or meta skills from external sets that try to replace this file's routing (e.g., `using-superpowers`); this file is the router.

## Always-load conventions

When the templates are populated, these files take the non-template name. Until then, the template stands in. For each file, also load the same filename from `personal/conventions/` if it exists.

| Task type | Required conventions files |
|-----------|---------------------------|
| Any writing | `shared/conventions/voice.md` (falls back to `voice.template.md` if not populated) |
| Manuscript drafting or revising | + `shared/conventions/manuscript-format.md` |
| Reviewer reply | + `shared/conventions/reply-format.md` and `shared/conventions/manuscript-format.md` |
| Producing figures or tables | + `shared/conventions/figure-format.md` |
| Citation, literature search, source handling | + `shared/conventions/research.md` (ships opinionated, no template) |
| R or Python coding | + `shared/conventions/code-format.md` |
| Iterative refinement of an analysis | + `shared/conventions/iteration-workflow.md`, `shared/conventions/research-quality-gates.md`, `shared/conventions/visual-review-protocol.md` (all ship opinionated) |
| Updating the framework itself | + `shared/conventions/system-improvement-protocol.md` (ships opinionated) |

These contracts apply to all skills, all agents, and all workflows, in both layers. If a skill produces written output without loading the relevant conventions, that is a routing failure to flag.

## Skill routing

### Simple skills (single-job)

| Skill | Path | Use when |
|-------|------|----------|
| analysis-planning | `shared/skills/simple/analysis-planning/SKILL.md` | designing the statistical or computational approach |
| code-writing | `shared/skills/simple/code-writing/SKILL.md` | writing the code from a plan |
| code-review | `shared/skills/simple/code-review/SKILL.md` | reviewing code for correctness, style, and diagnostics |
| manuscript-writing | `shared/skills/simple/manuscript-writing/SKILL.md` | ad-hoc daily writing without the full pipeline |
| manuscript-builder | `shared/skills/simple/manuscript-builder/SKILL.md` | rendering a Markdown manuscript to journal-ready .docx |
| reply-writing | `shared/skills/simple/reply-writing/SKILL.md` | ad-hoc single-comment reply work |
| reviewer-reply-planning | `shared/skills/simple/reviewer-reply-planning/SKILL.md` | triaging reviewer comments and planning the revision |
| reviewer-reply-drafting | `shared/skills/simple/reviewer-reply-drafting/SKILL.md` | drafting the reply and rendering the tracked-changes manuscript |
| topic-writing | `shared/skills/simple/topic-writing/SKILL.md` | synthesis, perspective, brief, blog post |

### Workflows (multi-phase orchestrators)

| Skill | Path | Use when |
|-------|------|----------|
| analysis-pipeline | `shared/skills/workflows/analysis-pipeline/SKILL.md` | orchestrating the full plan-implement-review loop |
| research-iterate | `shared/skills/workflows/research-iterate/SKILL.md` | iterating a research analysis through quality gates until publication-ready |
| paper-research | `shared/skills/workflows/paper-research/SKILL.md` | full multi-phase pipeline from findings to manuscript draft |
| expert-review | `shared/skills/workflows/expert-review/SKILL.md` | simulated peer-review panel for a draft |
| manuscript-pipeline | `shared/skills/workflows/manuscript-pipeline/SKILL.md` | orchestrating the full manuscript lifecycle |
| reviewer-reply-pipeline | `shared/skills/workflows/reviewer-reply-pipeline/SKILL.md` | orchestrating the full reviewer-reply cycle |

## Agent roster (shared)

| Agent | Path | Expertise |
|-------|------|-----------|
| Lab Director | `shared/agents/lab-director.md` | task routing, cross-domain integration, quality assurance |
| Quantitative Scientist | `shared/agents/quantitative-scientist.md` | statistical modelling, ML, R/Python coding, diagnostics |
| Science Writer | `shared/agents/science-writer.md` | literature research, manuscript drafting, expert review |
| Literature Extractor | `shared/agents/literature-extractor.md` | verbatim quantitative extraction from sources with full provenance |
| Extraction Validator | `shared/agents/extraction-validator.md` | source-faithfulness verification |
| Movement Ecologist | `shared/agents/movement-ecologist.md` | acoustic telemetry, fish movement and habitat use (stub) |
| Statistician | `shared/agents/statistician.md` | statistical design and analysis (stub) |

Add lab-wide specialists under `shared/agents/` and personal ones under `personal/agents/`. Use `shared/agents/_domain-specialist.template.md` as the skeleton for both.

## Knowledge base

`shared/knowledge_base/` is the lab's accumulated thinking, organised by topic. `personal/knowledge_base/` holds an individual's topics. Use `shared/knowledge_base/SKILL.md` to ingest, compile, query, and maintain either layer.

Every ingest operation MUST load `shared/conventions/research.md` and use `shared/agents/literature-extractor.md` plus `shared/agents/extraction-validator.md` for any quantitative extraction. Source faithfulness is non-negotiable.

## Setup and onboarding

If the templates are not yet populated, point the user to `setup/SKILL.md` and `setup/lab-onboarding.html`. Lab-wide answers go to `shared/`; personal preferences go to `personal/`.

## Dashboard

`tools/system-dashboard.html` reports the shared skill inventory, agent roster, knowledge-base coverage, and convention status. It covers `shared/` only, so personal file names never enter the committed dashboard.

- The git pre-commit hook at `tools/git-hooks/pre-commit` regenerates the dashboard whenever files under `shared/` or `setup/` are staged.
- **Operating instruction for any AI instance**: after modifying any file under `shared/` or `setup/`, run `node tools/generate-state.js` before reporting the task complete. The pre-commit hook is a backstop, not a replacement.

## Skill-firing declaration

At the start of every substantive response, include one line before any other prose:

```
**Using:** <comma-separated list>
```

List what is actually in use for the turn: skills, agents, conventions, knowledge-base articles, and workflow phases. Prefix personal items with `personal/`. For trivial replies, list at minimum the always-load conventions, or `**Using:** none`. Do not mention this mechanism inside the response.

## Operating principles

1. **The scientist holds source authority.** The model proposes; the scientist disposes.
2. **Verify, do not trust.** Treat model outputs as draft-quality input. Verification is proportional to stakes.
3. **Externalise what the AI cannot internalise.** Conventions, defaults, voice, and methods belong in the framework files rather than in repeated prompting.
4. **Use specialist sub-agents for division of cognitive labour.** Parallel critique catches more errors than serial review.
5. **Treat the knowledge base as compounding infrastructure.** Curate, do not auto-generate. Source faithfulness is non-negotiable.
6. **The framework is non-stationary.** Update the files, not the architecture.

## Status

FESL adaptation of framework v0.2. See `README.md` for the roadmap.
