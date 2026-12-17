# Ejemplos de Torogoz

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

[Referencia de API](./api.md) · [React, Angular, Vue y navegador](./integration.md)
