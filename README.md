# claude-mcp-starter

Five MCP servers every Claude Code project needs, shared with your team in one `.mcp.json`.
Companion repo for the article **5 MCP Servers Every Claude Code Project Needs**.

| # | Server | What Claude gets | Type | Auth |
|---|--------|------------------|------|------|
| 1 | `github` | Issues, pull requests and code (read-only URL) | HTTP | `GITHUB_PAT` env var |
| 2 | `context7` | Current, version-specific library docs | HTTP | none (API key optional) |
| 3 | `playwright` | A real browser it can drive | stdio | none |
| 4 | `sentry` | Production errors and their context | HTTP | OAuth via `/mcp` |
| 5 | `db` (DBHub) | Schema and read-only SQL on `data/app.db` | stdio | none |

There's also a tiny signup app with a SQLite database and one bug, so every server has something to look at.

## Try it

Needs Node 22.5+ and Claude Code.

```bash
git clone https://github.com/hasalaonline/claude-mcp-starter
cd claude-mcp-starter
npm run db:seed                  # creates data/app.db
npm start                        # http://localhost:3000/signup (leave it running)
```

In a second terminal:

```bash
export GITHUB_PAT=$(gh auth token)   # or a personal access token with repo scope
claude                               # trust the folder, then enable the 5 servers
```

Inside Claude Code, run `/mcp`. Pick `sentry` and sign in if you use Sentry. Then try:

```text
Read issue #1 in hasalaonline/claude-mcp-starter and find the code it's about.
Open localhost:3000/signup, submit the form with the email "not-an-email" and tell me what the user sees.
Which users have an active pro or team subscription?
How do I assert an element is visible in the current Playwright Test API? use context7
```

## How the config stays safe to commit

- No secrets in the file. `${GITHUB_PAT}` is read from your environment when Claude Code starts.
- `${SENTRY_MCP_URL:-https://mcp.sentry.dev/mcp}` lets each person point Sentry at their own org and project.
- GitHub uses the `/readonly` endpoint. Drop `/readonly` from the URL when you want Claude to open issues and PRs.
- `dbhub.toml` sets `readonly = true` and `max_rows = 200`. In a real project, also connect as a read-only database user.
- Claude Code asks each teammate to approve the servers the first time. `claude mcp reset-project-choices` asks again.

Docs: [Claude Code MCP](https://code.claude.com/docs/en/mcp) ·
[GitHub MCP](https://github.com/github/github-mcp-server) ·
[Context7](https://github.com/upstash/context7) ·
[Playwright MCP](https://github.com/microsoft/playwright-mcp) ·
[Sentry MCP](https://mcp.sentry.dev/) ·
[DBHub](https://github.com/bytebase/dbhub)
