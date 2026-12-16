import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { getHolidays, isHoliday, HOLIDAY_SOURCES } from 'torogoz/holidays';
import { Torogoz, getHolidays as rootHolidays } from 'torogoz';

test('national calendar includes fixed and movable holidays in date order', () => {
    const holidays = getHolidays(2027);
    assert.equal(holidays.length, 11);
    assert.deepEqual(holidays.filter(h => h.date.startsWith('2027-03')).map(h => h.date),
        ['2027-03-25', '2027-03-26', '2027-03-27']);
    assert.equal(isHoliday('2027-12-25'), true);
    assert.equal(isHoliday('2027-05-10'), true);
    assert.equal(isHoliday('2027-06-17'), true);
    assert.equal(isHoliday('2026-04-02'), true);
    assert.equal(isHoliday('2024-03-29'), true);
    assert.equal(isHoliday('2027-03-28'), false);
    assert.ok(holidays.every(h => h.type === 'national' && h.scope === 'national' && h.source));
    assert.equal(rootHolidays(2027).length, Torogoz.getHolidays(2027).length);
    assert.equal(HOLIDAY_SOURCES.consultedAt, '2026-12-16');
});

test('historical exceptional leave is limited to the decreed dates', () => {
    assert.equal(getHolidays(2022).find(h => h.date === '2022-12-26').type, 'exceptional');
    assert.equal(getHolidays(2023).find(h => h.date === '2023-01-02').source, HOLIDAY_SOURCES.exceptional2022);
    assert.equal(isHoliday('2027-01-02'), false);
});

test('local dates require the specific locality', () => {
    assert.equal(isHoliday('2027-08-03'), false);
    assert.equal(isHoliday('2027-08-03', { locality: 'san-salvador' }), true);
    assert.equal(isHoliday('2027-08-05', { locality: 'san-salvador' }), true);
    assert.equal(isHoliday('2027-08-03', { locality: 'santa-ana' }), false);
    assert.equal(isHoliday('2027-08-06', { locality: 'santa-ana' }), true);
});

test('additional local and exceptional dates retain their source and scope', () => {
    const options = { locality: 'ejemplo', additionalHolidays: [
        { date: '2027-07-12', name: 'Fiesta local de prueba', type: 'local', locality: 'ejemplo', source: 'Fuente de prueba' },
        { date: '2027-07-13', name: 'Decreto de prueba', type: 'exceptional', source: 'Decreto de prueba' },
        { date: '2027-07-14', name: 'Otro lugar', type: 'exceptional', locality: 'otro', source: 'Decreto de prueba' },
        { date: '2028-07-12', name: 'Otro año', type: 'exceptional', source: 'Decreto de prueba' }
    ] };
    assert.equal(isHoliday('2027-07-12', options), true);
    assert.equal(isHoliday('2027-07-13', options), true);
    assert.equal(isHoliday('2027-07-14', options), false);
    assert.equal(getHolidays(2027, options).find(h => h.date === '2027-07-13').type, 'exceptional');
    assert.equal(isHoliday('2027-07-13'), false);
    assert.equal(createRequire(import.meta.url)('torogoz/holidays').isHoliday('2027-12-25'), true);
});

test('rejects invalid dates, years and unsourced additions', () => {
    for (const date of ['2027-02-29', '2027-13-01', '2027-1-01', '2027-04-31', null, new Date()])
        assert.equal(isHoliday(date), false);
    assert.throws(() => getHolidays(2027.5), RangeError);
    assert.throws(() => getHolidays(1500), RangeError);
    assert.throws(() => getHolidays(2027, { additionalHolidays: [
        { date: '2027-02-29', name: 'Prueba', type: 'exceptional', source: 'test' }
    ] }), TypeError);
    assert.throws(() => getHolidays(2027, { additionalHolidays: [
        { date: '2027-07-01', name: 'Prueba', type: 'exceptional' }
    ] }), TypeError);
    const first = getHolidays(2027);
    first[0].name = 'changed';
    assert.notEqual(getHolidays(2027)[0].name, 'changed');
});
