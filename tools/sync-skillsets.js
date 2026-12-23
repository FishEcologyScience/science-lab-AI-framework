#!/usr/bin/env node
// Authors: [Bzonek]. Later additions carry their author's tag beside the paragraph; see shared/CONTRIBUTORS.md.
/**
 * sync-skillsets.js: pull external skill sets (e.g. obra/superpowers) into the
 * personal layer at pinned commits, without copying them into the lab repo.
 *
 * Config (JSON, merged in this order; personal wins):
 *   shared/externals/skillsets.json     committed, lab-wide sources
 *   personal/externals/skillsets.json   gitignored, your own sources and swaps
 *
 * Output (all gitignored, under personal/externals/):
 *   sources/<source>/   git clones checked out at the pinned ref
 *   INDEX.md            active external skills, read by AI tools via AGENTS.md
 *
 * Usage:
 *   node tools/sync-skillsets.js              clone or fetch, check out pins, write INDEX.md
 *   node tools/sync-skillsets.js --list       also print every available skill per source
 *   node tools/sync-skillsets.js --check      report upstream commits newer than each pin
 *   node tools/sync-skillsets.js --positron   also link active skills into Positron Assistant
 *                                             (~/.posit/assistant/skills, as junctions)
 *   node tools/sync-skillsets.js --unlink     remove only the Positron links this script made
 *
 * Environment:
 *   SKILLSETS_POSITRON_DIR   override the Positron skills folder (used for testing)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const SHARED_CFG = path.join(ROOT, 'shared', 'externals', 'skillsets.json');
const PERSONAL_DIR = path.join(ROOT, 'personal', 'externals');
const PERSONAL_CFG = path.join(PERSONAL_DIR, 'skillsets.json');
const SOURCES_DIR = path.join(PERSONAL_DIR, 'sources');
const INDEX = path.join(PERSONAL_DIR, 'INDEX.md');
const LINKS = path.join(PERSONAL_DIR, '.positron-links.json');
const POSITRON_DIR = process.env.SKILLSETS_POSITRON_DIR
  || path.join(os.homedir(), '.posit', 'assistant', 'skills');

const args = new Set(process.argv.slice(2));
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function rel(p) { return path.relative(ROOT, p).split(path.sep).join('/'); }
function fail(msg) { console.error(`sync-skillsets: ${msg}`); process.exit(1); }
function warn(msg) { console.warn(`  warning: ${msg}`); }

function git(cwd, ...a) {
  return execFileSync('git', a, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function readConfig(p) {
  if (!fs.existsSync(p)) return { sources: {} };
  try {
    const cfg = JSON.parse(fs.readFileSync(p, 'utf8'));
    return { sources: cfg.sources || {} };
  } catch (e) {
    return fail(`cannot parse ${rel(p)}: ${e.message}`);
  }
}

function mergeConfigs(shared, personal) {
  const out = {};
  for (const [k, v] of Object.entries(shared.sources)) out[k] = { ...v, layer: 'shared' };
  for (const [k, v] of Object.entries(personal.sources)) {
    if (v.disabled) { delete out[k]; continue; }
    out[k] = out[k] ? { ...out[k], ...v, layer: 'shared+personal' } : { ...v, layer: 'personal' };
  }
  return out;
}

function readFrontmatter(file) {
  const text = fs.readFileSync(file, 'utf8');
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const fm = {};
  if (!m) return fm;
  const lines = m[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const kv = lines[i].match(/^(name|description):\s*(.*)$/);
    if (!kv) continue;
    let val = kv[2].trim();
    if (val === '' || val === '>' || val === '|' || val === '>-' || val === '|-') {
      const parts = [];
      while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) parts.push(lines[++i].trim());
      val = parts.join(' ');
    }
    fm[kv[1]] = val.replace(/^["']|["']$/g, '').trim();
  }
  return fm;
}

function nativeSkillNames() {
  const names = new Set();
  for (const layer of ['shared', 'personal']) {
    for (const cat of ['simple', 'workflows']) {
      const dir = path.join(ROOT, layer, 'skills', cat);
      if (!fs.existsSync(dir)) continue;
      for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        if (e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'SKILL.md'))) names.add(e.name);
      }
    }
  }
  return names;
}

// ---------------------------------------------------------------------------
// Sources
// ---------------------------------------------------------------------------

function syncSource(name, src) {
  if (!NAME_RE.test(name)) fail(`source name "${name}" must use lowercase letters, numbers, and single hyphens`);
  if (!src.repo || !/^https:\/\//.test(src.repo)) fail(`source "${name}" needs an https "repo" URL`);
  const dir = path.join(SOURCES_DIR, name);
  const ref = src.ref || 'main';

  if (!fs.existsSync(path.join(dir, '.git'))) {
    console.log(`clone   ${name} <- ${src.repo}`);
    fs.mkdirSync(SOURCES_DIR, { recursive: true });
    execFileSync('git', ['clone', '--quiet', src.repo, dir], { stdio: 'inherit' });
  } else {
    const remote = git(dir, 'remote', 'get-url', 'origin');
    if (remote !== src.repo) fail(`source "${name}" clone points at ${remote}, config says ${src.repo}. Delete ${rel(dir)} and re-run.`);
    git(dir, 'fetch', '--quiet', '--tags', 'origin');
  }

  let target;
  try { target = git(dir, 'rev-parse', '--verify', '--quiet', `origin/${ref}^{commit}`); } catch { target = null; }
  if (!target) {
    try { target = git(dir, 'rev-parse', '--verify', '--quiet', `${ref}^{commit}`); } catch { fail(`source "${name}": ref "${ref}" not found`); }
  }
  if (git(dir, 'status', '--porcelain')) fail(`source "${name}" has local edits in ${rel(dir)}. Never edit external clones; override by name in shared/ or personal/skills/ instead.`);
  if (git(dir, 'rev-parse', 'HEAD') !== target) git(dir, 'checkout', '--quiet', '--detach', target);

  const isPinned = /^[0-9a-f]{7,40}$/.test(ref);
  console.log(`ok      ${name} @ ${target.slice(0, 10)}${isPinned ? ' (pinned)' : ` (tracking ${ref})`}`);
  return { dir, sha: target, ref, isPinned };
}

function discoverSkills(dir, src) {
  const base = path.join(dir, src.skills_path || 'skills');
  if (!fs.existsSync(base)) { warn(`no "${src.skills_path || 'skills'}" folder in ${rel(dir)}; set "skills_path"`); return []; }
  return fs.readdirSync(base, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(base, e.name, 'SKILL.md')))
    .map((e) => {
      const fm = readFrontmatter(path.join(base, e.name, 'SKILL.md'));
      return { folder: e.name, dir: path.join(base, e.name), name: fm.name || e.name, description: fm.description || '' };
    });
}

function checkUpdates(name, info, src) {
  let upstream;
  try { upstream = git(info.dir, 'rev-parse', 'origin/HEAD'); } catch { warn(`${name}: cannot resolve origin/HEAD`); return; }
  if (upstream === info.sha) { console.log(`        up to date with upstream default branch`); return; }
  const ahead = git(info.dir, 'rev-list', '--count', `${info.sha}..${upstream}`);
  console.log(`        upstream is ${ahead} commit(s) ahead (${upstream.slice(0, 10)})`);
  const enabled = src.enable || [];
  const scope = enabled.includes('*') ? [src.skills_path || 'skills'] : enabled.map((s) => `${src.skills_path || 'skills'}/${s}`);
  if (!scope.length) return;
  const diff = git(info.dir, 'diff', '--stat', info.sha, upstream, '--', ...scope);
  console.log(diff ? diff.split('\n').map((l) => `        ${l}`).join('\n') : '        no changes to enabled skills');
}

// ---------------------------------------------------------------------------
// Positron Assistant links (directory junctions on Windows, symlinks elsewhere)
// ---------------------------------------------------------------------------

function readLinks() { try { return JSON.parse(fs.readFileSync(LINKS, 'utf8')); } catch { return []; } }

function removeLink(p) {
  let st;
  try { st = fs.lstatSync(p); } catch { return; }
  if (!st.isSymbolicLink()) { warn(`${p} is a real folder, not a link; left untouched`); return; }
  try { fs.unlinkSync(p); } catch { fs.rmdirSync(p); }
}

function unlinkAll() {
  for (const p of readLinks()) removeLink(p);
  if (fs.existsSync(LINKS)) fs.unlinkSync(LINKS);
}

function linkPositron(active) {
  const previous = new Set(readLinks());
  const next = [];
  fs.mkdirSync(POSITRON_DIR, { recursive: true });
  for (const s of active) {
    if (!NAME_RE.test(s.name) || s.name !== s.folder) { warn(`skip Positron link for ${s.source}/${s.folder}: folder and frontmatter name must match and be lowercase-hyphenated`); continue; }
    const linkPath = path.join(POSITRON_DIR, s.name);
    if (fs.existsSync(linkPath) && !previous.has(linkPath)) { warn(`skip ${s.name}: ${linkPath} already exists and was not created by this script`); continue; }
    if (previous.has(linkPath)) removeLink(linkPath);
    fs.symlinkSync(s.dir, linkPath, 'junction');
    next.push(linkPath);
  }
  for (const p of previous) if (!next.includes(p)) removeLink(p);
  fs.writeFileSync(LINKS, JSON.stringify(next, null, 2));
  console.log(`linked  ${next.length} skill(s) into ${POSITRON_DIR}`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

if (args.has('--unlink')) { unlinkAll(); console.log('removed Positron links created by this script'); process.exit(0); }

const sources = mergeConfigs(readConfig(SHARED_CFG), readConfig(PERSONAL_CFG));
if (!Object.keys(sources).length) {
  console.log('No sources configured. Add one to personal/externals/skillsets.json (see shared/externals/README.md).');
}

const native = nativeSkillNames();
const active = [];
const overridden = [];
const seen = new Map();

for (const [name, src] of Object.entries(sources)) {
  const info = syncSource(name, src);
  const skills = discoverSkills(info.dir, src);
  if (args.has('--list')) console.log(`        available: ${skills.map((s) => s.folder).join(', ') || '(none)'}`);
  if (args.has('--check')) checkUpdates(name, info, src);

  const enable = src.enable || [];
  const disable = new Set(src.disable || []);
  if (!enable.length) warn(`${name}: "enable" is empty, so no skills are active. Run with --list to see options.`);
  const wanted = enable.includes('*') ? skills : skills.filter((s) => enable.includes(s.folder));
  for (const miss of enable.filter((e) => e !== '*' && !skills.some((s) => s.folder === e))) warn(`${name}: enabled skill "${miss}" not found`);

  for (const s of wanted) {
    if (disable.has(s.folder)) continue;
    const entry = { ...s, source: name, sha: info.sha, layer: src.layer };
    if (native.has(s.name)) { overridden.push(entry); continue; }
    if (seen.has(s.name)) warn(`skill "${s.name}" is enabled in both ${seen.get(s.name)} and ${name}; refer to them as <source>/${s.name}`);
    seen.set(s.name, name);
    active.push(entry);
  }
}

const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
const md = [
  '# External skills index (generated)',
  '',
  `Generated by tools/sync-skillsets.js on ${now}. Do not edit. Change shared/externals/skillsets.json or personal/externals/skillsets.json and re-run.`,
  '',
  'Route these exactly like shared and personal skills: match the request to the description, read the SKILL.md at the path, follow it. Name them in the Using: line as `external/<source>/<skill>`. Lab conventions in AGENTS.md still apply and win on conflict.',
  '',
  '## Active',
  '',
  '| Skill | Source | Commit | Layer | Description | Path |',
  '|---|---|---|---|---|---|',
  ...active.map((s) => `| ${s.name} | ${s.source} | ${s.sha.slice(0, 10)} | ${s.layer} | ${s.description.replace(/\|/g, '\\|')} | \`${rel(path.join(s.dir, 'SKILL.md'))}\` |`),
  '',
  '## Overridden by a native skill of the same name (not active)',
  '',
  ...(overridden.length ? overridden.map((s) => `- ${s.source}/${s.name}`) : ['- none']),
  '',
];
fs.mkdirSync(PERSONAL_DIR, { recursive: true });
fs.writeFileSync(INDEX, md.join('\n'));
console.log(`wrote   ${rel(INDEX)} (${active.length} active, ${overridden.length} overridden)`);

if (args.has('--positron')) linkPositron(active);
