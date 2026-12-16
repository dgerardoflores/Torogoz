# Fuentes y alcance de la verificación

Consulta y revisión del 16/12/2026. Las fuentes pueden cambiar después de esta fecha.

## División territorial

- [Decreto 762](https://www.asamblea.gob.sv/leyes-y-decretos/view/5576) y [reforma 978](https://www.asamblea.gob.sv/sites/default/files/documents/decretos/CCCC241E-8233-48E4-901E-4768B8EA8938.pdf). Se contrastaron las 44 agrupaciones y los 262 nombres de distritos con el texto del decreto, normalizando tildes y mayúsculas. La reforma añade la condición de capital a San Salvador.
- [Anexo territorial de Hacienda, 2026](https://www.transparenciafiscal.gob.sv/downloads/pdf/700-DGII-MN-2026-010.pdf). Referencia oficial para los códigos fiscales. La descarga directa devolvió 403; se consultaron las tablas indexadas. No se completó una comparación independiente de todas las filas del anexo.
- Los códigos de municipio y distrito se contrastaron con CAT-013 y CAT-008 de la transcripción DTE fijada. Los ID con guiones de Torogoz son identificadores compuestos propios.
- `expansion` está expresado en km² según la tabla 1.1 de la [EHPM 2022 del BCR](https://elsalvadorinfo.net/wp-content/uploads/2023/04/2022-Multipurpose-Household-Survey.pdf), consultada en una copia pública. Es una referencia histórica.
- `ISO` corresponde a [ISO 3166-2:SV](https://www.iso.org/obp/ui/#iso:code:3166:SV).

Los archivos compactos de ejecución se generan a partir de los catálogos territoriales originales con `python3 scripts/pack-territory.py`. Usa `--check` para comprobar que están sincronizados. Las pruebas comparan todas las respuestas actuales e históricas con las fuentes locales.

## Catálogo histórico

Se corrigieron nombres conforme al decreto 762 y códigos postales de Zacatecoluca y La Unión donde coincidieron [Listasal](https://www.listasal.info/municipios/) y [El Salvador es Hermoso](https://elsalvadoreshermoso.com/codigos-postales-el-salvador/). Para Alegría se utilizó también [Código Postal Latinoamérica](https://www.codigopostal.lat/el-salvador/Usulutan/), que coincide con el segundo directorio.

El campo `postalCode` conserva el formato histórico de cinco posiciones con cero inicial. La [UPU](https://www.upu.int/UPU/media/upu/PostalEntitiesFiles/addressingUnit/slvEn.pdf) describe códigos de cuatro dígitos. Los directorios anteriores no constituyen certificación de Correos para una dirección concreta. Los conteos `cantons` son datos históricos heredados y no se verificaron íntegramente. Un valor `?` indica un dato desconocido. No usar estos campos como registro oficial actualizado.

## DTE

Los 33 catálogos proceden de la [transcripción Open Factura](https://github.com/xaviigna/openfactura/tree/9a01e80d7497f0016ab812553906fc2aa607ab0a/packages/dte/src/catalogs) fijada en el importador. Se conserva su licencia MIT. La página de [Hacienda](https://www.mh.gob.sv/facturacion-electronica/) devolvió 403 en este entorno. No se ha certificado equivalencia completa con el Excel oficial.

El 16/12/2026 se contrastaron los códigos y sus multiplicidades de CAT-002, 005, 006, 015, 022, 023, 024, 028 y 033 con la [transcripción independiente de Catálogos V1.1](https://hazconta.com/leyes/catdte/preliminar). Coincidieron los códigos. Hay diferencias de puntuación y espacios en algunas etiquetas de CAT-024 y CAT-028. Esta comparación no verifica por sí sola las secciones de tributos ni todas las etiquetas. El [aviso de julio de 2026](https://gosocket.net/centro-de-recursos/publica-una-nueva-version-de-catalogos-para-el-sistema-de-transmision-de-los-dte/) identifica los cambios CAT-013 (Cabañas Este/Oeste) y CAT-027 (43, Z.F. INHDELVA), presentes en los datos locales.

Para completar el cotejo oficial, descarga el Excel desde Hacienda y prepara una exportación JSON revisada con la estructura de `src/assets/dte/catalogs.json`. Conserva códigos como cadenas, departamento y sección cuando correspondan. Ejecuta:

```bash
node scripts/compare-dte-catalogs.mjs /ruta/al/export-oficial.json
```

El comparador exige los 33 catálogos, detecta códigos ausentes, sobrantes, duplicados y diferencias de etiquetas. Devuelve 0 si coinciden, 1 si hay diferencias y 2 si la entrada es inválida. La procedencia del archivo y su conversión desde Excel requieren revisión humana. Registra la URL, fecha, versión y SHA-256 del archivo oficial al realizar esa revisión.

Las reglas comprueban códigos presentes, estructuras y valores nulos en rutas de catálogo, según la nulabilidad de los esquemas fijados. También comprueban la relación departamento/municipio/distrito cuando se proporcionan los tres. Los campos ausentes quedan fuera de esta comprobación. No validan todo el esquema, condiciones fiscales, firma ni aceptación por Hacienda.

## Documentos y teléfonos

- DUI: cálculo local contrastado con ejemplos de la [Universidad de El Salvador](https://repositorio.ues.edu.sv/server/api/core/bitstreams/f0a3ccc4-35cc-4e80-a0d3-dcf81ada06cf/content#page=124).
- NIT: 1.000 bases sintéticas comparadas con [python-stdnum](https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/sv/nit.py), sin diferencias en el dígito. Las restricciones locales de municipio y fecha son heurísticas adicionales. [Hacienda](https://transparencia.mh.gob.sv/downloads/pdf/PMHDC10917.pdf) indicó que el algoritmo forma parte de su sistema; no se dispone de una especificación pública oficial confirmada del cálculo.
- NRC: solo se comprueba el formato usado en DTE. No se valida inscripción ni dígito verificador.
- Licencia: se comprueba el identificador según DUI/NIT. [SERTRACEN](https://portal.sertracen.com.sv/consultalicweb) explica la sustitución del NIT homologado por DUI y el formato del número de control. No se consulta la vigencia.
- Teléfonos: [Plan de SIGET](https://www.siget.gob.sv/wp-content/uploads/2025/01/5.-Plan-de-numeracion-nacional-modificado.pdf), secciones 4.1.3–4.1.5. Se valida estructura y tipo de red, sin confirmar asignación o actividad.

## Asuetos

[Artículo 190 del Código de Trabajo](https://www.asamblea.gob.sv/sites/default/files/documents/decretos/A740402C-BD65-41DF-894A-0B72A3106F35.pdf), decretos del [Día de la Madre](https://www.asamblea.gob.sv/leyes-y-decretos/view/2754) y [del Padre](https://www.asamblea.gob.sv/leyes-y-decretos/view/1290), y [Decreto 613](https://www.diariooficial.gob.sv/seleccion/30911#page=15) para las fechas excepcionales de 2022 y 2023.

El calendario base sigue el régimen privado. Las fiestas locales dependen de la costumbre y los decretos excepcionales requieren revisión manual. El [régimen de empleados públicos](https://www.asamblea.gob.sv/leyes-y-decretos/view/2147) tiene reglas propias. No se garantiza cobertura de decretos futuros ni históricos.
