# Flujo peatonal por hora - sábado 19/12/2026

Tablero HTML autocontenido con el flujo peatonal hora por hora de cinco sectores del centro de Rosario, medido por sensores de conteo.

Usa un tema claro con el azul institucional (#0066CC) del logo de la Municipalidad. Abre directo en el navegador (`index.html`): no usa librerías, CDNs ni servicios externos, así que funciona en la red municipal. Todos los datos y el mapa base están embebidos.

## Qué muestra

- **Mapa de calor** sobre las manzanas del centro, con control de hora, botón de reproducción y dos escalas de color (común o pico de cada sector).
- **Gráfico de líneas** del flujo total por hora, en personas o en índice (pico propio = 100).
- **Un gráfico por sector** con escala propia.
- **Resumen del día** y tabla hora por hora.

Flujo total = entradas + salidas del sensor. Son cruces, no personas únicas.

## Sectores

| Sector | Tramo |
|---|---|
| A | Peatonal Córdoba, entre Paraguay y Laprida |
| B | Plaza Pringles |
| C | Rioja entre Corrientes y Entre Ríos, más Corrientes (San Luis a Córdoba) y Entre Ríos (Córdoba a San Luis): forma de H, 723 m |
| D | San Luis, entre Dorrego y San Martín |
| E | Peatonal San Martín, entre Santa Fe y San Juan |

## Publicar con GitHub Pages

1. Subí el contenido de esta carpeta a un repositorio.
2. En *Settings > Pages*, elegí la rama principal y la carpeta raíz (`/`).
3. El tablero queda en `https://<usuario>.github.io/<repositorio>/`.

Antes de hacerlo público, confirmá que los datos de los sensores pueden difundirse. Si no, usá un repositorio privado.

## Estructura

```
index.html          tablero final (generado, autocontenido)
src/template.html   estructura, estilos y textos
src/app.js          gráficos de líneas, tablas y controles
src/map.js          mapa de calor
src/data/data.json      entradas y salidas por hora y sector
src/data/mapdata.json   manzanas, espacios verdes y trazado de cada sector (metros locales)
src/build.py        arma index.html a partir de src/
```

Para regenerar tras editar algo en `src/`:

```
python3 src/build.py
```

## Datos y fuentes

- Conteo peatonal: archivos de sensores A a E (hoja Summary), sábado 19/12/2026, intervalos horarios. Cada hora se rotula por su inicio (11 h = 11:00 a 12:00).
- Mapa base: manzanas, ejes de calles y espacios verdes de la Municipalidad de Rosario. Los ejes se usaron para ubicar las esquinas que delimitan cada tramo.

## Limitaciones

- Las manchas del mapa se dibujan unos 55 m alrededor de cada tramo y no interpolan entre sectores: fuera de A a E no hay datos.
- La intensidad es el conteo del sector completo, sin ajustar por largo del tramo (A mide 942 m y C, en H, 723 m).
- Un neto muy distinto de cero (C y D) puede reflejar gente que permanece en la zona o un sensor que cubre un solo sentido; con estos datos no se puede distinguir.
- B se asumió como la plaza completa, y el conteo de C como correspondiente a toda la H.
