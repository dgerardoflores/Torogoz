import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compareCatalogs } from '../scripts/compare-dte-catalogs.mjs';

const catalogs = JSON.parse(readFileSync(new URL('../src/assets/dte/catalogs.json', import.meta.url)));

test('catalog comparison checks every catalog and preserves scoped codes', () => {
    assert.equal(compareCatalogs(catalogs, catalogs).matches, true);
    const reference = JSON.parse(JSON.stringify(catalogs));
    reference['CAT-002'].valores[0].valor = 'Cambio';
    delete reference['CAT-033'];
    const result = compareCatalogs(catalogs, reference);
    assert.equal(result.matches, false);
    assert.ok(result.differences.some(d => d.kind === 'LABEL_DIFFERENCE'));
    assert.ok(result.differences.some(d => d.kind === 'MISSING_REFERENCE_CATALOG'));
    reference['CAT-002'].valores.push(reference['CAT-002'].valores[0]);
    assert.throws(() => compareCatalogs(catalogs, reference), /Duplicate key/);
});
