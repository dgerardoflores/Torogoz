import { build } from 'esbuild';
import { transformSync } from '@babel/core';
import presetEnv from '@babel/preset-env';
import { mkdir, writeFile, copyFile } from 'node:fs/promises';

// Preserve purity hints for downstream bundlers after esbuild minification.
// These calls freeze literal metadata objects only.
const annotateMetadata = code => code.replace(/Object\.freeze\(\{/g, '/* @__PURE__ */Object.freeze({');

await mkdir('dist', { recursive: true });
const common = { entryPoints: ['index.js'], bundle: true, platform: 'neutral', target: 'es2018', write: false, minify: true, legalComments: 'none' };
for (const [format, file] of [['esm', 'torogoz.js'], ['cjs', 'torogoz.cjs']]) {
    const result = await build({ ...common, format });
    await writeFile('dist/' + file, format === 'esm' ? annotateMetadata(result.outputFiles[0].text) : result.outputFiles[0].text);
}
const result = await build({ ...common, format: 'iife', globalName: 'TorogozBundle' });
const legacy = transformSync(result.outputFiles[0].text, {
    babelrc: false, configFile: false, sourceType: 'script',
    presets: [[presetEnv, { targets: { ie: '11' }, modules: false, useBuiltIns: false }]],
    comments: false, compact: true, minified: true
}).code;
const umd = `(function (root, factory) {
    if (typeof module === 'object' && module.exports) module.exports = factory();
    else if (typeof define === 'function' && define.amd) define([], factory);
    else root.TorogozLib = factory();
}(typeof self !== 'undefined' ? self : this, function () {
${legacy}
return TorogozBundle;
}));
`;
await writeFile('dist/torogoz.umd.js', umd);
await copyFile('types/index.d.ts', 'dist/torogoz.d.ts');
await copyFile('types/index.d.ts', 'dist/torogoz.d.cts');

// Each entry bundles only its own dependencies.
const modules = {
    holidays: 'HOLIDAY_SOURCES, getHolidays, isHoliday',
    phone: 'validatePhone, formatPhone, inspectPhone, getPhoneType',
    dui: 'normalizeDui, formatDui, calculateDuiCheckDigit, validateDui, inspectDui, createDuiFixture',
    nit: 'normalizeNit, calculateNitCheckDigit, inspectNit, validateNit, createNitFixture',
    nrc: 'compactNrc, normalizeNrc, validateNrcFormat, inspectNrc',
    documents: 'inspectDocument',
    license: 'inspectLicense, normalizeLicense, validateLicense, normalizeLicenseControl',
    territory: 'getDepartments, getMunicipalities, getCurrentMunicipalities, getDistricts, getDistrict, getLegacyMunicipalities'
};
for (const [name, exports] of Object.entries(modules)) {
    for (const [format, extension, declaration, reference] of [
        ['esm', 'js', 'd.ts', 'js'], ['cjs', 'cjs', 'd.cts', 'cjs']
    ]) {
        const output = await build({
            ...common, entryPoints: ['src/modules/' + name + '.js'], format
        });
        await writeFile('dist/' + name + '.' + extension, format === 'esm' ? annotateMetadata(output.outputFiles[0].text) : output.outputFiles[0].text);
        await writeFile('dist/' + name + '.' + declaration,
            'export { ' + exports + " } from './torogoz." + reference + "';\n" +
            (name === 'holidays' ? "export type { Holiday, HolidayType, HolidayOptions, AdditionalHoliday } from './torogoz." + reference + "';\n" : '') +
            (name === 'phone' ? "export type { PhoneType, PhoneFormat, PhoneInspection } from './torogoz." + reference + "';\n" : '') +
            (name === 'documents' ? "export type { InspectedDocument, DocumentInspection, DuiInspection, NrcInspection, DuiValidationReason } from './torogoz." + reference + "';\n" : ''));
    }
}

// DTE has its own declarations and stays outside the main bundle.
for (const [format, extension] of [['esm', 'js'], ['cjs', 'cjs']]) {
    const output = await build({ ...common, entryPoints: ['src/modules/dte.js'], format });
    await writeFile('dist/dte.' + extension, output.outputFiles[0].text);
}
await copyFile('types/dte.d.ts', 'dist/dte.d.ts');
await copyFile('types/dte.d.ts', 'dist/dte.d.cts');
await copyFile('licenses/openfactura-MIT.txt', 'dist/THIRD_PARTY_NOTICES.txt');
