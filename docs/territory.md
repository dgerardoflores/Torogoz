# División territorial

[Inicio](../README.md)

```js
import {
  getDepartments, getCurrentMunicipalities, getDistricts, getDistrict
} from 'torogoz/territory';

const departments = getDepartments(); // 14
const municipalities = getCurrentMunicipalities('06');
const districts = getDistricts('06-23');
const sanSalvador = getDistrict('06-23-14');
console.log(sanSalvador?.name); // 'San Salvador'
```

Los ID son cadenas propias de Torogoz. Un municipio usa `departamento-municipio` y un distrito `departamento-municipio-distrito`. Los códigos fiscales se consultan por separado en [DTE](dte.md).

La división actual contiene 44 municipios y 262 distritos. `getCurrentMunicipalities` y `getDistricts` lanzan un error si el ID no existe. `getDistrict` devuelve `null` si no lo encuentra. Los resultados son copias.

## Datos históricos

`getMunicipalities('06')` conserva la respuesta de la versión 1.x y está deprecado. `getLegacyMunicipalities('06')` permite acceder al mismo catálogo histórico y también figura como deprecado en los tipos. Para la división vigente usa `getCurrentMunicipalities`.

Los campos históricos `cantons` y `postalCode` tienen límites de verificación descritos en [Fuentes](data-sources.md#catálogo-histórico).
