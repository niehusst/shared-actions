import { promisify } from 'node:util';
import { exec as execCallback } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import * as coreImport from '@actions/core';

const execImport = promisify(execCallback);

function makeList(array) {
  if (array.length === 0) {
    return 'None';
  }
  return array.map((v) => ` - ${v}`).join('\n');
}

async function run({ core = coreImport, exec = execImport } = {}) {
  const startRef = core.getInput('since_ref', { required: false });
  const ref = core.getInput('ref', { required: true });
  const workingDirectory = core.getInput('working_directory', { required: true });

  let refRange = ref;
  let ancestryFlag = '';

  if (startRef) {
    refRange = `${startRef}..${ref}`;
    ancestryFlag = '--ancestry-path';
  }

  const { stdout: commits } = await exec(
    `git --no-pager log --no-merges --reverse --format="%s (%an)" ${ancestryFlag} ${refRange}`,
    { cwd: workingDirectory },
  );

  let changelog;

  if (commits) {
    const feats = [];
    const fixes = [];

    commits.split('\n').forEach((commit) => {
      if (commit.match(/^feat/m)) {
        feats.push(commit);
        return; // aka continue
      }
      if (commit.match(/^fix/m)) {
        fixes.push(commit);
      }
    });

    changelog = `
## Features

${makeList(feats)}

## Fixes

${makeList(fixes)}
`;
  } else {
    changelog = 'No changes';
  }

  const changelogBase64 = Buffer.from(changelog, 'utf-8').toString('base64');
  core.setOutput('changelog_base64', changelogBase64);
}

export default run;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run().catch((e) => {
    console.error(e);
    coreImport.setFailed(e);
  });
}
