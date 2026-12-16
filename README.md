<div align="center">
  <img src="https://raw.githubusercontent.com/dgerardoflores/Torogoz/master/.github/torogoz.png" width="120" alt="Torogoz">
  <h1>Torogoz</h1>
  <a href="https://www.npmjs.com/package/torogoz"><img src="https://img.shields.io/npm/v/torogoz" alt="npm"></a>
</div>

Utilidades de El Salvador para JavaScript y TypeScript.

El Salvador utilities for JavaScript and TypeScript, including DUI, NIT, NRC, DTE, phone numbers and holidays.

## Instalación

```bash
npm install torogoz
```

## Documentos

```js
import { Torogoz, TypeDocuments } from 'torogoz';

Torogoz.validateDocument({
  typeDocument: TypeDocuments.DUI,
  document: '00016297-5'
}); // true
```

Tipos disponibles: `DUI`, `NIT`, `NRC` y `LICENCIA`.

```js
Torogoz.normalizeDui('000162975'); // '00016297-5'
Torogoz.calculateDuiCheckDigit('00016297'); // '5'
Torogoz.inspectNit('06140507071048');
Torogoz.normalizeNit('06140507071048'); // '0614-050707-104-8'
Torogoz.calculateNitCheckDigit('0614-050707-104'); // '8'

Torogoz.validateNrcFormat('177368-2'); // true
Torogoz.normalizeNrc('1773682'); // '177368-2'
Torogoz.compactNrc('177368-2'); // '1773682'

Torogoz.validateLicense('00016297-5'); // true
Torogoz.inspectLicense('00016297-6');
Torogoz.normalizeLicenseControl('000123'); // '123'
```

La validación es local. El NRC solo se comprueba por formato. La licencia usa la validación del DUI o NIT. No se consulta la vigencia ni el registro oficial.

## División territorial

```js
Torogoz.getDepartments();
Torogoz.getCurrentMunicipalities('06');
Torogoz.getDistricts('06-23');
Torogoz.getDistrict('06-23-14'); // San Salvador
```

Los ID son cadenas. La división actual incluye 14 departamentos, 44 municipios y 262 distritos.

`getMunicipalities` y `getLegacyMunicipalities` conservan el catálogo histórico y están marcados como obsoletos. Para la división actual usa `getCurrentMunicipalities`.

## Otros entornos

CommonJS

```js
const { Torogoz } = require('torogoz');
```

En el navegador, carga el bundle UMD desde unpkg.

```html
<script src="https://unpkg.com/torogoz@2.0.0/dist/torogoz.umd.js"></script>
<script>
  console.log(TorogozLib.Torogoz.getDepartments());
</script>
```

También puedes importar el paquete en React, Angular y Vue.

## Desarrollo

```bash
npm install
npm test
npm run build
```

## Fuentes

