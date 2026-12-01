#!/usr/bin/env node
// Copies the engine into another project: node sync.mjs <target dir> [--check]
// Only engine/* is copied; VERSION.json in the target records the version and a hash of every file.
// --check exits 1 when the copy is out of date or was edited by hand (fixes always go into this repository).
// A copy made by an earlier version (SURUM.json) is recognised and replaced.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), check = args.includes("--check") || args.includes("--denetle"), dir = args.find((x) => !x.startsWith("--")), target = resolve(dir ?? "");
if (!dir || target === root || target === join(root, "engine")) { console.error("usage: sync.mjs <target dir> [--check]"); process.exit(2); }
const files = readdirSync(join(root, "engine")), version = JSON.parse(readFileSync(join(root, "package.json"))).version;
const sha = (p) => createHash("sha256").update(readFileSync(p)).digest("hex").slice(0, 16);
// Manifest of the existing copy: current format first, then the earlier one.
const manifest = () => { for (const [f, vk, fk] of [["VERSION.json", "version", "files"], ["SURUM.json", "motionkit", "dosyalar"]]) { try { const m = JSON.parse(readFileSync(join(target, f), "utf8")); return { version: m[vk], files: Object.keys(m[fk] ?? {}) }; } catch {} } return null; };
const man = manifest();
if (check) {
  const bad = files.filter((f) => !existsSync(join(target, f)) || sha(join(target, f)) !== sha(join(root, "engine", f)));
  if (man?.version !== version) bad.push(`VERSION.json (${man?.version ?? "missing or unreadable"} ≠ ${version})`);
  for (const f of man?.files ?? []) if (!files.includes(f) && existsSync(join(target, f))) bad.push(`${f} (no longer part of the engine)`);
  console.log(bad.length ? `DIFFERENT: ${bad.join(", ")}` : `up to date (motion-craft ${version})`); process.exit(bad.length ? 1 : 0);
}
mkdirSync(target, { recursive: true });
// Files listed in the previous manifest that the engine no longer has are removed; anything else in the target is left alone.
for (const f of man?.files ?? []) if (!files.includes(f) && !/[\\/]/.test(f)) rmSync(join(target, f), { force: true });
rmSync(join(target, "SURUM.json"), { force: true });
for (const f of files) writeFileSync(join(target, f), readFileSync(join(root, "engine", f)));
writeFileSync(join(target, "VERSION.json"), JSON.stringify({ name: "motion-craft", version, files: Object.fromEntries(files.map((f) => [f, sha(join(root, "engine", f))])) }, null, 1) + "\n");
console.log(`motion-craft ${version} → ${target}`);
