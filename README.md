<div align="center">
  <img src="https://raw.githubusercontent.com/dgerardoflores/Torogoz/master/.github/torogoz.png" width="120" alt="Torogoz">
  <h1>Torogoz</h1>
  <a href="https://www.npmjs.com/package/torogoz"><img src="https://img.shields.io/npm/v/torogoz" alt="npm"></a>
</div>

Utilidades de El Salvador para JavaScript y TypeScript.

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
