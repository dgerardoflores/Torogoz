import catalogs from '../assets/dte/catalogs.json' with { type: 'json' };
import territoryMap from '../assets/dte/territory-map.json' with { type: 'json' };
import rules from '../assets/dte/rules.json' with { type: 'json' };

export const DTE_CATALOG_METADATA = Object.freeze({
    consultedAt: '2026-12-16',
    source: 'https://www.mh.gob.sv/facturacion-electronica/',
    transcription: 'https://github.com/xaviigna/openfactura/tree/9a01e80d7497f0016ab812553906fc2aa607ab0a/packages/dte/src'
});

function catalog(id) {
    if (typeof id !== 'string' || !Object.prototype.hasOwnProperty.call(catalogs, id)) {
        throw new Error('Catálogo DTE desconocido: ' + id);
    }
    return catalogs[id];
}

export function listDteCatalogs() {
    return Object.keys(catalogs).map(id => ({
        id, name: catalogs[id].nombre, count: catalogs[id].valores.length
    }));
}

export function getDteCatalog(id) {
    const entry = catalog(id);
    return { id: entry.id, name: entry.nombre, entries: entry.valores.map(item => ({ ...item })) };
}

// Codes are strings. Territorial codes may repeat across departments.
export function findDteEntries(id, code, scope) {
    if (typeof code !== 'string') return [];
    return catalog(id).valores.filter(item =>
        item.codigo === code &&
        (!scope || scope.department === undefined || item.departamento === scope.department) &&
        (!scope || scope.section === undefined || item.seccion === scope.section)
    ).map(item => ({ ...item }));
}

function walk(value, path, index, display, visit, parent) {
    if (value === undefined || value === null) return;
    if (index === path.length) {
        visit(value, display, parent);
        return;
    }
    const segment = path[index];
    const array = segment.slice(-2) === '[]';
    const key = array ? segment.slice(0, -2) : segment;
    const child = value[key];
    const next = display ? display + '.' + key : key;
    if (array) {
        if (Array.isArray(child)) child.forEach((item, i) =>
            walk(item, path, index + 1, next + '[' + i + ']', visit, value));
    } else {
        walk(child, path, index + 1, next, visit, value);
    }
}

// Checks catalog membership of present fields only. This is not JSON Schema validation.
export function validateDteCatalogFields(document) {
    const type = document && document.identificacion && document.identificacion.tipoDte;
    if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(rules, type)) {
        return { valid: false, issues: [{ path: 'identificacion.tipoDte', code: 'UNSUPPORTED_DTE', catalog: 'CAT-002' }] };
    }
    const issues = [];
    for (const field of rules[type].fields) {
        walk(document, field.path, 0, '', (value, path, parent) => {
            const entries = catalogs[field.catalog].valores;
            const correctType = field.number ? Number.isInteger(value) : typeof value === 'string';
            const department = (field.catalog === 'CAT-008' || field.catalog === 'CAT-013')
                && parent && typeof parent.departamento === 'string' ? parent.departamento : undefined;
            const found = correctType && entries.some(item =>
                (field.number ? /^[0-9]+$/.test(item.codigo) && Number(item.codigo) === value : item.codigo === value) &&
                (department === undefined || item.departamento === department)
            );
            if (!found) {
                issues.push({ path, code: 'INVALID_CATALOG_CODE', catalog: field.catalog });
            } else if (field.catalog === 'CAT-008' && parent &&
                typeof parent.departamento === 'string' && typeof parent.municipio === 'string' &&
                catalogs['CAT-013'].valores.some(item => item.departamento === parent.departamento && item.codigo === parent.municipio) &&
                territoryMap[parent.departamento + '-' + value] !== parent.municipio) {
                issues.push({ path, code: 'INCONSISTENT_TERRITORY', catalog: field.catalog });
            }
        });
    }
    return { valid: issues.length === 0, issues };
}
