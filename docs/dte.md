# Catálogos DTE

[Inicio](../README.md)

```js
import {
  listDteCatalogs, getDteCatalog, findDteEntries, validateDteCatalogFields
} from 'torogoz/dte';

listDteCatalogs(); // identificadores, nombres y cantidades
getDteCatalog('CAT-002'); // tipos de documento y evento
findDteEntries('CAT-017', '01'); // forma de pago
findDteEntries('CAT-013', '13', { department: '01' }); // municipio

validateDteCatalogFields({
  identificacion: { tipoDte: '01', ambiente: '00' }
}); // { valid: true, issues: [] }
```

Se incluyen CAT-001 a CAT-033. Conserva los códigos como cadenas cuando el esquema lo requiera. Para códigos territoriales, filtra por departamento. Para tributos, `findDteEntries` admite también `{ section: 1 }`.

## Comprobación de campos

`validateDteCatalogFields` usa el tipo de DTE para comprobar códigos presentes, relaciones territoriales y estructuras en rutas de catálogo. Cada incidencia incluye `path`, `code` y `catalog`.

```js
import { validateDteCatalogFields } from 'torogoz/dte';

validateDteCatalogFields({
  identificacion: { tipoDte: '01', ambiente: null }
});
// { valid: false, issues: [
//   { path: 'identificacion.ambiente', code: 'INVALID_NULL', catalog: 'CAT-001' }
// ] }
```

La función no comprueba campos ausentes, totales, firma ni aceptación por Hacienda. Para emitir, valida también el documento completo con el esquema y las reglas vigentes.

Los datos proceden de una transcripción fijada. El cotejo completo con el Excel oficial sigue pendiente. Consulta las [fuentes y el procedimiento de comparación](data-sources.md#dte).
