# Referencia de API

[Inicio](../README.md)

Las importaciones funcionan con ESM y CommonJS. Los tipos TypeScript se incluyen en cada entrada.

| Entrada | Funciones |
| --- | --- |
| `torogoz/dui` | `validateDui`, `inspectDui`, `formatDui`, `normalizeDui`, `calculateDuiCheckDigit`, `createDuiFixture` |
| `torogoz/nit` | `inspectNit`, `validateNit`, `normalizeNit`, `calculateNitCheckDigit`, `createNitFixture` |
| `torogoz/nrc` | `inspectNrc`, `validateNrcFormat`, `normalizeNrc`, `compactNrc` |
| `torogoz/license` | `inspectLicense`, `validateLicense`, `normalizeLicense`, `normalizeLicenseControl` |
| `torogoz/documents` | `inspectDocument` |
| `torogoz/territory` | `getDepartments`, `getCurrentMunicipalities`, `getDistricts`, `getDistrict`, `getLegacyMunicipalities`, `getMunicipalities` |
| `torogoz/phone` | `validatePhone`, `formatPhone`, `inspectPhone`, `getPhoneType` |
| `torogoz/holidays` | `getHolidays`, `isHoliday`, `HOLIDAY_SOURCES` |
| `torogoz/dte` | `listDteCatalogs`, `getDteCatalog`, `findDteEntries`, `validateDteCatalogFields`, `DTE_CATALOG_METADATA` |

## Retornos habituales

- `validateDui`, `validateNit`, `validateNrcFormat`, `validateLicense` y `validatePhone` devuelven booleanos.
- Las funciones de formato devuelven una cadena o `null`. Las funciones `inspect*` ofrecen el resultado y el motivo de fallo.
- `getDistrict` devuelve un distrito o `null`. Las consultas territoriales por departamento o municipio devuelven listas y lanzan un error para IDs desconocidos.
- `getDteCatalog` devuelve un catálogo con `id`, `name` y `entries`. Un ID desconocido produce un error.
- `validateDteCatalogFields` devuelve `{ valid, issues }`. Su alcance se limita a las rutas de catálogo.
- `getHolidays` devuelve fechas ordenadas. `isHoliday` devuelve un booleano.

La entrada `torogoz` exporta las funciones anteriores salvo las del módulo DTE, además de `Torogoz` y `TypeDocuments`. Consulta los tipos publicados para las firmas completas.

## Ejemplos

[Documentos](documents.md) · [Territorio](territory.md) · [Teléfonos](phone.md) · [DTE](dte.md) · [Asuetos](holidays.md)
