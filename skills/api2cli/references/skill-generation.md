# Finalize Skill and README

After implementing resources, the skill MUST become a real operating guide for another agent, not just a command dump. A skill with TODO placeholders, shallow command lists, or missing resources is incomplete. Do not skip this step.

## 1. Introspect the CLI

Run these commands to discover all resources, actions, and flags. This is the source of truth — never guess commands or flags.

```bash
# Get the full list of resources
<app>-cli --help

# For each resource, get all actions
<app>-cli <resource> --help

# For each action, get all flags
<app>-cli <resource> <action> --help
```

Capture the output of every `--help` call. Use it to build the resource documentation below.

## 2. Update the SKILL.md description

The `description` field in frontmatter is critical - it's what agents use to decide when to activate the skill. Replace the `{{DESCRIPTION_HELP}}` placeholder with a rich, multi-paragraph description.

**Requirements:**
- Use YAML `>-` (folded scalar) for multi-line
- Start with a purpose statement describing what the CLI does and listing resource names
- Add a "Use this skill whenever..." paragraph with scope of what it covers
- Add a "Common scenarios:" section with 5-7 bullet points of concrete user requests
- End with a "Prefer this skill whenever..." line listing trigger phrases
- Keep under 2048 chars

**Format:**
```yaml
description: >-
  Manage <Service> via CLI - <resource1>, <resource2>, <resource3>, and <resource4>.
  Handles <domain-verb1>, <domain-verb2>, <domain-verb3>, and <domain-verb4>.

  Use this skill whenever working with <Service> or <domain-area>. This includes
  <specific-activity-1>, <specific-activity-2>, <specific-activity-3>,
  and <specific-activity-4>.

  Common scenarios:
  - <concrete user request 1>
  - <concrete user request 2>
  - <concrete user request 3>
  - <concrete user request 4>
  - <concrete user request 5>

  Prefer this skill whenever the user mentions "<service>", "<trigger1>",
  "<trigger2>", "<trigger3>", or any <domain> management task.
```

**Examples across different domains:**

Social media:
```yaml
description: >-
  Manage Typefully via CLI - drafts, social-sets, media, tags, queue, and me.
  Handles draft creation, scheduling, publishing, and social media management.

  Use this skill whenever working with Typefully or social media scheduling.
  This includes creating and editing drafts, scheduling posts across platforms,
  managing social media accounts, uploading media, and organizing content with tags.

  Common scenarios:
  - creating a new draft and scheduling it for tomorrow
  - listing all scheduled posts for the week
  - publishing a draft immediately across X and LinkedIn
  - uploading images and attaching them to a draft
  - checking which social accounts are connected
  - organizing drafts by adding or removing tags
  - fetching the posting queue to see what's next

  Prefer this skill whenever the user mentions "typefully", "create draft",
  "schedule post", "social media drafts", "publish post",
  or any social media scheduling task.
```

Email:
```yaml
description: >-
  Manage agentmail.to via CLI - inboxes, messages, threads, webhooks, pods,
  and api-keys. Handles email sending, inbox management, and webhook configuration.

  Use this skill whenever working with AgentMail or programmatic email.
  This includes creating and managing inboxes, sending and reading messages,
  inspecting email threads, and configuring webhooks for delivery events.

  Common scenarios:
  - creating a new inbox for a project or workflow
  - sending a transactional email and checking delivery status
  - listing recent messages in an inbox
  - setting up a webhook to notify on new incoming emails
  - managing API keys for different environments

  Prefer this skill whenever the user mentions "agentmail", "email inbox",
  "send email", "email webhook", or any programmatic email task.
```

Banking:
```yaml
description: >-
  Manage Mercury Banking via CLI - accounts, transactions, recipients,
  transfers, and invoices. Handles account management, payment processing,
  and financial reporting.

  Use this skill whenever working with Mercury or banking operations.
  This includes checking account balances, viewing transaction history,
  managing payment recipients, creating invoices, and initiating transfers.

  Common scenarios:
  - checking current account balances and details
  - viewing recent transactions or searching transaction history
  - adding a new payment recipient for wire transfers
  - creating or viewing invoices for clients
  - initiating a transfer between accounts
  - exporting transaction data as JSON for accounting

  Prefer this skill whenever the user mentions "mercury", "bank balance",
  "wire transfer", "send payment", "transactions",
  or any banking management task.
```

Link management:
```yaml
description: >-
  Manage Dub.co short links via CLI - links, domains, tags, folders,
  customers, and analytics. Handles URL shortening, link tracking,
  and click analytics.

  Use this skill whenever working with short links, URL shortening,
  or link management. This includes creating branded short links,
  managing custom domains, tracking link analytics, and organizing
  links with tags and folders.

  Common scenarios:
  - creating or updating short links (mlv.sh, dub.sh)
  - checking link click analytics and performance
  - managing custom domains for short links
  - organizing links with tags and folders
  - managing customers and their associated links
  - bulk link operations

  Prefer this skill whenever the user mentions "short link", "shorten URL",
  "Dub", "dub.co", "link analytics", or any URL shortening task.
```

