import departments from '../assets/json/departments-packed.json' with { type: 'json' };
import territory from '../assets/json/territory-packed.json' with { type: 'json' };

// Packed rows are expanded only when a caller requests the corresponding catalog.
let current;
let municipalities;
let districts;
let legacy;

function currentIndexes() {
    if (current) return;
    current = Object.create(null);
    municipalities = Object.create(null);
    districts = Object.create(null);
    for (const [departmentId, rows] of territory) {
        current[departmentId] = rows.map(([code, name, entries]) => {
            const id = departmentId + '-' + code;
            const children = entries.map(([districtCode, districtName]) => {
                const district = {
                    id: id + '-' + districtCode, code: districtCode, name: districtName,
                    municipalityId: id, departmentId, legacyId: departmentId + districtCode
                };
                districts[district.id] = district;
                return district;
            });
            const municipality = { id, code, name, departmentId, districts: children };
            municipalities[id] = municipality;
            return municipality;
        });
    }
}

function legacyIndexes() {
    if (legacy) return;
    legacy = Object.create(null);
    for (const [departmentId, rows] of territory) {
        const cities = [];
        for (const [, , entries] of rows) {
            for (const [code, name, cantons, postalCode] of entries) {
                cities.push({ id: departmentId + code, name, cantons, postalCode });
            }
        }
        cities.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
        legacy[departmentId] = cities;
    }
}

// Return copies so callers cannot mutate cached catalog entries.
function copy(value) {
    return JSON.parse(JSON.stringify(value));
}

function requireEntry(index, id, kind) {
    const entry = index[id];
    if (!entry || typeof id !== 'string') throw new Error('The ' + kind + ' code sent is invalid');
    return entry;
}

export function getDepartments() {
    return departments.map(({ id, name, departmentalCapital, ISO, expansion }) =>
        ({ id, name, departmentalCapital, ISO, expansion })
    );
}

export function getCurrentMunicipalities(departmentId) {
    currentIndexes();
    return copy(requireEntry(current, departmentId, 'department'));
}

export function getDistricts(municipalityId) {
    currentIndexes();
    return copy(requireEntry(municipalities, municipalityId, 'municipality').districts);
}

export function getDistrict(districtId) {
    currentIndexes();
    const district = districts[districtId];
    return district && district.id === districtId ? copy(district) : null;
}

export function getLegacyMunicipalities(departmentId) {
    legacyIndexes();
    return copy(requireEntry(legacy, departmentId, 'department'));
}

// API histórica de la versión 1.x.
export function getMunicipalities(departmentId) {
    return getLegacyMunicipalities(departmentId);
}
