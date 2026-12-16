import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { Torogoz, TypeDocuments } from 'torogoz';

test('ES modules and CommonJS expose the same API', () => {
    const require = createRequire(import.meta.url);
    const cjs = require('torogoz');
    assert.equal(Torogoz.getDepartments().length, 14);
    assert.equal(cjs.Torogoz.getDistrict('06-23-14').name, 'San Salvador');
    assert.equal(cjs.TypeDocuments.DUI, TypeDocuments.DUI);
});

test('UMD works as a browser global without modern array or object APIs', () => {
    const context = vm.createContext({});
    vm.runInContext('self = this; Array.prototype.find = undefined; Array.prototype.flatMap = undefined; Array.prototype.includes = undefined; String.prototype.includes = undefined; String.prototype.startsWith = undefined; Object.assign = undefined; this.structuredClone = undefined; this.Symbol = undefined;', context);
    vm.runInContext(readFileSync(new URL('../dist/torogoz.umd.js', import.meta.url), 'utf8'), context);
    assert.equal(context.TorogozLib.Torogoz.getDepartments().length, 14);
    assert.equal(context.TorogozLib.Torogoz.getDistricts('06-23').length, 5);
    assert.equal(context.TorogozLib.Torogoz.validateDocument({ typeDocument: 'DUI', document: '00160177-3' }), false);
});

test('UMD supports AMD', () => {
    let result;
    function define(deps, factory) { result = factory(); }
    define.amd = {};
    vm.runInNewContext(readFileSync(new URL('../dist/torogoz.umd.js', import.meta.url), 'utf8'), { define });
    assert.equal(result.Torogoz.getCurrentMunicipalities('06').length, 5);
});

test('NIT accepts both separators and compact input without throwing', () => {
    const validate = document => Torogoz.validateDocument({ typeDocument: TypeDocuments.NIT, document });
    assert.equal(validate('06142902090000'), validate('0614-290209-000-0'));
});
