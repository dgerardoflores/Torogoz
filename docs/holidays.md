# Asuetos

[Inicio](../README.md)

```js
import { getHolidays, isHoliday } from 'torogoz/holidays';

getHolidays(2027); // calendario base del sector privado
isHoliday('2027-12-25'); // true
isHoliday('2027-08-03', { locality: 'san-salvador' }); // true
```

Las fechas usan `YYYY-MM-DD` sin depender de la zona horaria. `isHoliday` devuelve `false` para fechas inválidas. `getHolidays` acepta años de 1583 a 4099 y proyecta las reglas actuales.

## Fechas locales y excepcionales

El calendario incluye las fiestas locales de San Salvador para la localidad `san-salvador`. Para añadir fechas verificadas, proporciona una fuente. Este ejemplo usa una fecha ficticia.

```js
import { getHolidays } from 'torogoz/holidays';

getHolidays(2027, {
  locality: 'mi-localidad',
  additionalHolidays: [{
    date: '2027-07-12',
    name: 'Fiesta local de ejemplo',
    type: 'local',
    locality: 'mi-localidad',
    source: 'Referencia municipal verificada'
  }]
});
```

Cada resultado contiene `date`, `name`, `type`, `scope`, `locality` y `source`. Para una fecha excepcional usa `type: 'exceptional'` e indica la localidad si su alcance es local.

El sector público tiene reglas propias. Revisa la normativa aplicable antes de usar el calendario en nómina. [Fuentes legales](data-sources.md#asuetos).
