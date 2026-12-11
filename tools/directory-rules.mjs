// The Claude plugin directory's rules for plugins that aren't from a Verified organization, as checks.
// Text only: no hooks, no local MCP servers, no scripts, no images, no fields Claude Code doesn't read.
// Used by lint-skills.mjs on plugins/kiwistack-skills.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, extname, basename } from 'node:path';

const TEXT = new Set(['.md', '.txt', '.json', '.yaml', '.yml']);
// Images and fonts: the directory's policy check refused the edition's icon on 2026-12-11 ("Images or
// fonts that can't be checked"), although the same icon passed on 2026-11-20. Keep the edition text-only;
// the listing icon is set in the developer portal, not in the plugin.
const IMAGE_OR_FONT = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.svg', '.ttf', '.otf', '.woff', '.woff2']);
const REFUSED_NAMES = new Set(['hooks.json', '.mcp.json', '.lsp.json', 'monitors.json', 'package.json', 'package-lock.json',
  'pnpm-workspace.yaml', 'pnpm-lock.yaml', 'yarn.lock', '.npmrc', '.yarnrc', '.yarnrc.yml', 'bunfig.toml']);
const PLUGIN_FIELDS = new Set(['name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'privacyPolicyUrl']);
const SAFE_PATH = /^[A-Za-z0-9._\-/]+$/;
// Text the edition must never carry, generated or hand-written: leftovers from the full plugin, package
// launchers and sign-in steps (the directory refuses plugins that sign in or run little-known packages).
const FORBIDDEN = /~\/\.kiwistack|\bnpx\b|now-sdk auth|with credentials/i;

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
    const hit = text.match(FORBIDDEN);
    if (hit && ext === '.md') bad(file, `mentions "${hit[0]}": the directory refuses sign-in steps, package launchers and full-plugin leftovers`);
    if (rel.startsWith('.claude-plugin/') && name !== 'plugin.json') bad(file, '.claude-plugin may hold only plugin.json');
  }

  const manifest = join(dir, '.claude-plugin', 'plugin.json');
  if (!existsSync(manifest)) bad(dir, 'no .claude-plugin/plugin.json');
  else {
    const json = JSON.parse(readFileSync(manifest, 'utf8'));
    for (const k of Object.keys(json)) if (!PLUGIN_FIELDS.has(k)) bad(manifest, `field "${k}" isn't on the allowed list`);
  }
  return problems;
}
