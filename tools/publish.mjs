// Publish only committed work. Derive the release from the last successful push,
// so retrying after a network failure never consumes another number.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { archiveRelease } from './history.mjs';
import { buildOffline } from './offline.mjs';

export function nextVersion(previous) {
  const match = previous?.trim().match(/^const RELEASE = 'v(\d{3,})';$/);
  if (previous !== null && !match) throw Error('Unrecognized remote version.js');
  return 'v' + String(Number(match?.[1] || 0) + 1).padStart(3, '0');
}

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['inherit', 'pipe', 'inherit'] }).trim();
}

function publish() {
  if (git('branch', '--show-current') !== 'main' || git('status', '--porcelain')) {
    throw Error('Commit the intended changes on main before publishing.');
  }
  const heads = git('ls-remote', '--heads', 'origin');
  const hasMain = heads.split('\n').some(row => row.endsWith('\trefs/heads/main'));
  if (heads && !hasMain) throw Error('Remote already has another branch. Check destination.');
  if (hasMain) git('fetch', 'origin', 'main');
  const remote = hasMain ? git('rev-parse', 'FETCH_HEAD') : null;
  if (remote === git('rev-parse', 'HEAD')) {
    console.log('Already published at', remote);
    return;
  }
  if (remote) git('merge-base', '--is-ancestor', remote, 'HEAD');
  const prior = remote && git('ls-tree', '--name-only', remote, '--', 'version.js')
    ? git('show', remote + ':version.js') : null;
  const release = nextVersion(prior);
  const source = "const RELEASE = '" + release + "';";
  const archived = prior ? archiveRelease(remote) : [];
  const changed = readFileSync('version.js', 'utf8').trim() !== source;
  if (changed) writeFileSync('version.js', source + '\n');
  buildOffline();
  execFileSync(process.execPath, ['--test', 'tools/verify.mjs'], { stdio: 'inherit' });
  const releaseFiles = ['version.js', 'offline.html', ...archived];
  if (git('status', '--porcelain', '--', ...releaseFiles)) {
    git('add', '--', ...releaseFiles);
    git('diff', '--cached', '--check');
    const identity = [];
    const settings = git('config', '--name-only', '--list').split('\n');
    if (!settings.includes('user.name')) identity.push('-c', 'user.name=Codex');
    if (!settings.includes('user.email')) identity.push('-c', 'user.email=codex@users.invalid');
    git(...identity, 'commit', '-m', 'release: ' + release, '--', ...releaseFiles);
  }
  git('push', '-u', 'origin', 'main');
  const sha = git('rev-parse', 'HEAD');
  if (git('ls-remote', 'origin', 'refs/heads/main').split(/\s/)[0] !== sha) {
    throw Error('The remote HEAD could not be verified.');
  }
  console.log(release, sha);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) publish();
