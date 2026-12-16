import test from 'node:test';
import assert from 'node:assert/strict';
import { Torogoz, TypeDocuments } from 'torogoz';

test('license accepts a DUI or legacy NIT using existing checks', () => {
    for (const value of ['00016297-5', '000162975', '0614-050707-104-8']) {
        assert.equal(Torogoz.validateLicense(value), true);
        assert.equal(Torogoz.validateDocument({ typeDocument: TypeDocuments.LICENCIA, document: value }), true);
    }
    assert.equal(Torogoz.inspectLicense('000162975').kind, 'dui');
    assert.equal(Torogoz.inspectLicense('06140507071048').kind, 'nit');
});

test('license reports invalid identifiers and preserves formatting', () => {
    assert.equal(Torogoz.inspectLicense('00016297-6').reason, 'INVALID_CHECK_DIGIT');
    assert.equal(Torogoz.normalizeLicense('000162976'), '00016297-6');
    for (const value of ['', 'abc', '0001629-75', 162975, null]) {
        assert.equal(Torogoz.validateLicense(value), false);
        assert.equal(Torogoz.normalizeLicense(value), null);
        assert.equal(Torogoz.inspectLicense(value).reason, 'INVALID_FORMAT');
    }
});

test('control numbers are separate and never parsed as numbers', () => {
    assert.equal(Torogoz.normalizeLicenseControl(' 000123 '), '123');
    assert.equal(Torogoz.normalizeLicenseControl('000'), '0');
    for (const value of ['', '12-3', '12 3', 123, null]) {
        assert.equal(Torogoz.normalizeLicenseControl(value), null);
    }
});
