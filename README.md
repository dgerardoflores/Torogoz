# Torogoz

JavaScript and TypeScript utilities for El Salvador.

Utilidades de JavaScript y TypeScript para El Salvador.

[npm](https://www.npmjs.com/package/torogoz) · [GitHub](https://github.com/dgerardoflores/torogoz)

## Installation / Instalación

```sh
pnpm add torogoz
```

## Quick Start / Inicio rápido

```js
import { validateDui, inspectDui } from 'torogoz/dui';

validateDui('00016297-5'); // true
inspectDui('00016297-6').reason; // 'INVALID_CHECK_DIGIT'
```

## Features / Funciones

- DUI, NIT, NRC and driving licence checks. / Validación de DUI, NIT, NRC y licencia de conducir.
- Departments, municipalities, districts and phone numbers. / Departamentos, municipios, distritos y teléfonos.
- DTE catalogs and holidays. / Catálogos DTE y asuetos.
- ESM, CommonJS and TypeScript subpath exports. / Subrutas ESM, CommonJS y TypeScript.

## Notes / Notas

Checks run locally. NRC validation covers format only; DTE catalog checks do not validate a complete DTE. / Las comprobaciones son locales. El NRC solo valida formato y los catálogos no validan un DTE completo.

## Documentation / Documentación

[Examples](docs/examples.md) · [API](docs/api.md) · [Frameworks](docs/integration.md) · [Data sources](docs/data-sources.md)

## Bundle size / Tamaño

<details>
<summary>Measured ESM bundles / Bundles ESM medidos</summary>

<!-- bundle-size:start -->
| ESM | Minificado | Gzip | Brotli |
| --- | ---: | ---: | ---: |
| `holidays` | 3196 B | 1491 B | 1342 B |
| `phone` | 999 B | 529 B | 458 B |
| `dui` | 830 B | 438 B | 380 B |
| `nit` | 2258 B | 954 B | 842 B |
| `nrc` | 485 B | 310 B | 251 B |
| `license` | 2408 B | 965 B | 848 B |
| `documents` | 3168 B | 1217 B | 1069 B |
| `dte` | 138165 B | 26738 B | 22577 B |
| `territory` | 12603 B | 4452 B | 3835 B |
| `torogoz` | 22447 B | 7894 B | 6894 B |
<!-- bundle-size:end -->

Run / Ejecuta `pnpm run size:readme` to update.

</details>

## Development / Desarrollo

```sh
pnpm install --frozen-lockfile
pnpm test
```

## License / Licencia

[ISC](https://opensource.org/license/isc).
