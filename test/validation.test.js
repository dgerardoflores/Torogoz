import test from 'node:test';
import assert from 'node:assert/strict';
import { Torogoz, TypeDocuments } from 'torogoz';

test('DUI validates the checksum and format', () => {
    const validate = document => Torogoz.validateDocument({ typeDocument: TypeDocuments.DUI, document });
    assert.equal(validate('00000000-0'), true);
    assert.equal(validate('00000000-1'), false);
    assert.equal(validate('000000000'), true);
    assert.equal(validate('000000001'), false);
    assert.equal(validate(null), false);
});

test('NIT accepts equivalent formats and rejects invalid dates', () => {
    const validate = document => Torogoz.validateDocument({ typeDocument: TypeDocuments.NIT, document });
    assert.equal(validate('0614-010101-000-1'), true);
    assert.equal(validate('06140101010001'), true);
    assert.equal(validate('0614-310299-000-1'), false);
    assert.equal(validate(null), false);
});

test('unknown document types are rejected', () => {
    assert.throws(() => Torogoz.validateDocument({ typeDocument: 'OTHER', document: '123' }));
    assert.throws(() => Torogoz.validateDocument(null));
});

test('NIT uses the legacy checksum through correlativo 100', () => {
    const validate = document => Torogoz.validateDocument({ typeDocument: TypeDocuments.NIT, document });
    assert.equal(validate('0614-010101-100-5'), true);
    assert.equal(validate('0614-010101-100-1'), false);
    assert.equal(validate('0614-010101-013-0'), true);
});

test('NIT rejects a municipality numbered zero', () => {
    assert.equal(Torogoz.validateDocument({ typeDocument: TypeDocuments.NIT, document: '0100-010101-000-1' }), false);
});

test('NIT accepts a valid DUI with or without a hyphen', () => {
    const validate = document => Torogoz.validateDocument({ typeDocument: TypeDocuments.NIT, document });
    assert.equal(validate('00000000-0'), true);
    assert.equal(validate('000000000'), true);
    assert.equal(validate('000000001'), false);
});

test('NIT rejects dates later than today in the current year', t => {
    const today = new Date();
    if (today.getMonth() === 11 && today.getDate() === 31) {
        t.skip('No later date remains in this calendar year');
        return;
    }
    const year = String(today.getFullYear()).slice(-2);
    const base = '0614' + '3112' + year + '001';
    const sum = [...base].reduce((total, digit, i) => total + Number(digit) * (14 - i), 0);
    const verifier = (sum % 11) % 10;
    assert.equal(Torogoz.validateDocument({ typeDocument: TypeDocuments.NIT, document: base + verifier }), false);
});

test('NIT accepts a checksum vector from python-stdnum for correlativo above 100', () => {
    const validate = document => Torogoz.validateDocument({ typeDocument: TypeDocuments.NIT, document });
    assert.equal(validate('0614-050707-104-8'), true);
    assert.equal(validate('0614-050707-104-0'), false);
});
