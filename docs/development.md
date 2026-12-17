# Desarrollo y publicación

[Inicio](../README.md)

## Preparar y probar

```bash
pnpm install --frozen-lockfile
pnpm test
```

Las pruebas compilan las distribuciones ESM, CommonJS y UMD, ejecutan las pruebas de API y comprueban los tipos. Para medir el tamaño:

```bash
pnpm run size
pnpm run size:imports
pnpm run size:readme
```

El último comando actualiza la tabla del README. `pnpm run compress` genera archivos gzip y Brotli en `compressed/` para servidores estáticos.

## Datos

Los catálogos territoriales compactos se generan desde los archivos originales.

```bash
python3 scripts/pack-territory.py
python3 scripts/pack-territory.py --check
```

Para DTE, consulta el procedimiento y las limitaciones en [Fuentes](data-sources.md#dte). El importador usa una revisión fijada de la transcripción y requiere conexión si no se proporciona un directorio local.

## Publicación

El workflow publica en npm al recibir un push a `main` después de las pruebas. Usa commits convencionales para determinar la versión desde la última publicación.

- `fix:` incrementa el parche.
- `feat:` incrementa la versión menor.
- `feat!:` o un pie `BREAKING CHANGE:` incrementa la versión mayor.

Otros commits incrementan el parche. Se respeta una versión explícita superior en `package.json`. Si npm no registra un commit y no existe la etiqueta correspondiente, el flujo revisa todo el historial y puede incrementar más la primera versión. Una reejecución del mismo commit publicado se omite.

Trabaja en `dev` y abre un pull request hacia `main`.
