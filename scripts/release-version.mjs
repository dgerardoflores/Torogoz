import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const runNpm = (...args) => execFileSync('npm', args, { encoding: 'utf8' }).trim();

function parseVersion(value) {
    if (!/^\d+\.\d+\.\d+$/.test(value)) {
        throw new Error('Expected a stable version: ' + value);
    }
    return value.split('.').map(Number);
}

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const published = runNpm('view', pkg.name, 'version', '--prefer-online');
const local = parseVersion(pkg.version);
const remote = parseVersion(published);
const difference = local[0] - remote[0] || local[1] - remote[1] || local[2] - remote[2];
const next = difference > 0 ? pkg.version : remote[0] + '.' + remote[1] + '.' + (remote[2] + 1);

if (next !== pkg.version) {
    runNpm('version', next, '--no-git-tag-version', '--ignore-scripts');
}
console.log('Publishing ' + pkg.name + '@' + next);
