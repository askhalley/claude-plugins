// Copies each plugin's skills from its upstream repo into plugins/<name>/ and rewrites
// .claude-plugin/marketplace.json from upstreams.json. Run from the repo root: node scripts/sync.mjs
import { execFileSync } from "node:child_process"
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { basename, join } from "node:path"

const git = (cwd, ...args) => execFileSync("git", ["-c", "advice.detachedHead=false", ...args], { cwd, encoding: "utf8" }).trim()
// No `version` in plugin.json: Claude Code then versions each plugin by commit, so every
// merged sync reaches installs without a bump.
const json = (value) => `${JSON.stringify(value, null, 2)}\n`

const { plugins } = JSON.parse(readFileSync("upstreams.json", "utf8"))
const work = mkdtempSync(join(tmpdir(), "claude-plugins-"))
const entries = []

try {
  for (const plugin of plugins) {
    const checkout = join(work, plugin.name)
    const clone = ["clone", "--quiet", "--depth", "1", "--filter=blob:none", "--sparse"]
    if (plugin.ref) clone.push("--branch", plugin.ref)
    git(work, ...clone, plugin.repo, checkout)
    git(checkout, "sparse-checkout", "set", plugin.path)

    const target = join("plugins", plugin.name)
    rmSync(target, { recursive: true, force: true })
    mkdirSync(join(target, ".claude-plugin"), { recursive: true })

    const names = new Set()
    for (const skill of plugin.skills) {
      const from = join(checkout, plugin.path, skill)
      const name = basename(skill)
      if (!existsSync(join(from, "SKILL.md"))) throw new Error(`${plugin.name}: no SKILL.md in ${skill}`)
      if (names.has(name)) throw new Error(`${plugin.name}: two skills named ${name}`)
      names.add(name)
      cpSync(from, join(target, "skills", name), { recursive: true, dereference: true })
    }

    const license = ["LICENSE", "LICENSE.md"].find((file) => existsSync(join(checkout, file)))
    if (!license) throw new Error(`${plugin.name}: the upstream has no LICENSE`)
    cpSync(join(checkout, license), join(target, license))

    const commit = git(checkout, "rev-parse", "HEAD")
    writeFileSync(
      join(target, "UPSTREAM.md"),
      `Copied by \`scripts/sync.mjs\`; don't edit by hand.\n\n` +
        `- Repo: ${plugin.repo.replace(/\.git$/, "")}\n` +
        `- Path: \`${plugin.path}\`\n` +
        `- Ref: \`${plugin.ref ?? "default branch"}\`\n` +
        `- Commit: \`${commit}\`\n`
    )
    writeFileSync(
      join(target, ".claude-plugin", "plugin.json"),
      json({
        name: plugin.name,
        description: plugin.description,
        author: { name: new URL(plugin.repo).pathname.split("/")[1] },
      })
    )
    entries.push({ name: plugin.name, description: plugin.description, source: `./${target}` })
  }

  const marketplace = JSON.parse(readFileSync(".claude-plugin/marketplace.json", "utf8"))
  marketplace.plugins = entries
  writeFileSync(".claude-plugin/marketplace.json", json(marketplace))
} finally {
  rmSync(work, { recursive: true, force: true })
}
