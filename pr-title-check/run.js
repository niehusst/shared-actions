import { pathToFileURL } from 'node:url';
import * as githubImport from '@actions/github';
import * as coreImport from '@actions/core';
import { commitMatcher } from '../helpers/utils.js';

function run({ github = githubImport, core = coreImport } = {}) {
  const { title } = github.context.payload.pull_request;

  if (!title.match(commitMatcher)) {
    core.setFailed(`PR title "${title}" failed to pass match regex - ${commitMatcher}`);
  }
}

export default run;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  run();
}
