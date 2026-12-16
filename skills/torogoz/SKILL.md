---
name: torogoz
description: Use Torogoz for El Salvador JavaScript and TypeScript tasks involving DUI, NIT, NRC, DTE catalogs, Salvadoran phone numbers, territorial divisions or holidays. Úsalo para integrar estas utilidades en aplicaciones de El Salvador.
license: ISC
---

# Torogoz

Use the module for the task to keep imports small. Install with `npm install torogoz` if the project does not already depend on it. The root export and the `Torogoz` class are also available.

```js
import { inspectDui, formatDui } from 'torogoz/dui';
import { inspectNit } from 'torogoz/nit';
import { inspectNrc } from 'torogoz/nrc';

inspectDui('00016297-6'); // invalid check digit
formatDui('000162975'); // '00016297-5'
inspectNit('06140507071048');
inspectNrc('177368-2'); // format check only
```

```js
import { validatePhone, formatPhone } from 'torogoz/phone';
import { getCurrentMunicipalities, getDistricts } from 'torogoz/territory';
import { getHolidays, isHoliday } from 'torogoz/holidays';

validatePhone('78901234'); // true
formatPhone('78901234', 'e164'); // '+50378901234'
getCurrentMunicipalities('06');
getDistricts('06-23');
getHolidays(2027);
isHoliday('2027-12-25'); // true
```

```js
import { getDteCatalog, validateDteCatalogFields } from 'torogoz/dte';

getDteCatalog('CAT-002');
validateDteCatalogFields({ identificacion: { tipoDte: '01', ambiente: '00' } });
```

DUI and NIT checks are local. NRC checks format only. No document lookup or line activation is performed. DTE validation checks recognized catalog fields and does not validate the full schema, totals, signature or Hacienda acceptance. Holiday rules depend on locality and applicable employment regime. Check the package README and data sources for current limitations and dates.
