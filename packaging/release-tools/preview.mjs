import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import semanticRelease from "semantic-release";

const cwd = process.cwd();
const config = JSON.parse(readFileSync(".releaserc.json", "utf8"));
const result = await semanticRelease(
  {
    dryRun: true,
    repositoryUrl: pathToFileURL(cwd).href,
    plugins: config.plugins.filter(
      (plugin) => Array.isArray(plugin) && plugin[0] === "@semantic-release/commit-analyzer",
    ),
  },
  { cwd, stdout: process.stderr, stderr: process.stderr },
);

if (result?.nextRelease) {
  const { lastRelease, nextRelease } = result;
  if (!lastRelease.gitHead) {
    throw new Error("No previous gui/v release tag found on main.");
  }
  const guiChanges = execFileSync(
    "git",
    ["diff", "--name-only", lastRelease.gitHead, nextRelease.gitHead, "--", "Firmware/gui/"],
    { encoding: "utf8" },
  );
  if (guiChanges) {
    console.log(nextRelease.version);
  } else {
    console.error(`No GUI changes since ${lastRelease.gitTag}; skipping release.`);
  }
}
