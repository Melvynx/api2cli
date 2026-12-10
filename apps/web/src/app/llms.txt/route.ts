import { db } from "@/db";
import { skills } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getAllDocs } from "../docs/doc-manager";

export const revalidate = 3600;

const SITE_URL = "https://api2cli.dev";

const KEY_PAGES = [
  {
    title: "Home",
    path: "",
    note: "What api2cli is, how it works, CLI vs MCP, and the most installed CLIs.",
  },
  {
    title: "CLI registry",
    path: "/cli",
    note: "Browse wrapper CLIs and official CLIs for APIs and developer tools, installable with `npx api2cli install`.",
  },
];

const OPTIONAL_LINKS = [
  {
    title: "GitHub repository",
    url: "https://github.com/Melvynx/api2cli",
    note: "Source code of the api2cli CLI, template and website (open source).",
  },
  {
    title: "npm package",
    url: "https://www.npmjs.com/package/api2cli",
    note: "The api2cli command line tool.",
  },
  {
    title: "Sitemap",
    url: `${SITE_URL}/sitemap.xml`,
    note: "Every public URL, including each CLI page.",
  },
];

function listItem(title: string, url: string, note?: string | null) {
  const cleanNote = note?.replace(/\s+/g, " ").trim();
  return cleanNote ? `- [${title}](${url}): ${cleanNote}` : `- [${title}](${url})`;
}

async function getRegistryClis() {
  try {
    return await db
      .select({
        name: skills.name,
        displayName: skills.displayName,
        description: skills.description,
      })
      .from(skills)
      .where(eq(skills.visible, true))
      .orderBy(desc(skills.downloads));
  } catch {
    return [];
  }
}

export async function GET() {
  const [docs, clis] = await Promise.all([getAllDocs(), getRegistryClis()]);

  const lines = [
    "# api2cli",
    "",
    "> api2cli is an open-source tool and registry that turns any REST API into a standardized, agent-ready CLI. It is for developers and AI coding agents (Claude Code, Cursor, Codex, Gemini CLI and others): install the api2cli skill, name an API, and get a CLI wrapper that follows one shared pattern, or install a ready-made CLI from the registry. Free to use.",
    "",
    "## Key pages",
    ...KEY_PAGES.map((page) =>
      listItem(page.title, `${SITE_URL}${page.path}`, page.note),
    ),
    "",
    "## Docs",
    ...docs.map((doc) =>
      listItem(doc.attributes.title, `${SITE_URL}${doc.url}`, doc.attributes.description),
    ),
    "",
  ];

  if (clis.length > 0) {
    lines.push(
      "## CLIs in the registry",
      ...clis.map((cli) =>
        listItem(cli.displayName, `${SITE_URL}/cli/${cli.name}`, cli.description),
      ),
      "",
    );
  }

  lines.push(
    "## Optional",
    ...OPTIONAL_LINKS.map((link) => listItem(link.title, link.url, link.note)),
    "",
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=3600",
    },
  });
}
