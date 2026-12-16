import test from 'node:test';
import assert from 'node:assert/strict';
import { Torogoz } from '../dist/torogoz.js';

test('territorial hierarchy has 14 departments, 44 municipalities and 262 districts', () => {
    const departments = Torogoz.getDepartments();
    const municipalities = departments.flatMap(d => Torogoz.getCurrentMunicipalities(d.id));
    const districts = municipalities.flatMap(m => Torogoz.getDistricts(m.id));
    assert.equal(departments.length, 14);
    assert.equal(municipalities.length, 44);
    assert.equal(districts.length, 262);
    for (const list of [departments, municipalities, districts]) {
        assert.equal(new Set(list.map(x => x.id)).size, list.length);
    }
    for (const m of municipalities) {
        assert.ok(departments.some(d => d.id === m.departmentId));
        for (const d of m.districts) {
            assert.equal(d.municipalityId, m.id);
            assert.equal(d.departmentId, m.departmentId);
            assert.equal(d.id, m.id + '-' + d.code);
        }
    }
    assert.equal(new Set(districts.map(d => d.legacyId)).size, 262);
});

test('known hierarchy and legacy lookup', () => {
    assert.equal(Torogoz.getCurrentMunicipalities('06').find(m => m.id === '06-23').name, 'San Salvador Centro');
    assert.equal(Torogoz.getDistrict('06-23-14').name, 'San Salvador');
    assert.equal(Torogoz.getDistricts('06-23').length, 5);
    assert.equal(Torogoz.getLegacyMunicipalities('06').length, 19);
    assert.equal(Torogoz.getDistrict('99-99-99'), null);
    assert.throws(() => Torogoz.getCurrentMunicipalities('99'));
    assert.throws(() => Torogoz.getDistricts('06'));
});

test('returned data cannot mutate the catalog', () => {
    const municipalities = Torogoz.getCurrentMunicipalities('06');
    municipalities[0].districts[0].name = 'changed';
    assert.notEqual(Torogoz.getCurrentMunicipalities('06')[0].districts[0].name, 'changed');
});

test('historical names are spelled correctly', () => {
    const names = Torogoz.getLegacyMunicipalities('04').map(item => item.name);
    assert.ok(names.includes('Dulce Nombre de María'));
    assert.ok(names.includes('Nombre de Jesús'));
});

test('1.x municipality API retains the historical response', () => {
    const old = Torogoz.getMunicipalities('06');
    assert.equal(old.length, 19);
    assert.deepEqual(old, Torogoz.getLegacyMunicipalities('06'));
    assert.match(old[0].id, /^\d{4}$/);
    assert.ok('postalCode' in old[0]);
    assert.equal(Torogoz.getCurrentMunicipalities('06').length, 5);
    old[0].name = 'modified';
    assert.notEqual(Torogoz.getMunicipalities('06')[0].name, 'modified');
    assert.throws(() => Torogoz.getMunicipalities('99'));
});
