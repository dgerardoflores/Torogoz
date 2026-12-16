# Teléfonos

[Inicio](../README.md)

```js
import { validatePhone, formatPhone, inspectPhone, getPhoneType } from 'torogoz/phone';

validatePhone('+503 7890 1234'); // true
formatPhone('78901234'); // '7890-1234'
formatPhone('78901234', 'international'); // '+503 7890 1234'
formatPhone('78901234', 'e164'); // '+50378901234'
getPhoneType('22223333'); // 'fixed'
inspectPhone('bad').reason; // 'INVALID_FORMAT'
```

Se aceptan números nacionales de ocho cifras y el prefijo 503 en formatos habituales. El tipo es `fixed`, `mobile` o `null`. `formatPhone` devuelve `null` para entradas o formatos inválidos.

La validación usa los prefijos del plan de numeración de SIGET. No comprueba si la línea está activa ni identifica al operador. No incluye números cortos o servicios especiales.

[Fuente y fecha de consulta](data-sources.md#documentos-y-teléfonos)
