import { build } from 'esbuild';
import { transformSync } from '@babel/core';
import presetEnv from '@babel/preset-env';
import { mkdir, writeFile, copyFile } from 'node:fs/promises';

await mkdir('dist', { recursive: true });
const common = { entryPoints: ['index.js'], bundle: true, platform: 'neutral', target: 'es2018', write: false, legalComments: 'none' };
for (const [format, file] of [['esm', 'torogoz.js'], ['cjs', 'torogoz.cjs']]) {
    const result = await build({ ...common, format });
    await writeFile('dist/' + file, result.outputFiles[0].text);
}
const result = await build({ ...common, format: 'iife', globalName: 'TorogozBundle' });
const legacy = transformSync(result.outputFiles[0].text, {
    babelrc: false, configFile: false, sourceType: 'script',
    presets: [[presetEnv, { targets: { ie: '11' }, modules: false, useBuiltIns: false }]],
    comments: false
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
