# Documentos

[Inicio](../README.md)

## Validar y diagnosticar

```js
import { validateDui, inspectDui, formatDui } from 'torogoz/dui';
import { inspectNit } from 'torogoz/nit';
import { validateNrcFormat } from 'torogoz/nrc';
import { validateLicense } from 'torogoz/license';

validateDui('00016297-5'); // true
inspectDui('00016297-6'); // valid: false, reason: 'INVALID_CHECK_DIGIT'
formatDui('000162975'); // '00016297-5'
inspectNit('06140507071048');
validateNrcFormat('177368-2'); // true
validateLicense('00016297-5'); // true
```

Usa cadenas para conservar los ceros iniciales. Las funciones de formato devuelven `null` si la entrada no tiene el formato esperado. Formatear un valor no confirma su dígito.

`inspectDui`, `inspectNit`, `inspectNrc` e `inspectLicense` devuelven `valid`, `kind`, `normalized`, `reason` y `expectedCheckDigit`. Según el documento, el motivo puede ser `INVALID_FORMAT`, `INVALID_CHECK_DIGIT`, `INVALID_MUNICIPALITY` o `INVALID_DATE`. Si la comprobación pasa, `reason` es `null`.

## Una entrada común

```js
import { inspectDocument } from 'torogoz/documents';

const result = inspectDocument({ typeDocument: 'NRC', document: '177368-2' });
result.verification; // 'format'
```

Los tipos admitidos son `DUI`, `NIT`, `NRC` y `LICENCIA`. Un tipo desconocido o un número ausente produce un error. La clase `Torogoz` conserva `validateDocument` y `inspectDocument`.

## Límites

- DUI y NIT comprueban el dígito localmente. La inspección de NIT también aplica reglas locales de fecha y municipio. Un DUI homologado se identifica con `kind: 'dui'`.
- NRC comprueba solo el formato. No confirma el dígito ni la inscripción.
- Licencia comprueba el identificador como DUI o NIT. `normalizeLicenseControl` elimina ceros iniciales del número de control para su consulta externa. No comprueba emisión ni vigencia.
- `createDuiFixture` y `createNitFixture` generan datos de prueba a partir de una base. Podrían coincidir con documentos reales.

[Fuentes y alcance](data-sources.md#documentos-y-teléfonos)
