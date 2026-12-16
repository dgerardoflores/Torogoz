import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
    getDepartments, getCurrentMunicipalities, getDistricts, getDistrict,
    getLegacyMunicipalities, getMunicipalities
} from 'torogoz/territory';

const read = name => JSON.parse(readFileSync(new URL('../src/assets/json/' + name, import.meta.url), 'utf8'));

test('packed territory preserves every current and historical API record', () => {
    const current = read('territory.json');
    const legacy = read('elsalvador.json');
    assert.deepEqual(getDepartments(), current.map(({ municipalities, ...department }) => department));
    for (const department of current) {
        assert.deepEqual(getCurrentMunicipalities(department.id), department.municipalities);
        for (const municipality of department.municipalities) {
            assert.deepEqual(getDistricts(municipality.id), municipality.districts);
            for (const district of municipality.districts) assert.deepEqual(getDistrict(district.id), district);
        }
    }
    for (const department of legacy) {
        assert.deepEqual(getLegacyMunicipalities(department.id), department.cities);
        assert.deepEqual(getMunicipalities(department.id), department.cities);
    }
    const result = getDistrict('06-23-14');
    result.name = 'changed';
    assert.equal(getDistrict('06-23-14').name, 'San Salvador');
});
