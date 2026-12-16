<div align="center">
  <img src="https://raw.githubusercontent.com/dgerardoflores/Torogoz/master/.github/torogoz.png" width="100" alt="Torogoz">
  <h1>Torogoz</h1>
  <a href="https://www.npmjs.com/package/torogoz"><img src="https://img.shields.io/npm/v/torogoz" alt="Versión en npm"></a>
</div>

Utilidades de El Salvador para JavaScript y TypeScript. Incluye documentos, división territorial, teléfonos, catálogos DTE y asuetos.

## Instalación

```bash
npm install torogoz
```

```js
import { validateDui, inspectDui } from 'torogoz/dui';

validateDui('00016297-5'); // true
inspectDui('00016297-6').reason; // 'INVALID_CHECK_DIGIT'
```

## Guías

| Tema | Importación |
| --- | --- |
| [DUI, NIT, NRC y licencia](docs/documents.md) | `torogoz/dui`, `torogoz/nit`, `torogoz/nrc`, `torogoz/license`, `torogoz/documents` |
| [Departamentos, municipios y distritos](docs/territory.md) | `torogoz/territory` |
| [Teléfonos](docs/phone.md) | `torogoz/phone` |
| [Catálogos DTE](docs/dte.md) | `torogoz/dte` |
| [Asuetos](docs/holidays.md) | `torogoz/holidays` |

Consulta la [referencia de API](docs/api.md) para ver todas las funciones. También puedes usar la API desde `torogoz` o la clase `Torogoz`. Consulta la [guía de integración](docs/integration.md) para React, Angular, Vue, CommonJS y navegador.

## Tamaño

Sin dependencias de ejecución. Importa el módulo que necesitas para reducir el código incluido en tu aplicación.

<!-- bundle-size:start -->
| ESM | Minificado | Gzip | Brotli |
| --- | ---: | ---: | ---: |
| `holidays` | 3196 B | 1491 B | 1342 B |
| `phone` | 999 B | 529 B | 458 B |
| `dui` | 830 B | 438 B | 380 B |
| `nit` | 2258 B | 954 B | 842 B |
| `nrc` | 485 B | 310 B | 251 B |
| `license` | 2408 B | 965 B | 848 B |
| `documents` | 3168 B | 1217 B | 1069 B |
| `dte` | 138165 B | 26738 B | 22577 B |
| `territory` | 12603 B | 4452 B | 3835 B |
| `torogoz` | 22447 B | 7894 B | 6894 B |
<!-- bundle-size:end -->

Mediciones de los archivos ESM minificados. Para medir importaciones en una aplicación de ejemplo, ejecuta `npm run size:imports` en el repositorio.

## Alcance

Las comprobaciones de documentos son locales. El NRC se comprueba por formato y la licencia mediante el identificador DUI o NIT. No se consulta la vigencia ni el registro oficial. La validación DTE cubre rutas de catálogo, sin sustituir la validación del esquema completo.

[Fuentes y fechas de consulta](docs/data-sources.md) · [Desarrollo y publicación](docs/development.md) · [Guía para asistentes](skills/torogoz/SKILL.md)

Licencia ISC.
