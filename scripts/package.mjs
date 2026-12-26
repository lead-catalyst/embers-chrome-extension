#!/usr/bin/env node
/**
 * Validates Manifest V3 safety constraints and builds a clean Chrome Web Store
 * upload ZIP under `dist/embers-companion-v<version>.zip`.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const manifest = JSON.parse(readFileSync(resolve(root, "manifest.json"), "utf8"));

const FORBIDDEN_PERMISSIONS = ["cookies", "tabs", "scripting", "webRequest", "webNavigation"];
const perms = manifest.permissions || [];
for (const bad of FORBIDDEN_PERMISSIONS) {
  if (perms.includes(bad)) {
    throw new Error(`Safety violation: forbidden permission "${bad}" found in manifest.json`);
  }
}

const hosts = manifest.host_permissions || [];
for (const host of hosts) {
  if (host.toLowerCase().includes("linkedin")) {
    throw new Error(`Safety violation: LinkedIn host_permission "${host}" is forbidden`);
  }
}

if (manifest.content_scripts && manifest.content_scripts.length > 0) {
  throw new Error("Safety violation: content_scripts are forbidden (zero LinkedIn DOM access)");
}

const distDir = resolve(root, "dist");
mkdirSync(distDir, { recursive: true });
const outZip = resolve(distDir, `embers-companion-v${manifest.version}.zip`);
rmSync(outZip, { force: true });

execFileSync(
  "zip",
  ["-rq", outZip, "manifest.json", "icons", "src"],
  { cwd: root, stdio: "inherit" }
);

console.log(`Built ${outZip}`);
