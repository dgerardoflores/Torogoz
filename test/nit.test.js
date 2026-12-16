import test from 'node:test';
import assert from 'node:assert/strict';
import { Torogoz, TypeDocuments } from 'torogoz';

test('NIT matches worked examples from the UES reference', () => {
    for (const [base, digit] of [
        ['0614-290797-105', '9'],
        ['0614-240866-105', '7']
    ]) {
        assert.equal(Torogoz.calculateNitCheckDigit(base), digit);
        assert.equal(Torogoz.validateDocument({ typeDocument: TypeDocuments.NIT, document: base + '-' + digit }), true);
    }
});

test('NIT checksum covers both series and zero remainder cases', () => {
    for (const [base, digit] of [
        ['0614-010101-013', '0'],
        ['0614-010101-100', '5'],
        ['0614-050707-104', '8']
    ]) {
        assert.equal(Torogoz.calculateNitCheckDigit(base), digit);
        assert.equal(Torogoz.calculateNitCheckDigit(base.replace(/-/g, '')), digit);
    }
});

test('NIT normalization preserves leading zeroes and does not validate checksum', () => {
    assert.equal(Torogoz.normalizeNit(' 06140507071040 '), '0614-050707-104-0');
    assert.equal(Torogoz.normalizeNit('000162975'), '00016297-5');
    for (const input of ['', '0614-050707-104', '0614 050707 104 8', 'abc', null, 6140507071048]) {
        assert.equal(Torogoz.normalizeNit(input), null);
    }
    assert.equal(Torogoz.calculateNitCheckDigit('0614-050707-104-8'), null);
    assert.equal(Torogoz.calculateNitCheckDigit(null), null);
});

test('NIT inspection explains format, municipality, date and checksum failures', () => {
    assert.equal(Torogoz.inspectNit('abc').reason, 'INVALID_FORMAT');
    assert.equal(Torogoz.inspectNit('0100-010101-000-1').reason, 'INVALID_MUNICIPALITY');
    assert.equal(Torogoz.inspectNit('0614-310299-105-0').reason, 'INVALID_DATE');
    assert.deepEqual(Torogoz.inspectNit('06140507071040'), {
        valid: false, kind: 'nit', normalized: '0614-050707-104-0',
        reason: 'INVALID_CHECK_DIGIT', expectedCheckDigit: '8'
    });
    assert.deepEqual(Torogoz.inspectNit('06140507071048'), {
        valid: true, kind: 'nit', normalized: '0614-050707-104-8',
        reason: null, expectedCheckDigit: '8'
    });
});

test('homologated DUI is identified separately from a 14-digit NIT', () => {
    assert.deepEqual(Torogoz.inspectNit('000162975'), {
        valid: true, kind: 'dui', normalized: '00016297-5',
        reason: null, expectedCheckDigit: '5'
    });
    assert.equal(Torogoz.inspectNit('000162976').reason, 'INVALID_CHECK_DIGIT');
});
