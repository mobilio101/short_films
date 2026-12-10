// Render ONE still frame to check a film (the way every film session should check its work).
//
//   npm run still -- <CompositionId> <frame> [output.png]
//   npm run still -- FreshStart 300
//
// In the cloud sessions Remotion cannot download its own browser (remotion.media is blocked) and the
// default headless shell does not trust the proxy certificate, so fonts and other web files can fail.
// This script finds the Chromium that is already installed in /opt/pw-browsers and renders with
// software GL (`--gl=swangle`) and Chrome-for-Testing mode, which works there. On the laptop (no
// /opt/pw-browsers) it uses Remotion's normal browser with `--gl=angle`.
// Output goes to out/stills/ (not tracked by git) unless you give a path.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const [comp, frameArg, outArg] = process.argv.slice(2);
if (!comp) {
  console.error("Usage: npm run still -- <CompositionId> <frame> [output.png]");
  process.exit(1);
}
const frame = Number(frameArg ?? 0);
if (!Number.isFinite(frame) || frame < 0) {
  console.error(`The frame must be a number (0 or more), got "${frameArg}".`);
  process.exit(1);
}

const out = outArg ?? path.join("out", "stills", `${comp}-${frame}.png`);
fs.mkdirSync(path.dirname(out), { recursive: true });

// Find the cloud Chromium (version number in the folder name can change).
function findCloudChrome() {
  const root = "/opt/pw-browsers";
  if (!fs.existsSync(root)) return null;
  const dirs = fs.readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse();
  for (const d of dirs) {
    for (const sub of ["chrome-linux64/chrome", "chrome-linux/chrome"]) {
      const p = path.join(root, d, sub);
      if (fs.existsSync(p)) return p;
    }
  }
  return null;
}

const chrome = process.env.CHROME_PATH || findCloudChrome();
const args = ["remotion", "still", comp, out, `--frame=${frame}`, "--timeout=60000"];
if (chrome) args.push("--gl=swangle", `--browser-executable=${chrome}`, "--chrome-mode=chrome-for-testing");
else args.push("--gl=angle");

console.log(chrome ? `Using cloud Chromium: ${chrome}` : "Using Remotion's normal browser");
const r = spawnSync("npx", args, { stdio: "inherit", shell: process.platform === "win32" });
if (r.status === 0) console.log(`Saved: ${out}`);
process.exit(r.status ?? 1);
