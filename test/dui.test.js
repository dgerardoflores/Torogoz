import test from 'node:test';
import assert from 'node:assert/strict';
import { Torogoz, TypeDocuments } from 'torogoz';

const validate = document => Torogoz.validateDocument({ typeDocument: TypeDocuments.DUI, document });

test('DUI matches the worked example in the UES reference', () => {
    assert.equal(Torogoz.calculateDuiCheckDigit('00016297'), '5');
    assert.equal(validate('00016297-5'), true);
    assert.equal(validate('000162975'), true);
    assert.equal(validate('00016297-6'), false);
});

test('normalization preserves zeros and checks only the format', () => {
    assert.equal(Torogoz.normalizeDui(' 000162975 '), '00016297-5');
    assert.equal(Torogoz.normalizeDui('00016297-6'), '00016297-6');
    assert.equal(validate(' 00016297-5 '), true);
    for (const value of ['', '00016297', '0001-62975', '00016297--5', '00016297 5',
        '00016297-5x', '１２３４５６７８４', 162975, null]) {
        assert.equal(Torogoz.normalizeDui(value), null);
        assert.equal(validate(value), false);
    }
    assert.throws(() => validate(undefined));
});

test('check digit handles zero remainder and rejects malformed bases', () => {
    assert.equal(Torogoz.calculateDuiCheckDigit('00000000'), '0');
    assert.equal(Torogoz.calculateDuiCheckDigit('12345678'), '4');
    for (const value of ['', '1234567', '123456789', '1234567x', 12345678, null]) {
        assert.equal(Torogoz.calculateDuiCheckDigit(value), null);
    }
});

test('synthetic DUI bases match independently weighted checksums', () => {
    const weights = [9, 8, 7, 6, 5, 4, 3, 2];
    for (let i = 0; i < 2000; i++) {
        const base = String(i * 7919).padStart(8, '0');
        const sum = [...base].reduce((total, digit, index) => total + Number(digit) * weights[index], 0);
        const expected = String((10 - sum % 10) % 10);
        assert.equal(Torogoz.calculateDuiCheckDigit(base), expected);
        assert.equal(validate(base + expected), true);
        assert.equal(validate(base + '-' + expected), true);
        assert.equal(validate(base + ((Number(expected) + 1) % 10)), false);
    }
});

test('NIT accepts the same normalized DUI forms', () => {
    for (const document of ['000162975', '00016297-5', ' 000162975 ']) {
        assert.equal(Torogoz.validateDocument({ typeDocument: TypeDocuments.NIT, document }), true);
    }
    assert.equal(Torogoz.validateDocument({ typeDocument: TypeDocuments.NIT, document: '000162976' }), false);
});
