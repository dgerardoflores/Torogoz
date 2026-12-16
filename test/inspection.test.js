import test from 'node:test';
import assert from 'node:assert/strict';
import { Torogoz, TypeDocuments, inspectDocument } from 'torogoz';
import { inspectDui, formatDui, createDuiFixture } from 'torogoz/dui';
import { createNitFixture } from 'torogoz/nit';
import { inspectNrc } from 'torogoz/nrc';
import { inspectDocument as inspectSubpath } from 'torogoz/documents';

test('DUI inspection distinguishes format and check digit', () => {
    assert.deepEqual(inspectDui('00016297-6'), {
        valid: false, kind: 'dui', normalized: '00016297-6',
        reason: 'INVALID_CHECK_DIGIT', expectedCheckDigit: '5'
    });
    assert.equal(inspectDui('000162975').valid, true);
    assert.equal(inspectDui('bad').reason, 'INVALID_FORMAT');
    assert.equal(formatDui('000162975'), '00016297-5');
    assert.equal(Torogoz.inspectDui('000162975').valid, true);
});

test('document inspection reports the level of verification', () => {
    for (const [typeDocument, document, verification] of [
        [TypeDocuments.DUI, '000162975', 'checksum'],
        [TypeDocuments.NIT, '06140507071048', 'checksum'],
        [TypeDocuments.LICENCIA, '000162975', 'checksum'],
        [TypeDocuments.NRC, '177368-2', 'format']
    ]) {
        const result = inspectDocument({ typeDocument, document });
        assert.equal(result.valid, true);
        assert.equal(result.typeDocument, typeDocument);
        assert.equal(result.verification, verification);
        assert.deepEqual(inspectSubpath({ typeDocument, document }), result);
        assert.deepEqual(Torogoz.inspectDocument({ typeDocument, document }), result);
    }
    assert.equal(inspectNrc('bad').reason, 'INVALID_FORMAT');
    assert.equal(inspectNrc('177368-2').expectedCheckDigit, null);
    assert.throws(() => inspectDocument({ typeDocument: 'OTHER', document: '123' }));
    assert.throws(() => inspectDocument({ typeDocument: 'DUI' }));
});

test('fixtures use explicit bases and reject invalid ones', () => {
    assert.equal(createDuiFixture('00016297'), '00016297-5');
    assert.equal(createDuiFixture('bad'), null);
    const nit = createNitFixture('0614-050707-104');
    assert.equal(nit, '0614-050707-104-8');
    assert.equal(Torogoz.inspectNit(nit).valid, true);
    assert.equal(createNitFixture('0000-000000-000'), null);
    assert.equal(createNitFixture('bad'), null);
});
