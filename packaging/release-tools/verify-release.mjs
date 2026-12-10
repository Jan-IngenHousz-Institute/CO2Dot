export function verifyRelease(_config, { env, nextRelease, options }) {
  if (options.dryRun) return;

  if (nextRelease.gitTag !== env.EXPECTED_TAG || nextRelease.gitHead !== env.GITHUB_SHA) {
    throw new Error(
      `Release ${nextRelease.gitTag} at ${nextRelease.gitHead} does not match the built artifacts.`,
    );
  }
}