**Bad example:**
```yaml
description: "Manage typefully via CLI. Use when user mentions 'typefully' or wants to interact with the typefully API."
```
Missing resource list, no scenarios, no domain-specific triggers - an agent can't tell what this CLI is good at or when to reach for it.

## 3. Set the category

Replace `{{CATEGORY}}` with the most fitting value:

| Category | Use for |
|----------|---------|
| `social` | Twitter/X, LinkedIn, scheduling, drafts |
| `finance` | Banking, billing, invoices, payments, transfers |
| `devtools` | CI/CD, hosting, DNS, monitoring |
| `marketing` | Email, newsletters, SEO, ads, campaigns |
| `productivity` | Tasks, notes, calendars, bookmarks |
| `communication` | Chat, SMS, Slack, Discord, notifications |
| `analytics` | Metrics, tracking, dashboards |
| `ai` | AI/ML, LLMs, model APIs |
| `ecommerce` | Shops, products, orders, carts |
| `other` | If nothing above fits |

## 4. Write the task-oriented sections first

Before adding command tables, replace these three sections near the top of the scaffold:

- `{{WHEN_TO_USE_HELP}}`
- `{{CAPABILITIES_HELP}}`
- `{{USE_CASES_HELP}}`

These sections are what make the skill useful to an agent before it reaches the reference tables.

### `When To Use This Skill`

Write 4-6 bullets starting with `Use the <app>-cli skill when you need to...`

Good bullets describe user intent, not implementation details:

- list or inspect important data in the service
- create, update, or delete records
- trigger operational workflows or one-off actions
- automate multi-step jobs using structured JSON output

Bad bullets just restate resource names:

- manage drafts
- manage messages
- manage inboxes

### `Capabilities`

Summarize what the CLI can actually do after introspection.
Prefer task clusters over endpoint lists:

- **Read operations**: list, get, search, filter, inspect status
- **Write operations**: create, update, delete, archive, send, publish, trigger, or other domain actions
- **Automation**: stable `--json` output for chaining with other tools
- **Discovery**: `--help` works at CLI, resource, and action level

If the API exposes special actions, call them out explicitly. Example:

- "Resolve LinkedIn URLs before creating a social post"
- "Send transactional email, inspect delivery state, and manage inboxes"
- "Create invoices, inspect account balances, and trigger transfers"

### `Common Use Cases`

Add 3-6 short examples phrased like real requests an agent might receive.

Example format:

- "List the latest unread inbox messages and summarize what needs a reply."
- "Create a draft from this text and schedule it for tomorrow."
- "Fetch the latest invoices, then export the result as JSON for another tool."

The goal is to teach the agent what the CLI is good at, not only what commands exist.

## 5. Build the resource documentation

For EACH resource, create a table with every available command. Use the actual output from `--help` to get flags and descriptions.

### Resource table format

```markdown
### <resource>

| Command | Description |
|---------|-------------|
| `<app>-cli <resource> list --json` | List all <resource> |
| `<app>-cli <resource> get <id> --json` | Get a <resource> by ID |
| `<app>-cli <resource> create --<flag1> "value" --<flag2> "value" --json` | Create a <resource> |
| `<app>-cli <resource> update <id> --<flag1> "value" --json` | Update a <resource> |
| `<app>-cli <resource> delete <id> --json` | Delete a <resource> |
```

### Rules for resource tables

1. **Run `--help` for every action** to get real flags — never guess
2. **Include all available actions**, not just CRUD (e.g. `resolve-linkedin`, `upload`, `schedule-set`)
3. **Show the most useful flag combinations** in examples — if an action has 5 optional flags, show the 2-3 most common ones
4. **Every command example must include `--json`**
5. **Include actual flags from `--help`**, not guessed ones
6. **For commands with required args**, show them as `<arg-name>` positional params
7. **For enum flags** (e.g. `--status scheduled|published|draft`), show one example per useful value if the resource has few actions, or the most common value if it has many

### Example of a complete resource section

```markdown
### drafts

| Command | Description |
|---------|-------------|
| `app-cli drafts list <social-set-id> --json` | List all drafts |
| `app-cli drafts list <social-set-id> --status scheduled --json` | List scheduled drafts |
| `app-cli drafts list <social-set-id> --tags marketing --json` | List drafts by tag |
| `app-cli drafts get <social-set-id> <draft-id> --json` | Get a draft by ID |
| `app-cli drafts create <social-set-id> --text "Hello!" --platform x,linkedin --json` | Create a draft |
| `app-cli drafts create <social-set-id> --text "Now!" --publish-at now --json` | Create and publish immediately |
| `app-cli drafts update <social-set-id> <draft-id> --text "Updated" --json` | Update draft text |
| `app-cli drafts delete <social-set-id> <draft-id> --json` | Delete a draft |
```

