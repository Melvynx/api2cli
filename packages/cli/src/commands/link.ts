import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { Command } from "commander";
import pc from "picocolors";
import { AGENT_DIRS } from "../lib/agents.js";
import { CLI_ROOT, getCliDir, getDistDir } from "../lib/config.js";
import { addToPath } from "../lib/shell.js";
import {
  DEFAULT_AGENTS_SKILLS_DIR,
  type SkillDest,
  expandHome,
  linkSkillFromSource,
} from "../lib/skill-link.js";

function defaultDestDirs(): SkillDest[] {
  return AGENT_DIRS.filter((a) => existsSync(join(a.path, ".."))).map((a) => a.path);
}

function linkSkill(app: string, agentsDir: string, destDirs: SkillDest[]): void {
  const cliDir = getCliDir(app);
  const skillSource = join(cliDir, "skills", `${app}-cli`);
  linkSkillFromSource({
    skillName: `${app}-cli`,
    skillSource,
    agentsDir,
    destDirs,
  });
}

export const linkCommand = new Command("link")
  .description("Add a CLI to PATH and link its skill into agent directories")
  .argument("[app]", "CLI to link (omit with --all)")
  .option("--all", "Link all installed CLIs")
  .option("-f, --folder <path>", "Canonical agents skills folder", DEFAULT_AGENTS_SKILLS_DIR)
  .option("-d, --dest <paths...>", "Destination folders to symlink into (accepts multiple paths)")
  .option("--openclaw", "Also include OpenClaw destination (legacy flag)")
  .option("--skills-path <path>", "Extra destination folder (legacy alias of -d)")
  .addHelpText(
    "after",
    `
Layout:
  <folder>/<app>-cli           -> ~/.cli/<app>-cli/skills/<app>-cli   (canonical)
  <dest>/<app>-cli             -> <folder>/<app>-cli                  (per-agent)

Examples:
  api2cli link typefully
  api2cli link typefully -d ~/.claude/skills ~/.cursor/skills
  api2cli link typefully -f ~/.agents/skills -d ~/.claude/skills
  api2cli link --all`,
  )
  .action((app: string | undefined, opts) => {
    const agentsDir = expandHome(opts.folder);

    let destDirs: SkillDest[];
    if (Array.isArray(opts.dest) && opts.dest.length > 0) {
      destDirs = opts.dest.map((d: string) => ({ path: expandHome(d), force: true }));
    } else {
      destDirs = defaultDestDirs();
    }
    if (opts.openclaw) {
      const openclaw = AGENT_DIRS.find((a) => a.name === "OpenClaw");
      if (openclaw) destDirs.push({ path: openclaw.path, force: true });
    }
    if (opts.skillsPath) {
      destDirs.push({ path: expandHome(opts.skillsPath), force: true });
    }

    if (opts.all || !app) {
      if (!existsSync(CLI_ROOT)) {
        console.log("No CLIs installed.");
        return;
      }
      const dirs = readdirSync(CLI_ROOT).filter((d) => d.endsWith("-cli"));
      for (const d of dirs) {
        const name = d.replace(/-cli$/, "");
        addToPath(name, getDistDir(name));
        linkSkill(name, agentsDir, destDirs);
      }
      return;
    }

    if (!existsSync(getCliDir(app))) {
      console.error(
        `${pc.red("✗")} ${app}-cli not found. Run: ${pc.cyan(`api2cli create ${app}`)}`,
      );
      process.exit(1);
    }

    addToPath(app, getDistDir(app));
    linkSkill(app, agentsDir, destDirs);
  });
