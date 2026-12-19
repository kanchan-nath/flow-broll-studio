import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import {
  openBrowser,
  renderMedia,
  renderStill,
  selectComposition,
} from "@remotion/renderer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const templateDir = path.resolve(__dirname, "..");
const repoRoot = path.resolve(templateDir, "..");
const specsPath = path.join(templateDir, "src", "remaining", "remaining_broll_specs.json");
const batchOutputDir = path.join(repoRoot, "batch_output");

const args = new Set(process.argv.slice(2));
const isTestStills = args.has("--test-stills");
const timelineArg = process.argv.find((a) => a.startsWith("--timeline="))?.split("=")[1] || null;
const concurrencyArg = Number(process.argv.find((a) => a.startsWith("--concurrency="))?.split("=")[1] || 4);

const entryCandidates = [
  path.join(templateDir, "src", "index.js"),
  path.join(templateDir, "src", "index.ts"),
  path.join(templateDir, "src", "index.jsx"),
];
const entryPoint = entryCandidates.find((p) => fs.existsSync(p));
if (!entryPoint) {
  throw new Error(`Could not find Remotion entry point in ${templateDir}/src`);
}

const allSpecs = JSON.parse(fs.readFileSync(specsPath, "utf8"));
const specs = timelineArg ? allSpecs.filter((s) => s.timeline === timelineArg) : allSpecs;

console.log(`Loaded ${specs.length} specs (mode=${isTestStills ? "test-stills" : "batch"}, concurrency=${concurrencyArg})`);
console.log(`Bundling ${entryPoint}...`);
const tBundle = Date.now();
const serveUrl = await bundle({
  entryPoint,
  publicDir: path.join(templateDir, "public"),
});
console.log(`Bundled in ${((Date.now() - tBundle) / 1000).toFixed(1)}s`);

const browser = await openBrowser("chrome");

try {
  if (isTestStills) {
    const qaDir = path.join(templateDir, "out", "qa_stills");
    fs.mkdirSync(qaDir, { recursive: true });
    // Pick 1 representative clip from each of the 6 style families
    const stylesSeen = new Set();
    const picks = [];
    for (const s of allSpecs) {
      if (!stylesSeen.has(s.style)) {
        stylesSeen.add(s.style);
        picks.push(s);
      }
    }
    for (const spec of picks) {
      const comp = await selectComposition({
        serveUrl,
        id: "RemainingBRoll",
        inputProps: spec,
        puppeteerInstance: browser,
      });
      const stillFrame = Math.max(0, comp.durationInFrames - Math.round(0.3 * comp.fps));
      const outPng = path.join(qaDir, `${spec.id}_${spec.style}_${spec.variant}.png`);
      await renderStill({
        composition: comp,
        serveUrl,
        output: outPng,
        inputProps: spec,
        frame: stillFrame,
        puppeteerInstance: browser,
      });
      console.log(`QA still saved: ${outPng}`);
    }
    // Render 1 sample MP4 (clip 101)
    const sample = allSpecs[0];
    const outDir = path.join(batchOutputDir, sample.timeline);
    fs.mkdirSync(outDir, { recursive: true });
    const outMp4 = path.join(outDir, sample.filename);
    const comp = await selectComposition({
      serveUrl,
      id: "RemainingBRoll",
      inputProps: sample,
      puppeteerInstance: browser,
    });
    const t0 = Date.now();
    await renderMedia({
      composition: comp,
      serveUrl,
      codec: "h264",
      outputLocation: outMp4,
      inputProps: sample,
      puppeteerInstance: browser,
      concurrency: concurrencyArg,
    });
    console.log(`Sample MP4 saved: ${outMp4} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  } else {
    let rendered = 0;
    let skipped = 0;
    const tStart = Date.now();

    for (let i = 0; i < specs.length; i++) {
      const spec = specs[i];
      const outDir = path.join(batchOutputDir, spec.timeline);
      fs.mkdirSync(outDir, { recursive: true });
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
      console.log(`[${i + 1}/${specs.length}] ${spec.timeline}/${spec.filename} (${dt}s, total ${elapsed}s)`);
    }
    console.log(`Batch complete: rendered=${rendered}, skipped=${skipped}, total=${specs.length}`);
  }
} finally {
  await browser.close({ silent: true });
}
