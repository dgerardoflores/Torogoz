<div align="center">
  <img src="https://raw.githubusercontent.com/dgerardoflores/Torogoz/master/.github/torogoz.png" width="160" alt="Torogoz">
  <h1>Torogoz</h1>
  <p>Utilidades JavaScript y TypeScript para proyectos de El Salvador.</p>
  <p>
    <a href="https://www.npmjs.com/package/torogoz"><img src="https://img.shields.io/npm/v/torogoz" alt="Versión en npm"></a>
    <a href="https://github.com/dgerardoflores/Torogoz/issues"><img src="https://img.shields.io/github/issues/dgerardoflores/Torogoz" alt="Incidencias"></a>
    <a href="https://github.com/dgerardoflores/Torogoz"><img src="https://img.shields.io/github/stars/dgerardoflores/Torogoz" alt="Estrellas"></a>
    <a href="https://www.npmjs.com/package/torogoz"><img src="https://img.shields.io/npm/dm/torogoz" alt="Descargas mensuales"></a>
  </p>
</div>

Torogoz permite consultar la división territorial salvadoreña y comprobar el formato y dígito verificador de documentos DUI y NIT. Funciona con JavaScript, TypeScript, Angular, React, Vue y Node.js.

## Contenido

- [Instalación](#instalación)
- [Inicio rápido](#inicio-rápido)
- [División territorial](#división-territorial)
- [Validación de documentos](#validación-de-documentos)
- [Uso por proyecto](#uso-por-proyecto)
- [Tipos](#tipos)
- [Migración desde 1.x](#migración-desde-1x)
- [Desarrollo](#desarrollo)
- [Fuentes](#fuentes)

## Instalación

```bash
npm install torogoz
```

También puedes usar `yarn add torogoz` o `pnpm add torogoz`.

Esta documentación describe la versión 2.0.0 del repositorio. Para probarla antes de publicarla en npm, compila el repositorio con `npm install && npm run build` e instala su ruta desde tu aplicación:

```bash
npm install /ruta/absoluta/a/Torogoz
```

## Inicio rápido

```js
import { Torogoz } from 'torogoz';

const departments = Torogoz.getDepartments();
console.log(departments[0].name); // Ahuachapán
```

En CommonJS:

```js
const { Torogoz } = require('torogoz');
console.log(Torogoz.getDepartments());
```

## División territorial

La estructura del Decreto Legislativo 762 comprende **14 departamentos, 44 municipios y 262 distritos**. Los antiguos municipios corresponden a los distritos actuales.

```js
import { Torogoz } from 'torogoz';

const municipalities = Torogoz.getCurrentMunicipalities('06');
const districts = Torogoz.getDistricts('06-23');
const district = Torogoz.getDistrict('06-23-14');

console.log(district?.name); // San Salvador
```

| Método | Resultado |
| --- | --- |
| `getDepartments()` | Lista de departamentos |
| `getCurrentMunicipalities(departmentId)` | Municipios del departamento, con sus distritos |
| `getDistricts(municipalityId)` | Distritos del municipio |
| `getDistrict(districtId)` | Distrito o `null` si no existe |
| `getLegacyMunicipalities(departmentId)` | Registros históricos del formato 1.x |

Los ID son cadenas para conservar los ceros iniciales. Por ejemplo, `06` identifica San Salvador, `06-23` identifica San Salvador Centro y `06-23-14` identifica el distrito de San Salvador. Los códigos de municipio y distrito se interpretan dentro de su departamento y municipio, respectivamente.

Las consultas por departamento o municipio desconocidos lanzan un error. Los resultados son copias independientes del catálogo. Cada distrito incluye `legacyId` para relacionarlo con el registro histórico.

## Validación de documentos

```js
import { Torogoz, TypeDocuments } from 'torogoz';

const duiValid = Torogoz.validateDocument({
  typeDocument: TypeDocuments.DUI,
  document: '00000000-0'
});

const nitValid = Torogoz.validateDocument({
  typeDocument: TypeDocuments.NIT,
  document: '0614-010101-000-1'
});

console.log(duiValid, nitValid); // true, true
```

El DUI admite `########-#` o nueve dígitos sin guion. El NIT admite `####-######-###-#`, 14 dígitos sin guiones o un DUI homologado de 9 dígitos con o sin guion. Un formato o dígito verificador inválido devuelve `false`. Un tipo de documento desconocido o un parámetro obligatorio ausente lanza un error.

Estas comprobaciones son locales. No consultan registros oficiales ni acreditan la identidad o inscripción tributaria de una persona.

## Uso por proyecto

### Angular

```ts
import { Component } from '@angular/core';
import { Torogoz } from 'torogoz';

@Component({
  selector: 'app-departments',
  standalone: true,
  template: '@for (d of departments; track d.id) { <p>{{ d.name }}</p> }'
})
export class DepartmentsComponent {
  readonly departments = Torogoz.getDepartments();
}
```

### React

```tsx
import { Torogoz } from 'torogoz';

export function Departments() {
  return (
    <ul>
      {Torogoz.getDepartments().map(d => <li key={d.id}>{d.name}</li>)}
    </ul>
  );
}
```

### Vue

```vue
<script setup lang="ts">
import { Torogoz } from 'torogoz';

const departments = Torogoz.getDepartments();
</script>

<template>
  <ul>
    <li v-for="d in departments" :key="d.id">{{ d.name }}</li>
  </ul>
</template>
```

### JavaScript en el navegador

Para usar una etiqueta `script`, sirve el archivo `dist/torogoz.umd.js` generado por la compilación:

```html
<script src="./dist/torogoz.umd.js"></script>
<script>
  var departments = TorogozLib.Torogoz.getDepartments();
  console.log(departments);
</script>
```

También puedes importar ESM desde un servidor web:

```html
<script type="module">
  import { Torogoz } from './dist/torogoz.js';
  console.log(Torogoz.getDepartments());
</script>
```

La distribución incluye ESM, CommonJS y UMD con sintaxis ES5. El módulo ESM requiere soporte ES2018. La compatibilidad de cada aplicación también depende de su framework y navegador.

## Tipos

```ts
import { Torogoz, TypeDocuments, type District, type DocumentValidationInput } from 'torogoz';

const input: DocumentValidationInput = {
  typeDocument: TypeDocuments.DUI,
  document: '00000000-0'
};
const valid: boolean = Torogoz.validateDocument(input);
const district: District | null = Torogoz.getDistrict('06-23-14');
```

El paquete exporta `Department`, `Municipality`, `District`, `LegacyMunicipality`, `DocumentType` y `DocumentValidationInput` como tipos. JavaScript también puede usar JSDoc con `import('torogoz').District` y `checkJs`.

## Compatibilidad y migración desde 1.x

`getMunicipalities('06')` conserva la respuesta histórica de 1.x, con 19 registros de ciudades que hoy corresponden a distritos. Está marcado como obsoleto (`@deprecated`) y seguirá disponible. También se conserva `getLegacyMunicipalities` como alias obsoleto.

Para adoptar la división vigente usa `getCurrentMunicipalities('06')`, que devuelve cinco municipios con sus distritos. Los identificadores y la estructura de cada registro son diferentes. Revisa los datos guardados antes de migrar.

`getDepartments()`, `validateDocument()`, `TypeDocuments.DUI` y `TypeDocuments.NIT` siguen disponibles. Las validaciones actuales corrigen comprobaciones y admiten formatos adicionales, por lo que algunos resultados inválidos anteriores pueden cambiar.

Los códigos postales y datos de cantones solo se conservan en el catálogo histórico y no se han actualizado.

## Desarrollo

Requiere Node.js 18.20 o superior.

```bash
npm install
npm run build
npm test
```

La compilación genera los archivos de `dist/`. Las pruebas comprueban la API, las distribuciones y los tipos. Para comprobar solo TypeScript después de compilar, ejecuta `npm run typecheck`.

El paquete declara licencia ISC en `package.json`. Reporta problemas en [GitHub Issues](https://github.com/dgerardoflores/Torogoz/issues).

## Fuentes

- [Decreto Legislativo 762, artículo 1, Diario Oficial del 14 de junio de 2023](https://www.diariooficial.gob.sv/seleccion/31037#page=13).
- [Catálogo de departamentos y municipios](https://documentacion.digifact.com/sv/catalogos/municipios_departamentos_2024) y [catálogo de distritos](https://documentacion.digifact.com/sv/catalogos/distritos_2024), usados para los nombres y códigos.

Los ID compuestos de la API unen segmentos del catálogo con guiones. Para facturación electrónica, adapta los campos al formato exigido por la versión vigente del esquema de Hacienda.

### Verificación avanzada de DUI

```js
import { Torogoz, TypeDocuments } from 'torogoz';

Torogoz.normalizeDui('000162975'); // '00016297-5'
Torogoz.calculateDuiCheckDigit('00016297'); // '5'
Torogoz.validateDocument({ typeDocument: TypeDocuments.DUI, document: '000162975' }); // true
```

Se admiten nueve dígitos ASCII, con o sin el guion estándar. Se eliminan espacios exteriores y se conservan los ceros iniciales. `normalizeDui` comprueba el formato y devuelve `null` si es inválido. Para comprobar también el dígito, usa `validateDocument`. `calculateDuiCheckDigit` recibe ocho dígitos y devuelve el verificador como cadena o `null`.

La suma ponderada usa pesos de 9 a 2 y módulo 10. El ejemplo de [la Universidad de El Salvador](https://repositorio.ues.edu.sv/bitstreams/f0a3ccc4-35cc-4e80-a0d3-dcf81ada06cf/download#page=124) describe el cálculo. La [norma técnica del BCR](https://www.bcr.gob.sv/regulaciones/upload/NRP-41.pdf?v=1695786732#page=66) muestra el DUI sin guion.

La validación matemática no confirma la existencia, titularidad o vigencia del documento.

### Verificación avanzada de NIT

```ts
import { Torogoz, type NitInspection } from 'torogoz';

const result: NitInspection = Torogoz.inspectNit('06140507071040');
// valid: false, kind: 'nit', reason: 'INVALID_CHECK_DIGIT',
// expectedCheckDigit: '8', normalized: '0614-050707-104-0'

Torogoz.normalizeNit('06140507071048'); // '0614-050707-104-8'
Torogoz.calculateNitCheckDigit('0614-050707-104'); // '8'
```

`inspectNit` distingue el DUI homologado (`kind: 'dui'`) del NIT de 14 dígitos (`kind: 'nit'`). `reason` puede ser `INVALID_FORMAT`, `INVALID_MUNICIPALITY`, `INVALID_DATE`, `INVALID_CHECK_DIGIT` o `null` si pasa las comprobaciones. El verificador esperado se devuelve cuando se puede calcular después de las comprobaciones previas.

`normalizeNit` solo da formato. `calculateNitCheckDigit` recibe una base de 13 dígitos, compacta o con separadores 4-6-3, y devuelve una cadena o `null` si el formato es inválido. El cálculo usa la variante histórica para correlativos hasta 100 y la variante de pesos cíclicos para valores mayores.

El código municipal y la fecha se comprueban localmente. Para años de dos dígitos se usa una interpretación aproximada del siglo. Los códigos que comienzan con 9 se admiten sin consultar un catálogo de extranjeros.

La [referencia académica de la UES](https://repositorio.ues.edu.sv/bitstreams/f0a3ccc4-35cc-4e80-a0d3-dcf81ada06cf/download#page=125) y [python-stdnum](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/sv/nit.py) describen el cálculo. [Hacienda](https://transparencia.mh.gob.sv/downloads/pdf/PMHDC10917.pdf#page=2) ha considerado confidencial su procedimiento interno. Estas comprobaciones no certifican la inscripción ni consultan el registro tributario.

### Formato de NRC de El Salvador

```js
Torogoz.validateDocument({ typeDocument: TypeDocuments.NRC, document: '177368-2' }); // true
Torogoz.validateNrcFormat('061502-1'); // true
Torogoz.normalizeNrc('0615021'); // '061502-1'
Torogoz.compactNrc('061502-1'); // '0615021'
```

El formato admite de 2 a 8 dígitos ASCII, con un guion opcional antes del último. Se conservan los ceros iniciales y se recortan espacios exteriores. Los métodos de formato devuelven `null` ante entradas inválidas. En el caso de NRC, `validateDocument` comprueba únicamente el formato. No se ha podido confirmar una fórmula oficial del dígito verificador. Un resultado `true` no acredita inscripción, vigencia ni correspondencia con el NIT. Estas comprobaciones requieren consultar Hacienda. Para DTE, el campo se transmite sin guion y sin añadir ceros a la izquierda, según el [manual de Hacienda](https://www.transparenciafiscal.gob.sv/downloads/pdf/700-DGII-MN-2023-002.pdf#page=43).

### Licencia de conducir de El Salvador

```js
Torogoz.validateDocument({
  typeDocument: TypeDocuments.LICENCIA,
  document: '00016297-5'
}); // true
Torogoz.inspectLicense('00016297-6'); // valid: false, reason: 'INVALID_CHECK_DIGIT'
Torogoz.normalizeLicense('000162975'); // '00016297-5'
Torogoz.normalizeLicenseControl('000123'); // '123'
```

[Sertracen](https://portal.sertracen.com.sv/consultalicweb) indica que el NIT homologado se sustituye por el DUI y solicita un número de control separado, sin ceros iniciales. Torogoz comprueba localmente el identificador DUI o NIT histórico mediante sus validadores existentes. `inspectLicense` devuelve los mismos campos que `inspectNit`. `normalizeLicense` solo da formato. El número de control se normaliza sin comprobar su autenticidad.

Un resultado válido no acredita emisión, vigencia, categoría ni autorización para conducir. Para consultar el registro se requiere el portal de Sertracen.
