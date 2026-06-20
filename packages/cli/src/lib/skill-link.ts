import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  renameSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import pc from "picocolors";

/** Canonical agents skill folder. Every agent dir symlinks to entries here. */
export const DEFAULT_AGENTS_SKILLS_DIR = join(homedir(), ".agents", "skills");

export function expandHome(p: string): string {
  return p.replace(/^~(?=$|\/|\\)/, homedir());
}

/** Replace whatever sits at `target` (symlink, file, dir) with a dir symlink to `source`. */
export function replaceWithSymlink(target: string, source: string): void {
  const existing = lstatSync(target, { throwIfNoEntry: false });
  if (existing) {
    if (existing.isSymbolicLink()) {
      unlinkSync(target);
    } else {
      const backup = `${target}.backup-${Date.now()}`;
      renameSync(target, backup);
      console.log(`  ${pc.yellow("!")} Existing ${pc.dim(target)} moved to ${pc.dim(backup)}`);
    }
  }
  mkdirSync(dirname(target), { recursive: true });
  symlinkSync(source, target, "dir");
}

export type SkillDest = string | { path: string; force?: boolean };

function destPath(d: SkillDest): string {
  return typeof d === "string" ? d : d.path;
}

function destForce(d: SkillDest): boolean {
  return typeof d === "string" ? false : !!d.force;
}

function sameRealPath(a: string, b: string): boolean {
  try {
    return realpathSync(a) === realpathSync(b);
  } catch {
    return false;
  }
}

function linkDest(canonicalRoot: string, canonical: string, skillName: string, d: SkillDest): void {
  const dest = destPath(d);
  if (!destForce(d) && !existsSync(dirname(dest))) return;
  if (sameRealPath(dest, canonicalRoot)) return;

  const destLink = join(dest, skillName);
  replaceWithSymlink(destLink, canonical);
  console.log(`  ${pc.green("+")} Linked ${pc.dim(destLink)}`);
}

function normalizeSkillFrontmatter(skillDir: string, skillName: string): void {
  const skillMd = join(skillDir, "SKILL.md");
  if (!existsSync(skillMd)) return;

  const content = readFileSync(skillMd, "utf-8");
  const frontmatter = content.match(/^---\n([\s\S]*?)\n---/);

  if (!frontmatter) {
    writeFileSync(
      skillMd,
      `---\nname: ${skillName}\ndescription: Use ${skillName} for generated API CLI commands, authentication, JSON output, and agent-driven API workflows.\n---\n\n${content}`,
      "utf-8",
    );
    console.log(`  ${pc.yellow("!")} Added missing frontmatter name for ${pc.bold(skillName)}`);
    return;
  }

  const block = frontmatter[1];
  const nextBlock = block.match(/^name:\s*.*$/m)
    ? block.replace(/^name:\s*.*$/m, `name: ${skillName}`)
    : `name: ${skillName}\n${block}`;

  let nextContent = content;
  if (nextBlock !== block) {
    nextContent = content.replace(frontmatter[0], `---\n${nextBlock}\n---`);
    writeFileSync(skillMd, nextContent, "utf-8");
    console.log(`  ${pc.yellow("!")} Normalized skill name to ${pc.bold(skillName)}`);
  }

  if (/\{\{[A-Z0-9_]+\}\}/.test(nextContent)) {
    console.log(
      `  ${pc.yellow("!")} ${skillName} contains template placeholders; finalize SKILL.md before publishing.`,
    );
  }
}

/**
 * Two-step link:
 *   1. Canonical: <agentsDir>/<skillName> -> <skillSource>
 *   2. For each dest: <dest>/<skillName> -> canonical
 *
 * Returns the canonical path so callers can chain further work.
 */
export function linkSkillFromSource(opts: {
  skillName: string;
  skillSource: string;
  agentsDir: string;
  destDirs: SkillDest[];
}): string | null {
  const { skillName, skillSource, agentsDir, destDirs } = opts;
  if (!existsSync(skillSource)) {
    console.log(
      `  ${pc.dim("No skill folder at")} ${pc.dim(skillSource)}${pc.dim(", skipping skill link")}`,
    );
    return null;
  }

  normalizeSkillFrontmatter(skillSource, skillName);

  mkdirSync(agentsDir, { recursive: true });
  const canonical = join(agentsDir, skillName);
  replaceWithSymlink(canonical, skillSource);
  console.log(`${pc.green("+")} Skill ${pc.bold(skillName)} -> ${pc.dim(canonical)}`);

  for (const dest of destDirs) {
    linkDest(agentsDir, canonical, skillName, dest);
  }

  return canonical;
}

/**
 * Same two-step layout but seeded from raw SKILL.md content (no local CLI source).
 * Used when installing public skills that ship only a SKILL.md.
 */
export function installSkillContent(opts: {
  skillName: string;
  content: string;
  agentsDir: string;
  destDirs: SkillDest[];
}): string {
  const { skillName, content, agentsDir, destDirs } = opts;
  mkdirSync(agentsDir, { recursive: true });
  const canonical = join(agentsDir, skillName);

  const existing = lstatSync(canonical, { throwIfNoEntry: false });
  if (existing) {
    if (existing.isSymbolicLink()) {
      unlinkSync(canonical);
    } else {
      const backup = `${canonical}.backup-${Date.now()}`;
      renameSync(canonical, backup);
      console.log(`  ${pc.yellow("!")} Existing ${pc.dim(canonical)} moved to ${pc.dim(backup)}`);
    }
  }
  mkdirSync(canonical, { recursive: true });
  writeFileSync(join(canonical, "SKILL.md"), content, "utf-8");
  console.log(`${pc.green("+")} Skill ${pc.bold(skillName)} written -> ${pc.dim(canonical)}`);

  for (const dest of destDirs) {
    linkDest(agentsDir, canonical, skillName, dest);
  }

  return canonical;
}
