import test from 'node:test';
import assert from 'node:assert/strict';
import { compareVersions, nextVersion, parseVersion, releaseType } from '../scripts/release-policy.mjs';

test('conventional commits select the highest required release', () => {
    assert.equal(releaseType(['fix: error', 'feat(api): add lookup']), 'minor');
    assert.equal(releaseType(['feat: add lookup', 'fix(api)!: change result']), 'major');
    assert.equal(releaseType(['refactor: change\n\nBREAKING CHANGE: removed method']), 'major');
    assert.equal(releaseType(['docs: update', 'fix: typo']), 'patch');
    assert.equal(releaseType(['feat!: change']), 'major');
});

test('versions respect breaking changes and explicit higher versions', () => {
    assert.equal(nextVersion('2.4.9', '2.0.0', ['feat!: change']), '3.0.0');
    assert.equal(nextVersion('2.4.9', '2.0.0', ['feat: add']), '2.5.0');
    assert.equal(nextVersion('2.4.9', '2.0.0', ['fix: repair']), '2.4.10');
    assert.equal(nextVersion('2.4.9', '4.0.0', ['fix: repair']), '4.0.0');
    assert.ok(compareVersions('10.0.0', '9.9.9') > 0);
    assert.throws(() => parseVersion('1.0.0-beta'));
    assert.throws(() => parseVersion('01.0.0'));
});
