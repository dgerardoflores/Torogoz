import departments from '../assets/json/territory.json' with { type: 'json' };
import legacyDepartments from '../assets/json/elsalvador.json' with { type: 'json' };

function indexById(items) {
    const index = Object.create(null);
    for (const item of items) index[item.id] = item;
    return index;
}

const departmentIndex = indexById(departments);
const municipalityIndex = Object.create(null);
const districtIndex = Object.create(null);

departments.forEach(department => {
    department.municipalities.forEach(municipality => {
        municipalityIndex[municipality.id] = municipality;
        municipality.districts.forEach(district => {
            districtIndex[district.id] = district;
        });
    });
});
const legacyIndex = indexById(legacyDepartments);

// Catalog entries contain only JSON values. Return copies to protect the catalog.
function copy(value) {
    return JSON.parse(JSON.stringify(value));
}

function requireEntry(index, id, kind) {
    const entry = index[id];
    if (!entry || entry.id !== id) throw new Error('The ' + kind + ' code sent is invalid');
    return entry;
}

export function getDepartments() {
    return departments.map(({ id, name, departmentalCapital, ISO, expansion }) =>
        ({ id, name, departmentalCapital, ISO, expansion })
    );
}

export function getCurrentMunicipalities(departmentId) {
    return copy(requireEntry(departmentIndex, departmentId, 'department').municipalities);
}

export function getDistricts(municipalityId) {
    return copy(requireEntry(municipalityIndex, municipalityId, 'municipality').districts);
}

export function getDistrict(districtId) {
    const district = districtIndex[districtId];
    return district && district.id === districtId ? copy(district) : null;
}

export function getLegacyMunicipalities(departmentId) {
    return copy(requireEntry(legacyIndex, departmentId, 'department').cities);
}

// API histórica de la versión 1.x.
export function getMunicipalities(departmentId) {
    return getLegacyMunicipalities(departmentId);
}
