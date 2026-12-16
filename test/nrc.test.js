import test from 'node:test';
import assert from 'node:assert/strict';
import { Torogoz, TypeDocuments } from 'torogoz';

test('NRC formats and DTE values preserve leading zeroes', () => {
    for (const [input, formatted, compact] of [
        ['177368-2', '177368-2', '1773682'],
        [' 0615021 ', '061502-1', '0615021'],
        ['12', '1-2', '12'],
        ['1234567-8', '1234567-8', '12345678']
    ]) {
        assert.equal(Torogoz.normalizeNrc(input), formatted);
        assert.equal(Torogoz.compactNrc(input), compact);
        assert.equal(Torogoz.validateNrcFormat(input), true);
        assert.equal(Torogoz.validateDocument({ typeDocument: TypeDocuments.NRC, document: input }), true);
    }
});

test('NRC rejects malformed values without removing arbitrary characters', () => {
    for (const input of ['', '1', '123456789', '12-34', '-12', '12-', '12--3', '12 3', '12.3', '１２', 123, null]) {
        assert.equal(Torogoz.normalizeNrc(input), null);
        assert.equal(Torogoz.compactNrc(input), null);
        assert.equal(Torogoz.validateNrcFormat(input), false);
        assert.equal(Torogoz.validateDocument({ typeDocument: TypeDocuments.NRC, document: input }), false);
    }
});
