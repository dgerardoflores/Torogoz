import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => JSON.parse(readFileSync(new URL('../src/assets/' + path, import.meta.url), 'utf8'));
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

test('current, historical and DTE territorial catalogs agree', () => {
    const departments = read('json/territory.json');
    const legacy = new Map(read('json/elsalvador.json').flatMap(d => d.cities.map(c => [c.id, c])));
    const catalogs = read('dte/catalogs.json');
    const map = read('dte/territory-map.json');
    for (const department of departments) {
        for (const municipality of department.municipalities) {
            assert.ok(catalogs['CAT-013'].valores.some(c => c.departamento === department.id &&
                c.codigo === municipality.code && normalize(c.valor) === normalize(municipality.name)));
            for (const district of municipality.districts) {
                assert.equal(legacy.get(district.legacyId)?.name, district.name);
                assert.equal(map[department.id + '-' + district.code], municipality.code);
                assert.ok(catalogs['CAT-008'].valores.some(c => c.departamento === department.id && c.codigo === district.code));
            }
        }
    }
    assert.equal(legacy.size, 262);
});

test('historical postal corrections remain intact', () => {
    const cities = new Map(read('json/elsalvador.json').flatMap(d => d.cities.map(c => [c.id, c])));
    for (const [id, code] of [['0821', '01601'], ['1101', '03402'], ['1402', '03105'], ['1418', '03123']])
        assert.equal(cities.get(id).postalCode, code);
    assert.equal(cities.get('1409').name, 'Lislique');
});
