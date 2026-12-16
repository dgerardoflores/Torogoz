import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const expectedIds = Array.from({ length: 33 }, (_, i) => 'CAT-' + String(i + 1).padStart(3, '0'));

function indexCatalog(catalog, id) {
    if (!catalog || !Array.isArray(catalog.valores)) throw new Error('Invalid catalog: ' + id);
    const entries = new Map();
    for (const row of catalog.valores) {
        if (!row || typeof row.codigo !== 'string' || typeof row.valor !== 'string' ||
            (row.departamento !== undefined && typeof row.departamento !== 'string') ||
            (row.seccion !== undefined && typeof row.seccion !== 'number')) {
            throw new Error('Invalid entry in ' + id);
        }
        const key = JSON.stringify([row.codigo, row.departamento ?? null, row.seccion ?? null]);
        if (entries.has(key)) throw new Error('Duplicate key in ' + id + ': ' + key);
        entries.set(key, row.valor.trim().replace(/\s+/g, ' '));
    }
    return entries;
}

// Reference must be a reviewed export of the official workbook in the same JSON format.
export function compareCatalogs(local, reference) {
    const differences = [];
    for (const id of expectedIds) {
        if (!local[id] || !reference[id]) {
            differences.push({ catalog: id, kind: !reference[id] ? 'MISSING_REFERENCE_CATALOG' : 'MISSING_LOCAL_CATALOG' });
            continue;
        }
        const a = indexCatalog(local[id], id), b = indexCatalog(reference[id], id);
        for (const [key, label] of b) {
            if (!a.has(key)) differences.push({ catalog: id, key: JSON.parse(key), kind: 'MISSING_LOCAL_ENTRY' });
            else if (a.get(key) !== label) differences.push({
                catalog: id, key: JSON.parse(key), kind: 'LABEL_DIFFERENCE', local: a.get(key), reference: label
            });
        }
        for (const key of a.keys()) {
            if (!b.has(key)) differences.push({ catalog: id, key: JSON.parse(key), kind: 'EXTRA_LOCAL_ENTRY' });
        }
    }
    for (const id of Object.keys(reference)) {
        if (!expectedIds.includes(id)) differences.push({ catalog: id, kind: 'UNEXPECTED_REFERENCE_CATALOG' });
    }
    return { matches: differences.length === 0, differences };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    if (!process.argv[2]) {
        console.error('Usage: node scripts/compare-dte-catalogs.mjs official-export.json');
        process.exitCode = 2;
    } else {
        try {
            const local = JSON.parse(readFileSync(new URL('../src/assets/dte/catalogs.json', import.meta.url), 'utf8'));
            const reference = JSON.parse(readFileSync(process.argv[2], 'utf8'));
            const result = compareCatalogs(local, reference);
            console.log(JSON.stringify(result, null, 2));
            if (!result.matches) process.exitCode = 1;
        } catch (error) {
            console.error(error.message);
            process.exitCode = 2;
        }
    }
}
