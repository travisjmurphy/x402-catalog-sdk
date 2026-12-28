#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const files = walk(ROOT);
let failed = false;
const fail = (msg) => { failed = true; console.error("[check] FAIL " + msg); };

const js = files.filter((f) => f.endsWith(".js"));
for (const f of js) {
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); }
  catch { fail("syntax error in " + path.relative(ROOT, f)); }
}
if (!failed) console.log(`[check] syntax OK across ${js.length} JS files`);

const pkg = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"));
const deps = ["dependencies", "optionalDependencies", "peerDependencies"].reduce((n, k) => n + Object.keys(pkg[k] || {}).length, 0);
if (deps) fail(`expected 0 runtime dependencies, found ${deps}`);
else console.log("[check] zero runtime dependencies");

const patterns = [
  ["retired-wallet-fragment", new RegExp("a8" + "ad", "i")],
  ["private-key-pem", new RegExp("-----BEGIN [A-Z ]*PRIV" + "ATE KEY-----")],
  ["private-key-assignment", new RegExp("(PRIVATE_KEY|SIGNER_KEY)\\s*=\\s*[\"']?(0x)?[0-9a-fA-F]{64}")],
  ["github-token", /\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b/],
  ["api-key", /\bsk-[A-Za-z0-9]{20,}\b/],
  ["aws-key", /\bAKIA[0-9A-Z]{16}\b/],
  ["slack-token", /xox[baprs]-[A-Za-z0-9-]{10,}/],
  ["email", /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/],
];
const findings = [];
for (const f of files) {
  const rel = path.relative(ROOT, f);
  if (rel === path.join("scripts", "check.js")) continue;
  const text = readFileSync(f, "utf8");
  for (const [name, re] of patterns) if (re.test(text)) findings.push(`${rel}: ${name}`);
}
if (findings.length) fail("secret/PII scan:\n  " + findings.join("\n  "));
else console.log(`[check] secret/PII scan OK across ${files.length} files (0 secrets, 0 retired-wallet fragments)`);

for (const req of ["README.md", "docs/API.md", "types/index.d.ts", "LICENSE", ".gitignore", "bin/x402-catalog-sdk.js", "presets/loudtzu-origins.json"]) {
  try { statSync(path.join(ROOT, req)); } catch { fail("missing " + req); }
}
if (!readFileSync(path.join(ROOT, "LICENSE"), "utf8").includes("Copyright (c) 2026 LOUDTZU")) fail("LICENSE holder/year mismatch");

if (failed) process.exit(1);
console.log("[check] all checks passed");
