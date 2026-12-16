import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';

test('a root DUI import excludes unrelated catalogs and metadata', async () => {
    const result = await build({
        stdin: {
            contents: "import { validateDui } from 'torogoz'; console.log(validateDui('000162975'));",
            resolveDir: process.cwd()
        },
        bundle: true, minify: true, format: 'esm', write: false
    });
    const data = result.outputFiles[0].contents;
    assert.ok(gzipSync(data, { level: 9 }).length < 1000);
    assert.doesNotMatch(result.outputFiles[0].text, /asamblea\.gob\.sv|Ahuachapán/);
});
