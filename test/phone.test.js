import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { validatePhone, formatPhone, inspectPhone, getPhoneType } from 'torogoz/phone';
import { Torogoz, validatePhone as rootValidate } from 'torogoz';

test('SIGET national prefixes distinguish fixed and mobile', () => {
    for (const n of ['21234567', '29999999']) assert.equal(getPhoneType(n), 'fixed');
    for (const n of ['50000000', '50312345', '61234567', '78901234']) assert.equal(getPhoneType(n), 'mobile');
    for (const n of ['20000000', '31234567', '41234567', '81234567', '91234567', '01234567'])
        assert.equal(inspectPhone(n).reason, 'INVALID_PREFIX');
    assert.equal(rootValidate('78901234'), true);
    assert.equal(Torogoz.getPhoneType('22223333'), 'fixed');
});

test('normalizes Salvadoran prefixes and formats in three ways', () => {
    for (const input of ['78901234', '7890-1234', '+503 7890 1234', '00503 7890-1234', '50378901234', ' +503 (7890) 1234 ']) {
        assert.deepEqual(inspectPhone(input), {
            valid: true, type: 'mobile', national: '78901234', e164: '+50378901234', reason: null
        });
        assert.equal(formatPhone(input), '7890-1234');
        assert.equal(formatPhone(input, 'international'), '+503 7890 1234');
        assert.equal(formatPhone(input, 'e164'), '+50378901234');
    }
    assert.equal(formatPhone('78901234', 'unknown'), null);
});

test('rejects malformed, foreign and special service numbers', () => {
    for (const input of [null, undefined, 78901234, '', '7890123', '789012345', '+1 78901234',
        '+503+50378901234', '7890abc1234', '7890--1234', '(7890 1234', '7890.1234', '80012345']) {
        assert.equal(validatePhone(input), false);
        assert.equal(formatPhone(input), null);
    }
    assert.equal(createRequire(import.meta.url)('torogoz/phone').validatePhone('22223333'), true);
});