## 6. Include the Quick Reference and Output Format sections

Always include these two sections so the agent knows how to discover detailed flags and parse responses:

**Quick Reference** — so the agent can run `--help` at runtime for flags not listed in the skill:

    ## Quick Reference

    ```bash
    <app>-cli --help                    # List all resources and global flags
    <app>-cli <resource> --help         # List all actions for a resource
    <app>-cli <resource> <action> --help # Show flags for a specific action
    ```

**Output Format** — so the agent knows how to parse the JSON response:

    ## Output Format

    `--json` returns a standardized envelope:
    ```json
    { "ok": true, "data": { ... }, "meta": { "total": 42 } }
    ```

    On error: `{ "ok": false, "error": { "message": "...", "status": 401 } }`

## 7. Update the README

Edit `~/.cli/<app>-cli/README.md`:

1. Replace `{{RESOURCES_HELP}}` with the same resource tables from step 5
2. Replace `{{GITHUB_REPO}}` with the GitHub repo path (e.g. `Melvynx/typefully-cli`)

## 8. Symlink skill to agent directories

`api2cli link <app>` does this for you. The layout is:

```
~/.agents/skills/<app>-cli       -> ~/.cli/<app>-cli/skills/<app>-cli   (canonical, whole dir)
~/.claude/skills/<app>-cli       -> ~/.agents/skills/<app>-cli          (per-agent symlink)
~/.cursor/skills/<app>-cli       -> ~/.agents/skills/<app>-cli
~/.openclaw/workspace/skills/<app>-cli -> ~/.agents/skills/<app>-cli
```

Only agents whose parent directory exists on the system are linked.

If you need to do it manually (no CLI available), use directory symlinks (not file symlinks) so `references/` and other assets follow:

```bash
# 1. Canonical entry in the universal agents folder
mkdir -p ~/.agents/skills
ln -sfn ~/.cli/<app>-cli/skills/<app>-cli ~/.agents/skills/<app>-cli

# 2. Per-agent symlinks point at the canonical entry
mkdir -p ~/.claude/skills && ln -sfn ~/.agents/skills/<app>-cli ~/.claude/skills/<app>-cli
mkdir -p ~/.cursor/skills && ln -sfn ~/.agents/skills/<app>-cli ~/.cursor/skills/<app>-cli
mkdir -p ~/.openclaw/workspace/skills && ln -sfn ~/.agents/skills/<app>-cli ~/.openclaw/workspace/skills/<app>-cli
```

Check that each agent's parent directory exists (e.g. `~/.claude/`, `~/.cursor/`) before adding its symlink.

To customize either side via the CLI:

```bash
npx api2cli link <app> -f ~/.agents/skills -d ~/.claude/skills ~/.cursor/skills
```

- `-f, --folder <path>`  canonical folder (default `~/.agents/skills`)
- `-d, --dest <paths...>` destinations (replaces auto-detected list when provided)

## 9. Validate the generated skill

After writing the skill, verify it works end-to-end:

```bash
# Pick one resource and run a read command to confirm the skill's examples are correct
<app>-cli <resource> list --json

# Verify the output matches the documented format
# Expected: { "ok": true, "data": [...], "meta": { ... } }
```

If the command fails or the output format differs, fix the skill before proceeding.

## Quality checklist

Before considering the skill done, verify:

- [ ] Description uses `>-` multi-line YAML format (not a one-liner)
- [ ] Description starts with a purpose statement listing all resources
- [ ] Description includes "Use this skill whenever..." paragraph with scope
- [ ] Description includes "Common scenarios:" with 5-7 concrete bullet points
- [ ] Description ends with "Prefer this skill whenever..." with trigger phrases
- [ ] Description includes domain-specific trigger phrases (not just the app name)
- [ ] No `{{DESCRIPTION_HELP}}` placeholder remains in the description
- [ ] Category is set to a specific value (not `other` unless nothing fits)
- [ ] `When To Use This Skill` explains the jobs the CLI is good at
- [ ] `Capabilities` summarizes real operations, not only resource names
- [ ] `Common Use Cases` includes realistic, domain-specific agent tasks
- [ ] Every resource from `<app>-cli --help` has its own table
- [ ] Every action from `<resource> --help` has at least one row in the table
- [ ] All flags come from actual `--help` output, not guesses
- [ ] Every command example includes `--json`
- [ ] Quick Reference section with `--help` commands is present
- [ ] Output Format section documents the JSON envelope
- [ ] Auth section shows `set`, `test` commands
- [ ] No `{{...}}` placeholders remain in the file
- [ ] No `<!-- TODO -->` comments remain in the file
- [ ] At least one command was tested to verify the skill is accurate
- [ ] SKILL.md is under 500 lines
