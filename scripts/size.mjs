import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';

const names = ['holidays', 'phone', 'dui', 'nit', 'nrc', 'license', 'documents', 'dte', 'territory', 'torogoz'];
const compress = process.argv.includes('--compress');
const updateReadme = process.argv.includes('--readme');
const rows = [];
const compressData = data => ({
    gzip: gzipSync(data, { level: 9 }),
    brotli: brotliCompressSync(data, {
        params: { [constants.BROTLI_PARAM_QUALITY]: 11 }
    })
});

for (const name of names) {
    const data = await readFile('dist/' + name + '.js');
    const { gzip, brotli } = compressData(data);
    rows.push([name, data.length, gzip.length, brotli.length]);
}

const table = [
    '| ESM | Minificado | Gzip | Brotli |',
    '| --- | ---: | ---: | ---: |',
    ...rows.map(([name, raw, gzip, br]) =>
        '| `' + name + '` | ' + raw + ' B | ' + gzip + ' B | ' + br + ' B |')
].join('\n');

if (compress) {
    await mkdir('compressed', { recursive: true });
    for (const file of [...names.map(name => name + '.js'), 'torogoz.umd.js']) {
        const { gzip, brotli } = compressData(await readFile('dist/' + file));
        await writeFile('compressed/' + file + '.gz', gzip);
        await writeFile('compressed/' + file + '.br', brotli);
    }
}
if (updateReadme) {
    const readme = await readFile('README.md', 'utf8');
    const start = '<!-- bundle-size:start -->';
    const end = '<!-- bundle-size:end -->';
    const from = readme.indexOf(start);
    const to = readme.indexOf(end);
    if (from < 0 || to < from) throw new Error('Missing bundle size markers');
    await writeFile('README.md', readme.slice(0, from + start.length) + '\n' + table + '\n' + readme.slice(to));
}
console.log(table);
