<div align="center">
  <img src="https://raw.githubusercontent.com/dgerardoflores/Torogoz/master/.github/torogoz.png" width="100" alt="Torogoz">
  <h1>Torogoz</h1>
  <a href="https://www.npmjs.com/package/torogoz"><img src="https://img.shields.io/npm/v/torogoz" alt="Versión en npm"></a>
</div>

Utilidades de El Salvador para JavaScript y TypeScript. Incluye documentos, división territorial, teléfonos, catálogos DTE y asuetos.

## Instalación

```bash
npm install torogoz
```

```js
import { validateDui, inspectDui } from 'torogoz/dui';

validateDui('00016297-5'); // true
inspectDui('00016297-6').reason; // 'INVALID_CHECK_DIGIT'
```

## Documentos

```js
import { inspectDui, formatDui } from 'torogoz/dui';
import { validateNit, inspectNit } from 'torogoz/nit';
import { validateNrcFormat, normalizeNrc } from 'torogoz/nrc';
import { validateLicense } from 'torogoz/license';
import { inspectDocument } from 'torogoz/documents';

inspectDui('00016297-6').reason; // 'INVALID_CHECK_DIGIT'
formatDui('000162975'); // '00016297-5'
validateNit('06140507071048'); // true
inspectNit('06140507071048'); // resultado y motivo
validateNrcFormat('177368-2'); // true
normalizeNrc('1773682'); // '177368-2'
validateLicense('00016297-5'); // true
inspectDocument({ typeDocument: 'NRC', document: '177368-2' }).verification; // 'format'
```

Las comprobaciones son locales. El NRC solo verifica formato y la licencia usa el identificador DUI o NIT.

## Departamentos, municipios y distritos

```js
import {
  getDepartments, getCurrentMunicipalities, getDistricts, getDistrict
} from 'torogoz/territory';

getDepartments(); // 14 departamentos
getCurrentMunicipalities('06'); // municipios del departamento
getDistricts('06-23'); // distritos del municipio
getDistrict('06-23-14')?.name; // 'San Salvador'
```

Los ID son cadenas. `getMunicipalities` conserva la API histórica y está deprecado. `getLegacyMunicipalities` también consulta el catálogo histórico.

## Teléfonos

```js
import { validatePhone, formatPhone, getPhoneType } from 'torogoz/phone';

validatePhone('+503 7890 1234'); // true
formatPhone('78901234', 'e164'); // '+50378901234'
getPhoneType('22223333'); // 'fixed'
```

## Catálogos DTE

```js
import { getDteCatalog, findDteEntries, validateDteCatalogFields } from 'torogoz/dte';

getDteCatalog('CAT-002'); // tipos de documento
findDteEntries('CAT-017', '01'); // forma de pago
validateDteCatalogFields({
  identificacion: { tipoDte: '01', ambiente: '00' }
}); // { valid: true, issues: [] }
```

Incluye CAT-001 a CAT-033. La validación revisa las rutas de catálogo presentes. Para emitir, valida también el esquema y las reglas del DTE completo.

## Asuetos

```js
import { getHolidays, isHoliday } from 'torogoz/holidays';

getHolidays(2027); // calendario base del sector privado
isHoliday('2027-12-25'); // true
isHoliday('2027-08-03', { locality: 'san-salvador' }); // true
```

Puedes añadir fechas locales o excepcionales con `additionalHolidays`. El sector público tiene reglas propias.

## Integración

Funciona con JavaScript y TypeScript. En React, Angular y Vue importa los módulos igual que en los ejemplos. Para CommonJS:

```js
const { validateDui } = require('torogoz/dui');
validateDui('00016297-5'); // true
```

La clase estática sigue disponible desde la entrada principal.

```js
import { Torogoz, TypeDocuments } from 'torogoz';

Torogoz.validateDocument({ typeDocument: TypeDocuments.DUI, document: '00016297-5' });
```

[Referencia de API](docs/api.md) · [React, Angular, Vue y navegador](docs/integration.md)

## Tamaño

Sin dependencias de ejecución. Importa el módulo que necesitas para reducir el código incluido en tu aplicación.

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

Mediciones de los archivos ESM minificados. Para medir importaciones en una aplicación de ejemplo, ejecuta `npm run size:imports` en el repositorio.

## Guías

[Documentos](docs/documents.md) · [Territorio](docs/territory.md) · [Teléfonos](docs/phone.md) · [DTE](docs/dte.md) · [Asuetos](docs/holidays.md)

[Fuentes y fechas de consulta](docs/data-sources.md) · [Desarrollo y publicación](docs/development.md) · [Guía para asistentes](skills/torogoz/SKILL.md)

Licencia ISC.
