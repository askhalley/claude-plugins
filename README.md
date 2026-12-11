# AskHalley Claude plugins

A Claude plugin marketplace with the agent skills AskHalley works with. Each plugin is a copy of
skills from their upstream repo, kept in `plugins/<name>/` with the upstream's license and an
`UPSTREAM.md` naming the commit it came from. The copy, rather than a `git-subdir` source, is what
lets the marketplace load on claude.ai and in Claude Code cloud sessions, which reject or skip
external sources; the plugins enabled on a claude.ai account sync into Claude Code too.

| Plugin | Upstream | Skills | Follows |
| --- | --- | --- | --- |
| `askhalley-matt` | `mattpocock/skills` | All but `to-questionnaire` | `main` |
| `askhalley-cloudflare` | `cloudflare/skills` | `cf-cli`, `workers-best-practices`, `durable-objects`, `wrangler`, `cloudflare-email-service`, `web-perf` | `main` |
| `askhalley-shadcn` | `shadcn/ui` | `shadcn` | `main` |
| `askhalley-no-ai-slop` | `petergyang/no-ai-slop` | `no-ai-slop` | `main` |
| `askhalley-ui-sdk` | `vercel-labs/ui` | `ui-sdk` | the `@ui-sdk/core` tag AskHalley installs |

## Use it

On claude.ai: Customize > Plugins > Add marketplace, `askhalley/claude-plugins`, then turn on the
plugins. They load in claude.ai, in Claude Code cloud sessions and, synced, in local Claude Code.

In Claude Code:

```bash
claude plugin marketplace add askhalley/claude-plugins
claude plugin install askhalley-matt@askhalley --scope project
```

A project can declare it instead, in `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "askhalley": { "source": { "source": "github", "repo": "askhalley/claude-plugins" } }
  },
  "enabledPlugins": { "askhalley-matt@askhalley": true }
}
```

Update with `claude plugin marketplace update askhalley` and `claude plugin update <plugin>@askhalley`,
or turn on auto-update for this marketplace in `/plugin` > Marketplaces.

## Change it

`upstreams.json` is the source of truth. `scripts/sync.mjs` (Node 24, no dependencies) copies each
plugin's skills from its upstream into `plugins/` and rewrites `.claude-plugin/marketplace.json`.
Never edit `plugins/` by hand: the next sync overwrites it.

- Add or drop a skill: edit its plugin's `skills` list in `upstreams.json` (paths relative to the
  plugin's `path` in the upstream repo), then run `node scripts/sync.mjs`.
- The `Sync upstream skills` workflow runs every Monday and by hand. When an upstream changed, it
  opens or updates the `sync/upstreams` pull request. Read the diff before merging: it is
  third-party text that loads into agents.
- `askhalley-ui-sdk` follows a tag because the skill documents the ui-sdk release it ships with.
  When AskHalley upgrades `@ui-sdk/core`, move `ref` to the new `@ui-sdk/core@<version>` tag.
- No plugin sets a `version`, so Claude Code versions each one by commit and a merged sync reaches
  installs without a bump.
- Check with `claude plugin validate .`.
