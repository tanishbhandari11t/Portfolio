#!/usr/bin/env node
/**
 * Pull GitHub pinned repos into portfolio.config.json + pins.json, then apply-config.
 *
 * Usage:
 *   node scripts/sync-github-pins.mjs
 *   GITHUB_TOKEN=ghp_... node scripts/sync-github-pins.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { fetchPinnedRepos, reposToProjects, projectsToBootstrap } from "./github-pins.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cfgPath = path.join(ROOT, "portfolio.config.json");
const pinsPath = path.join(ROOT, "pins.json");

const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
const username = cfg.github?.username;
if (!username) {
  console.error("Set github.username in portfolio.config.json");
  process.exit(1);
}

let token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
if (!token) {
  // Prefer the local GitHub CLI session when no env token is set.
  const gh = spawnSync("gh", ["auth", "token"], { encoding: "utf8" });
  if (gh.status === 0) token = (gh.stdout || "").trim();
}
const repos = await fetchPinnedRepos(username, token);
if (!repos.length) {
  console.error(`No pinned repos for ${username}. Pin up to 4 on GitHub first.`);
  process.exit(1);
}

const projects = reposToProjects(repos, cfg.projects || []);
cfg.projects = projects;
cfg.github = { ...cfg.github, username, lastSyncedAt: new Date().toISOString() };

fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2) + "\n");
fs.writeFileSync(pinsPath, JSON.stringify(projectsToBootstrap(projects), null, 2) + "\n");
console.log(`synced ${projects.length} pinned repos → portfolio.config.json + pins.json`);
for (const p of projects) console.log(`  [${p.slot}] ${p.title} — ${p.url}`);

const apply = spawnSync(process.execPath, [path.join(ROOT, "scripts/apply-config.mjs")], {
  cwd: ROOT,
  stdio: "inherit",
});
process.exit(apply.status ?? 1);
