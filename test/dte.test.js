import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
    DTE_CATALOG_METADATA, listDteCatalogs, getDteCatalog,
    findDteEntries, validateDteCatalogFields
} from 'torogoz/dte';

test('DTE catalogs retain codes, scopes and consultation date', () => {
    assert.equal(DTE_CATALOG_METADATA.consultedAt, '2026-12-16');
    assert.equal(listDteCatalogs().length, 33);
    assert.equal(findDteEntries('CAT-002', '01')[0].valor, 'Factura');
    assert.equal(findDteEntries('CAT-017', '01')[0].valor, 'Billetes y monedas');
    assert.equal(findDteEntries('CAT-019', '01111').length, 1);
    assert.equal(findDteEntries('CAT-008', '01', { department: '02' })[0].valor, 'CANDELARIA DE LA FRONTERA');
    assert.equal(findDteEntries('CAT-015', '20', { section: 1 }).length, 1);
    const catalog = getDteCatalog('CAT-002');
    catalog.entries[0].valor = 'changed';
    assert.notEqual(getDteCatalog('CAT-002').entries[0].valor, 'changed');
    assert.throws(() => getDteCatalog('CAT-999'));
});

test('checks present fields using the DTE type and department', () => {
    const document = {
        identificacion: { tipoDte: '01', ambiente: '00', tipoModelo: 1, tipoOperacion: 1 },
        emisor: { codActividad: '01111', direccion: { departamento: '01', municipio: '13', distrito: '03' } },
        cuerpoDocumento: [{ tipoItem: 1, uniMedida: 1 }],
        resumen: { condicionOperacion: 1, pagos: [{ codigo: '01', plazo: '01' }] }
    };
    assert.deepEqual(validateDteCatalogFields(document), { valid: true, issues: [] });
    document.emisor.direccion.municipio = '99';
    document.resumen.pagos[0].codigo = 'XX';
    document.cuerpoDocumento[0].uniMedida = '1';
    const result = validateDteCatalogFields(document);
    assert.equal(result.valid, false);
    assert.deepEqual(result.issues.map(x => x.path).sort(), [
        'cuerpoDocumento[0].uniMedida', 'emisor.direccion.municipio', 'resumen.pagos[0].codigo'
    ].sort());
    assert.equal(validateDteCatalogFields({ identificacion: { tipoDte: '99' } }).issues[0].code, 'UNSUPPORTED_DTE');
    assert.equal(validateDteCatalogFields(null).valid, false);
});

test('DTE CommonJS exports work', () => {
    const require = createRequire(import.meta.url);
    assert.equal(require('torogoz/dte').listDteCatalogs().length, 33);
});

test('rejects a district belonging to another municipality in the same department', () => {
    const result = validateDteCatalogFields({
        identificacion: { tipoDte: '01' },
        emisor: { direccion: { departamento: '01', municipio: '13', distrito: '01' } }
    });
    assert.deepEqual(result.issues, [{
        path: 'emisor.direccion.distrito', code: 'INCONSISTENT_TERRITORY', catalog: 'CAT-008'
    }]);
});

test('rejects malformed catalog paths while preserving schema-nullable fields', () => {
    const result = validateDteCatalogFields({
        identificacion: { tipoDte: '01', ambiente: null, tipoContingencia: null },
        cuerpoDocumento: 'incorrecto',
        resumen: { pagos: [null] }
    });
    assert.equal(result.valid, false);
    assert.deepEqual(result.issues.map(({ path, code }) => [path, code]).sort(), [
        ['identificacion.ambiente', 'INVALID_NULL'],
        ['cuerpoDocumento', 'INVALID_STRUCTURE'],
        ['resumen.pagos[0]', 'INVALID_NULL']
    ].sort());
    assert.equal(validateDteCatalogFields({
        identificacion: { tipoDte: '01', tipoContingencia: null },
        cuerpoDocumento: [{ codTributo: null, tributos: null }]
    }).valid, true);
});
