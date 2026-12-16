import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { Torogoz, validateDui } from 'torogoz';
import * as dui from 'torogoz/dui';
import * as nit from 'torogoz/nit';
import * as nrc from 'torogoz/nrc';
import * as license from 'torogoz/license';
import * as territory from 'torogoz/territory';

const require = createRequire(import.meta.url);

test('subpath imports match the root API and CommonJS', () => {
    assert.equal(dui.validateDui('00016297-5'), validateDui('00016297-5'));
    assert.equal(dui.validateDui('00016297-5'), true);
    assert.equal(nit.inspectNit('000162975').valid, true);
    assert.equal(nrc.normalizeNrc('1773682'), '177368-2');
    assert.equal(license.validateLicense('000162975'), true);
    assert.deepEqual(territory.getDistrict('06-23-14'), Torogoz.getDistrict('06-23-14'));
    for (const [name, api] of Object.entries({ dui, nit, nrc, license, territory })) {
        assert.deepEqual(Object.keys(require('torogoz/' + name)).sort(), Object.keys(api).sort());
    }
});
