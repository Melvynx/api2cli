import { describe, expect, test } from "bun:test";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readlinkSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { linkSkillFromSource } from "./skill-link.js";

function createSkill(root: string, name = "demo"): string {
  const skillSource = join(root, ".cli", "demo-cli", "skills", "demo-cli");
  mkdirSync(skillSource, { recursive: true });
  writeFileSync(
    join(skillSource, "SKILL.md"),
    `---\nname: ${name}\ndescription: Old generated demo skill.\n---\n\n# demo-cli\n`,
  );
  return skillSource;
}

describe("linkSkillFromSource", () => {
  test("normalizes generated skill name and links canonical plus distinct destinations", () => {
    const root = mkdtempSync(join(tmpdir(), "api2cli-skill-link-"));
    const skillSource = createSkill(root, "demo");
    const agentsDir = join(root, ".agents", "skills");
    const claudeDir = join(root, ".claude", "skills");

    const canonical = linkSkillFromSource({
      skillName: "demo-cli",
      skillSource,
      agentsDir,
      destDirs: [{ path: claudeDir, force: true }],
    });

    const canonicalPath = join(agentsDir, "demo-cli");
    expect(canonical).toBe(canonicalPath);
    expect(lstatSync(canonicalPath).isSymbolicLink()).toBe(true);
    expect(readlinkSync(canonicalPath)).toBe(skillSource);
    expect(readFileSync(join(skillSource, "SKILL.md"), "utf-8")).toContain("name: demo-cli");

    const claudeLink = join(claudeDir, "demo-cli");
    expect(lstatSync(claudeLink).isSymbolicLink()).toBe(true);
    expect(readlinkSync(claudeLink)).toBe(canonical);
  });

  test("skips destinations that resolve to the canonical agents directory", () => {
    const root = mkdtempSync(join(tmpdir(), "api2cli-skill-link-"));
    const skillSource = createSkill(root, "demo");
    const agentsDir = join(root, ".agents", "skills");
    const claudeRoot = join(root, ".claude");
    const claudeDir = join(claudeRoot, "skills");
    mkdirSync(agentsDir, { recursive: true });
    mkdirSync(claudeRoot, { recursive: true });
    symlinkSync(agentsDir, claudeDir, "dir");

    const canonical = linkSkillFromSource({
      skillName: "demo-cli",
      skillSource,
      agentsDir,
      destDirs: [claudeDir],
    });

    const canonicalPath = join(agentsDir, "demo-cli");
    expect(canonical).toBe(canonicalPath);
    expect(existsSync(canonicalPath)).toBe(true);
    expect(lstatSync(canonicalPath).isSymbolicLink()).toBe(true);
    expect(readlinkSync(canonicalPath)).toBe(skillSource);
  });
});
