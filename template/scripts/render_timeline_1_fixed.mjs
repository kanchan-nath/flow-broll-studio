import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, selectComposition } from "@remotion/renderer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const templateDir = path.resolve(__dirname, "..");
const repoRoot = path.resolve(templateDir, "..");
const specsPath = path.join(templateDir, "src", "remaining", "timeline_1_fixed_specs.json");
const outDir = path.join(repoRoot, "batch_output", "Timeline_1_fixed", "track_a_broll");
fs.mkdirSync(outDir, { recursive: true });

// Auto-locate pre-installed Remotion chrome-headless-shell binary
function findBrowserExecutable() {
  const base = path.join(templateDir, "node_modules", ".remotion", "chrome-headless-shell");
  if (fs.existsSync(base)) {
    for (const ver of fs.readdirSync(base)) {
      const macDir = path.join(base, ver, "mac-arm64");
      if (fs.existsSync(macDir)) {
        for (const f of fs.readdirSync(macDir)) {
          const full = path.join(macDir, f);
          if (f.includes("chrome-headless-shell") && fs.statSync(full).isFile()) {
            return full;
          }
          const nested = path.join(full, "chrome-headless-shell");
          if (fs.existsSync(nested) && fs.statSync(nested).isFile()) {
            return nested;
          }
        }
      }
    }
  }
  return undefined;
}

const browserExecutable = findBrowserExecutable();
console.log("Using browserExecutable:", browserExecutable);

const concurrencyArg = Number(process.argv.find((a) => a.startsWith("--concurrency="))?.split("=")[1] || 4);
const specs = JSON.parse(fs.readFileSync(specsPath, "utf8"));
const entryPoint = path.join(templateDir, "src", "index.jsx");

console.log(`Loaded ${specs.length} Track A specs (concurrency=${concurrencyArg})`);
const tBundle = Date.now();
const serveUrl = await bundle({
  entryPoint,
  publicDir: path.join(templateDir, "public"),
});
console.log(`Bundled in ${((Date.now() - tBundle) / 1000).toFixed(1)}s`);

const browser = await openBrowser("chrome", { browserExecutable });
try {
  let rendered = 0;
  let skipped = 0;
  const tStart = Date.now();
  for (let i = 0; i < specs.length; i++) {
    const spec = specs[i];
    const outMp4 = path.join(outDir, spec.filename);
    if (fs.existsSync(outMp4) && fs.statSync(outMp4).size > 10000) {
      skipped++;
      continue;
    }
    const t0 = Date.now();
    const comp = await selectComposition({
      serveUrl,
      id: "RemainingBRoll",
      inputProps: spec,
      puppeteerInstance: browser,
    });
    await renderMedia({
      composition: comp,
      serveUrl,
      codec: "h264",
      outputLocation: outMp4,
      inputProps: spec,
      puppeteerInstance: browser,
      concurrency: concurrencyArg,
    });
    rendered++;
    const dt = ((Date.now() - t0) / 1000).toFixed(1);
    const elapsed = ((Date.now() - tStart) / 1000).toFixed(0);
    console.log(`[${i + 1}/${specs.length}] ${spec.filename} (${dt}s, elapsed ${elapsed}s)`);
  }
  console.log(`ALL DONE: rendered=${rendered}, skipped=${skipped}, total=${specs.length}`);
} finally {
  await browser.close({ silent: true });
}
