import { build } from 'esbuild';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';

const examples = {
    'DUI desde raíz': "import { validateDui } from 'torogoz'; console.log(validateDui('000162975'));",
    'DUI individual': "import { validateDui } from 'torogoz/dui'; console.log(validateDui('000162975'));",
    'Departamentos': "import { getDepartments } from 'torogoz'; console.log(getDepartments());",
    'Clase Torogoz': "import { Torogoz, TypeDocuments } from 'torogoz'; console.log(Torogoz.validateDocument({ typeDocument: TypeDocuments.DUI, document: '000162975' }));",
    'Teléfono individual': "import { validatePhone } from 'torogoz/phone'; console.log(validatePhone('78901234'));",
    'DTE individual': "import { validateDteCatalogFields } from 'torogoz/dte'; console.log(validateDteCatalogFields({ identificacion: { tipoDte: '01' } }));"
};

console.log('| Importación | Minificado | Gzip | Brotli |');
console.log('| --- | ---: | ---: | ---: |');
for (const [name, contents] of Object.entries(examples)) {
    const result = await build({
        stdin: { contents, resolveDir: process.cwd() }, bundle: true,
        minify: true, format: 'esm', write: false
    });
    const data = result.outputFiles[0].contents;
    const gzip = gzipSync(data, { level: 9 });
    const brotli = brotliCompressSync(data, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } });
    console.log('| ' + name + ' | ' + data.length + ' B | ' + gzip.length + ' B | ' + brotli.length + ' B |');
}
