// The Claude plugin directory's rules for plugins that aren't from a Verified organization, as checks.
// Text only: no hooks, no local MCP servers, no scripts, no images, no fields Claude Code doesn't read.
// Used by lint-skills.mjs on plugins/kiwistack-skills.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEXT = new Set(['.md', '.txt', '.json', '.yaml', '.yml']);
// Images and fonts: the directory's policy check refused the edition's icon on 2026-12-11 ("Images or
// fonts that can't be checked"), although the same icon passed on 2026-11-20. Keep the edition text-only;
// the listing icon is set in the developer portal, not in the plugin.
const IMAGE_OR_FONT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.svg', '.ttf', '.otf', '.woff', '.woff2']);
const REFUSED_NAMES = new Set(['hooks.json', '.mcp.json', '.lsp.json', 'monitors.json', 'package.json', 'package-lock.json',
  'pnpm-workspace.yaml', 'pnpm-lock.yaml', 'yarn.lock', '.npmrc', '.yarnrc', '.yarnrc.yml', 'bunfig.toml']);
const PLUGIN_FIELDS = new Set(['name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'privacyPolicyUrl']);
const SAFE_PATH = /^[A-Za-z0-9._\-/]+$/;
// The directory's text rule, as stated when it refused 0.4.4 (2026-12-11): "Remove install steps, download
// and shell commands, package manager names such as npm, variables such as $TOKEN, and names of settings or
// credentials files such as .mcp.json from every file, including the README and plugin.json. Remove web
// addresses too, including bare domains and email addresses", plus hook names, agent files such as
// CLAUDE.md, Claude Code options, ${...} options and character codes. Web addresses may stay in the
// top-level README and in plugin.json link fields. The check matches words, so these are words too.
const TEXT_RULES = [
  [/~\/\.kiwistack/, 'a full-plugin leftover'],
  [/\b(npx|npm|pnpm|yarn|pip|uvx|pipx|brew|curl|wget)\b|node_modules|now-sdk/i, 'a package manager or shell command'],
  [/\binstall(s|ed|ing)?\b|\bdownload/i, 'an install or download step'],
  [/\b(CLAUDE|AGENTS)\.md\b|\.mcp\.json|settings\.json|\.env\b|with credentials/i, 'a settings, credentials or agent file'],
  [/\b(SessionStart|SessionEnd|PreToolUse|PostToolUse|UserPromptSubmit|SubagentStop|PreCompact)\b/, 'a hook name'],
  [/(^|\s)--[a-z][a-z-]+/m, 'a command-line option'],
  [/\$[A-Za-z_][A-Za-z0-9_]*|\$\{/, 'a variable'],
  [/&#?[a-z0-9]+;/i, 'a character code'],
  [/\blinks?\b/i, 'the word "link"'],
];
const WEB_ADDRESS = /https?:\/\/|\bwww\.|\b[\w.-]+@[\w-]+\.[a-z]{2,}\b|\b[a-z0-9-]+\.(com|io|dev|org|net|ai)\b/i;
// ServiceNow names the edition needs. They match the words above but aren't install steps. If the
// directory refuses them, appeal: don't rename real tables.
const ALLOWED = /sn_install_base_item|cmdb_sam_sw_install|\b[Ii]nstall base\b|Discovered installs/g;
const LINK_FIELDS = new Set(['homepage', 'repository', 'privacyPolicyUrl']);
// 0.4.5 (2026-12-12) was refused for "download, web address, or link" in files whose only such text was
// dotted names ending in a real domain ending: gs.info, Now.ID, docs/instance-artifacts.md. So any dotted
// name whose last part is on IANA's list (tools/tlds.txt) counts, except the plugin's own pointers to its
// Markdown files (references/<x>.md, ../<skill>/SKILL.md), which the skills need to open each other.
const TLDS = new Set(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'tlds.txt'), 'utf8')
  .split(/\r?\n/).filter((l) => l && !l.startsWith('#')).map((l) => l.toLowerCase()));
const DOTTED = /[A-Za-z0-9_<>*'\[\]\/-]+(?:\.[A-Za-z0-9_-]+)+/g;
const OWN_POINTER = /(^|\/)references\/[^/]+\.md$|(^|\/)SKILL\.md$/;

function textProblems(rel, text) {
  const out = [];
  const t = text.replace(ALLOWED, '');
  for (const [re, what] of TEXT_RULES) {
    const hit = t.match(re);
    if (hit) out.push(`has ${what} ("${hit[0].trim()}"): the directory refuses commands and web addresses in plugin text`);
  }
  const hit = t.match(WEB_ADDRESS);
  if (hit) out.push(`has a web address ("${hit[0]}"): only plugin.json link fields may carry one`);
  for (const m of t.matchAll(DOTTED)) {
    const tok = m[0];
    if (OWN_POINTER.test(tok)) continue;
    if (TLDS.has(tok.split('.').pop().toLowerCase())) out.push(`has "${tok}", which reads as a web address (it ends in a domain ending)`);
  }
  return out;
}

function files(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p) : [p];
  });
}

/** Returns [file, message] pairs for every rule the plugin folder breaks. */
export function checkDirectoryRules(dir) {
  const problems = [];
  const bad = (file, msg) => problems.push([file, msg]);
  const utf8 = new TextDecoder('utf-8', { fatal: true });

  for (const file of files(dir)) {
    const rel = relative(dir, file).replaceAll('\\', '/');
    const name = basename(file);
    const ext = extname(file).toLowerCase();
    if (!SAFE_PATH.test(rel)) bad(file, 'path has a character not every computer keeps; use letters, digits, ".", "-" and "_"');
    if (REFUSED_NAMES.has(name)) bad(file, `${name} isn't accepted from unverified organizations; remove it`);
    if (rel.split('/').includes('hooks')) bad(file, "hooks aren't accepted from unverified organizations");
    if (rel.startsWith('.claude/')) bad(file, 'a .claude folder in the plugin is refused; put skills in skills/');
    if (IMAGE_OR_FONT.has(ext)) {
      bad(file, 'images and fonts are refused by the directory policy ("can\'t be checked"); set the listing icon in the developer portal');
      continue;
    }
    if (!TEXT.has(ext)) {
      bad(file, `${ext || 'a file with no extension'} isn't accepted: only Markdown, text, JSON and YAML`);
      continue;
    }
    const buf = readFileSync(file);
    if (buf.includes(0)) bad(file, 'has a NUL byte');
    let text = '';
    try { text = utf8.decode(buf); } catch { bad(file, 'is not valid UTF-8'); continue; }
    if (text.startsWith('#!')) bad(file, 'starts with #!');
    if (ext === '.md') for (const msg of textProblems(rel, text)) bad(file, msg);
    if (rel.startsWith('.claude-plugin/') && name !== 'plugin.json') bad(file, '.claude-plugin may hold only plugin.json');
  }

  const manifest = join(dir, '.claude-plugin', 'plugin.json');
  if (!existsSync(manifest)) bad(dir, 'no .claude-plugin/plugin.json');
  else {
    const json = JSON.parse(readFileSync(manifest, 'utf8'));
    for (const k of Object.keys(json)) if (!PLUGIN_FIELDS.has(k)) bad(manifest, `field "${k}" isn't on the allowed list`);
    const rest = Object.fromEntries(Object.entries(json).filter(([k]) => !LINK_FIELDS.has(k)));
    for (const msg of textProblems('plugin.json', JSON.stringify(rest))) bad(manifest, msg);
  }
  return problems;
}
