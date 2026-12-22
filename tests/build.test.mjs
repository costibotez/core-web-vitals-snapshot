import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";
import { Script } from "node:vm";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const manifest = JSON.parse(readFileSync(resolve(dist, "manifest.json"), "utf8"));

function requireFile(relativePath) {
  assert.equal(typeof relativePath, "string");
  const absolutePath = resolve(dist, relativePath);
  assert.ok(absolutePath.startsWith(resolve(dist) + sep), 'Manifest asset stays within dist');
  assert.ok(statSync(absolutePath).isFile(), relativePath + " exists");
  return absolutePath;
}

test("Manifest V3 and declared entry points exist", () => {
  assert.equal(manifest.manifest_version, 3);
  requireFile(manifest.action.default_popup);
  requireFile(manifest.options_page);
  requireFile(manifest.background.service_worker);
  for (const icon of Object.values(manifest.icons)) requireFile(icon);
});

test("Only documented permissions are granted", () => {
  assert.deepEqual([...manifest.permissions].sort(), ["activeTab", "scripting", "storage"]);
  assert.deepEqual(manifest.host_permissions, ["https://chromeuxreport.googleapis.com/*"]);
  assert.ok(!manifest.content_scripts?.length, "Measurement is injected only on demand");
});

test("The bundled measurement script exists and is valid classic JavaScript", () => {
  const file = requireFile("content/measure.js");
  assert.ok(manifest.web_accessible_resources.some(({ resources }) => resources.includes("content/measure.js")));
  const source = readFileSync(file, "utf8");
  assert.ok(source.length > 0);
  assert.doesNotThrow(() => new Script(source, { filename: "measure.js" }));
});
