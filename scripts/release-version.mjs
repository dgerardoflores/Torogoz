import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { nextVersion, parseVersion } from './release-policy.mjs';

const run = (command, args) => execFileSync(command, args, { encoding: 'utf8' }).trim();
const git = (...args) => run('git', args);
const exists = ref => spawnSync('git', ['cat-file', '-e', ref + '^{commit}']).status === 0;
const ancestor = ref => exists(ref) &&
    spawnSync('git', ['merge-base', '--is-ancestor', ref, 'HEAD']).status === 0;
const output = (key, value) => {
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, key + '=' + value + '\n');
};

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const published = JSON.parse(run('pnpm', ['view', pkg.name + '@latest', '--json']));
parseVersion(pkg.version);
parseVersion(published.version);

const head = git('rev-parse', 'HEAD');
let baseline = typeof published.gitHead === 'string' && /^[a-f0-9]{40}$/i.test(published.gitHead) &&
    ancestor(published.gitHead) ? published.gitHead : null;
if (!baseline && ancestor('refs/tags/v' + published.version)) baseline = 'refs/tags/v' + published.version;

if (baseline && git('rev-parse', baseline + '^{commit}') === head) {
    console.log('This commit is already published.');
    output('publish', 'false');
} else {
    if (!baseline) console.warn('No published commit or release tag found. Reviewing full history for a conservative first release.');
    const range = baseline ? baseline + '..HEAD' : 'HEAD';
    const messages = git('log', '--format=%B%x00', range).split('\0').map(s => s.trim()).filter(Boolean);
    const next = nextVersion(published.version, pkg.version, messages);
    if (next !== pkg.version) run('pnpm', ['version', next, '--no-git-checks', '--no-git-tag-version', '--ignore-scripts']);
    console.log('Publishing ' + pkg.name + '@' + next);
    output('publish', 'true');
}
