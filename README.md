# AskHalley Claude plugins

A Claude Code plugin marketplace with the agent skills AskHalley works with. It copies no skill:
each plugin points at a folder of the skill's upstream repo (`git-subdir`) and lists the skills it
loads, so an update brings the upstream's latest commit.

| Plugin | Upstream | Skills | Follows |
| --- | --- | --- | --- |
| `askhalley-matt` | `mattpocock/skills` | All but `to-questionnaire` | `main` |
| `askhalley-cloudflare` | `cloudflare/skills` | `cf-cli`, `workers-best-practices`, `durable-objects`, `wrangler`, `cloudflare-email-service`, `web-perf` | `main` |
| `askhalley-shadcn` | `shadcn/ui` | `shadcn` | `main` |
| `askhalley-no-ai-slop` | `petergyang/no-ai-slop` | `no-ai-slop` | `main` |
| `askhalley-ui-sdk` | `vercel-labs/ui` | `ui-sdk` | the `@ui-sdk/core` tag AskHalley installs |

## Use it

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

- Add or drop a skill: edit its plugin's `skills` list in `.claude-plugin/marketplace.json`. Paths
  are relative to the plugin's `path` in the upstream repo.
- `askhalley-ui-sdk` follows a tag because the skill documents the ui-sdk release it ships with.
  When AskHalley upgrades `@ui-sdk/core`, move `ref` to the new `@ui-sdk/core@<version>` tag.
- Check with `claude plugin validate .`. It can't read upstream paths, so it warns
  `pathsNotRead` for every skill; install the plugin to see what loads.