- [Decreto Legislativo 762](https://www.diariooficial.gob.sv/seleccion/31037#page=13)
- [Catálogos territoriales](https://documentacion.digifact.com/sv/catalogos/municipios_departamentos_2024)
- [Manual de Hacienda](https://www.transparenciafiscal.gob.sv/downloads/pdf/700-DGII-MN-2023-002.pdf)
- [Sertracen](https://portal.sertracen.com.sv/consultalicweb)

Licencia ISC.

## Publicación

Cada push a `main` ejecuta las pruebas y publica en npm mediante Trusted Publishing. Si la versión de `package.json` ya está publicada, el workflow incrementa el parche respecto a `latest` durante la publicación. El cambio de versión se realiza en el entorno de CI.

Trabaja en `dev` y abre un pull request hacia `main`.

## Importaciones individuales

Puedes importar funciones directamente para incluir solo el módulo que necesitas.

```js
import { validateDui } from 'torogoz/dui';
import { inspectNit } from 'torogoz/nit';
import { getDistrict } from 'torogoz/territory';

validateDui('00016297-5'); // true
```

También están disponibles `torogoz/nrc` y `torogoz/license`. Las funciones se exportan desde `torogoz` y la clase `Torogoz` sigue disponible.

## Tamaño

Los módulos ESM se distribuyen minificados y sin dependencias de ejecución. Tamaños de los archivos de `dist` en bytes, con Gzip nivel 9 y Brotli calidad 11.

<!-- bundle-size:start -->
| ESM | Minificado | Gzip | Brotli |
| --- | ---: | ---: | ---: |
| `holidays` | 3181 B | 1477 B | 1330 B |
| `phone` | 999 B | 529 B | 458 B |
| `dui` | 830 B | 438 B | 380 B |
| `nit` | 2258 B | 954 B | 842 B |
| `nrc` | 485 B | 310 B | 251 B |
| `license` | 2408 B | 965 B | 848 B |
| `documents` | 3261 B | 1273 B | 1130 B |
| `dte` | 135388 B | 26372 B | 22203 B |
| `territory` | 50847 B | 7749 B | 6125 B |
| `torogoz` | 60693 B | 11541 B | 9221 B |
<!-- bundle-size:end -->

Para medirlos o generar archivos comprimidos para un servidor estático:

```bash
npm run build
npm run size
npm run compress
```

Los archivos `.gz` y `.br` se generan en `compressed/`. La compresión HTTP debe habilitarse en el servidor o CDN.

## Diagnóstico de documentos

```js
import { inspectDui, formatDui, createDuiFixture } from 'torogoz/dui';
import { inspectDocument } from 'torogoz/documents';

inspectDui('00016297-6');
// { valid: false, kind: 'dui', normalized: '00016297-6',
//   reason: 'INVALID_CHECK_DIGIT', expectedCheckDigit: '5' }

formatDui('000162975'); // '00016297-5'
createDuiFixture('00016297'); // '00016297-5'

inspectDocument({ typeDocument: 'NRC', document: '177368-2' });
// verification: 'format'
```

`inspectDocument` devuelve el tipo, resultado, motivo y nivel de comprobación. DUI, NIT y licencia comprueban el dígito localmente. NRC comprueba únicamente el formato.

`createDuiFixture` y `createNitFixture` generan valores de prueba a partir de una base explícita. Pueden coincidir con documentos reales; úsalos solo en pruebas.

## Catálogos DTE

```js
import {
  getDteCatalog, findDteEntries, validateDteCatalogFields,
  DTE_CATALOG_METADATA
} from 'torogoz/dte';

getDteCatalog('CAT-002'); // tipos de documento y evento
findDteEntries('CAT-017', '01'); // forma de pago
findDteEntries('CAT-013', '13', { department: '01' }); // municipio
validateDteCatalogFields({
  identificacion: { tipoDte: '01', ambiente: '00' }
}); // { valid: true, issues: [] }
```

Incluye CAT-001 a CAT-033, con actividades económicas en CAT-019. Los códigos son cadenas y conservan sus ceros iniciales. Los códigos territoriales se consultan con el departamento.

La validación comprueba códigos presentes en campos reconocidos para el tipo de DTE. No verifica campos obligatorios, totales, firma ni aceptación por Hacienda. Para eso se requiere el esquema y las reglas aplicables al documento completo.

Consulta realizada el **16/12/2026**. Hacienda no permitió descargar el Excel directamente desde este entorno. Los datos proceden de la [transcripción de Open Factura](https://github.com/xaviigna/openfactura/tree/9a01e80d7497f0016ab812553906fc2aa607ab0a/packages/dte/src/catalogs), publicada bajo MIT. Consulta la [documentación de Hacienda](https://www.mh.gob.sv/facturacion-electronica/) antes de emitir. La fecha indica la consulta de Torogoz, no una fecha de actualización certificada por Hacienda.

Para regenerar los datos de la revisión fijada, ejecuta `python3 scripts/import-dte-catalogs.py`. La licencia de la transcripción se incluye en `dist/THIRD_PARTY_NOTICES.txt`.

## Teléfonos salvadoreños

```js
import { validatePhone, formatPhone, inspectPhone } from 'torogoz/phone';

validatePhone('78901234'); // true
formatPhone('78901234'); // '7890-1234'
formatPhone('78901234', 'international'); // '+503 7890 1234'
formatPhone('78901234', 'e164'); // '+50378901234'
inspectPhone('22223333').type; // 'fixed'
```

Acepta números nacionales de ocho cifras y el prefijo 503 en formatos habituales. Los fijos empiezan con 2 seguido de 1–9 y los móviles con 5, 6 o 7. `getPhoneType` devuelve `fixed`, `mobile` o `null`. Los formatos inválidos devuelven `null` al formatear. No comprueba si una línea está activa ni identifica al operador.

Fuente consultada el 16/12/2026, [Plan de Numeración Nacional de SIGET](https://www.siget.gob.sv/plan-de-numeracion-nacional-t-0648-2025/), secciones 4.1.3–4.1.5. No incluye números cortos ni servicios especiales.

## Calendario de asuetos

```js
import { getHolidays, isHoliday } from 'torogoz/holidays';

getHolidays(2027); // Asuetos nacionales
isHoliday('2027-12-25'); // true
isHoliday('2027-08-03', { locality: 'san-salvador' }); // true
```

El calendario base sigue el artículo 190 del Código de Trabajo y los decretos del Día de la Madre y del Padre. Jueves, viernes y sábado de Semana Santa se calculan a partir de la Pascua gregoriana. Las fechas se devuelven como `YYYY-MM-DD`, sin depender de la zona horaria. No se trasladan automáticamente al lunes.

Los días 3 y 5 de agosto corresponden a la ciudad de San Salvador. Para otras localidades, el día principal de la festividad depende de la costumbre local. Usa `additionalHolidays` para fechas locales verificadas o decretos excepcionales, indicando fecha, tipo y fuente. Los datos de ejemplo siguientes son ficticios.

```js
getHolidays(2027, {
  locality: 'mi-localidad',
  additionalHolidays: [{
    date: '2027-07-12',
    name: 'Fiesta local de ejemplo',
    type: 'local',
    locality: 'mi-localidad',
    source: 'Referencia municipal verificada'
  }, {
    date: '2027-07-13',
    name: 'Asueto excepcional de ejemplo',
    type: 'exceptional',
    source: 'Referencia del decreto'
  }]
});
```

Cada resultado incluye `type`, `scope`, `locality` y `source`. Un asueto excepcional con `locality` solo se incluye en esa localidad. Se incluyen las licencias excepcionales del 26/12/2022 y 02/01/2023 del [Decreto 613](https://www.diariooficial.gob.sv/seleccion/30911#page=15). Para otros asuetos excepcionales, revisa el decreto y su alcance antes de incorporarlos manualmente. La función devuelve `false` para fechas inválidas. Admite años de 1583 a 4099 para el cálculo, aplicando las reglas actuales como proyección.

El calendario base está orientado al régimen del sector privado. El sector público tiene reglas propias de asuetos y vacaciones, incluidas las de fin de año. Consulta la normativa aplicable antes de usarlo para nómina.

Fuentes consultadas el **16/12/2026** — [Código de Trabajo, art. 190](https://www.asamblea.gob.sv/sites/default/files/documents/decretos/A740402C-BD65-41DF-894A-0B72A3106F35.pdf), [Día de la Madre](https://www.asamblea.gob.sv/leyes-y-decretos/view/2754), [Día del Padre](https://www.asamblea.gob.sv/leyes-y-decretos/view/1290) y [Ley de Asuetos de Empleados Públicos](https://www.asamblea.gob.sv/leyes-y-decretos/view/2147).

## Fuentes y verificación

Consulta el [registro de fuentes y alcance](docs/data-sources.md) para conocer la fecha, las comparaciones realizadas y las limitaciones de cada catálogo. Los cantones y códigos postales históricos requieren verificación adicional para usos oficiales.

## Asistentes de desarrollo

Consulta la [guía de uso](./skills/torogoz/SKILL.md) y el [índice de documentación](./llms.txt) para ejemplos y límites de validación.
