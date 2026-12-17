# Math Quest

PWA educativa de matemáticas para 6.º de Primaria basada en el manual **¡Ay! ¡Que me parto! Matemáticas 6** (Edelvives). Diseñada con HTML, CSS y JavaScript vanilla (sin frameworks ni pasos de compilación), compatible con iPhone, iPad y escritorio.

- **URL de producción:** https://math-quest-f1fd9.web.app
- **Persistencia:** `localStorage` (`mqData`) en el dispositivo, con migración retrocompatible.
- **Modo offline:** Service Worker (`public/sw.js`) con limpieza automática de cachés obsoletas y aviso de actualización en la app.

## Contenido actual

### Activo (Cálculo básico + Primer Trimestre completo)
- **Entrenamiento básico:** tablas, multiplicaciones y divisiones exactas.
- **Unidad 1 — Una entre cien mil millones (páginas 8–19):** números de más de seis cifras (valor posicional, comparación y redondeo), suma/resta y sus propiedades (prueba de la resta y estimación), multiplicación/división (propiedad distributiva y prueba de la división), potencias y base 10, y operaciones combinadas.
- **Unidad 2 — Divide y vencerás (páginas 26–39):** múltiplos, divisores, criterios de divisibilidad (2, 3, 4, 5, 6, 9, 10, 11 y 12), números primos y compuestos, m.c.m. y m.c.d. (incluyendo 3 números en nivel Campeón).
- **Unidad 3 — A una décima del oro (páginas 44–61):** fracciones propias/impropias/mixtas/equivalentes, comparación y ordenación, suma/resta/multiplicación/división de fracciones y fracción de un número, números y fracciones decimales, suma/resta y multiplicación/división de decimales (incluyendo potencias de 10 y cálculo mental `× 0,5`, `× 0,25`, `× 0,2`, `× 0,1`, `× 0,01`).
- **Dificultad progresiva:** modo **Adaptativo** (escala automáticamente por tema entre *Explorador*, *Maestro* y *Campeón*) o selección manual en Ajustes.
- **Gamificación:** XP, barra de progreso de nivel, racha diaria real, bono de misión diaria (+25 XP), 11 medallas con progreso y desglose de dominio por tema.

### Estructura de las 9 unidades del libro
1. **Una entre cien mil millones** — números > 6 cifras, suma/resta, multiplicación/división, potencias y combinadas *(disponible)*.
2. **Divide y vencerás** — múltiplos, divisores, divisibilidad, primos, m.c.m. y m.c.d. *(disponible)*.
3. **A una décima del oro** — fracciones, operaciones con fracciones y números decimales *(disponible)*.
4. **En la exacta proporción** — magnitudes proporcionales, porcentajes y escalas *(2.º trimestre · pendiente)*.
5. **Tan iguales, tan diferentes** — coordenadas cartesianas, traslaciones, simetrías, giros y semejanza *(2.º trimestre · pendiente)*.
6. **Es hora de dar un giro** — medir y operar con ángulos y tiempos *(2.º trimestre · pendiente)*.
7. **El mejor brik** — volúmenes, capacidades, poliedros, prismas, pirámides y cuerpos redondos *(3.er trimestre · pendiente)*.
8. **Un trébol de cuatro hojas** — estadística (media, moda, mediana, rango) y probabilidades *(3.er trimestre · pendiente)*.
9. **Virus y bacterias** — patrones, secuencias, bucles, condiciones y variables *(3.er trimestre · pendiente)*.

## Estructura del proyecto

```text
public/                     # Única carpeta desplegada en Firebase Hosting
├── index.html              # Interfaz principal (ES modules)
├── 404.html                # Página 404 en español
├── manifest.json           # Manifiesto PWA
├── sw.js                   # Service Worker (math-quest-v4)
├── icon-192.png / 512.png  # Iconos PWA
├── styles/app.css          # Estilos responsive mobile-first
└── js/
    ├── app.js              # Arranque, eventos y gestión de actualizaciones SW
    ├── curriculum.js       # Definición de las 9 unidades del manual
    ├── gamification.js     # XP, niveles, rachas, bono diario, medallas y dificultad
    ├── quiz.js             # Motor de sesiones de 10 retos
    ├── storage.js          # Carga, guardado y migración segura de mqData
    ├── ui.js               # Renderizado de pantallas, toasts y modales
    └── generators/
        ├── index.js        # Registro de generadores y deduplicación por ronda
        ├── utils.js        # Utilidades matemáticas y distractores enteros válidos
        ├── basics.js       # Multiplicación y división
        ├── unit1.js        # Generadores de la Unidad 1
        ├── unit2.js        # Generadores de la Unidad 2
        └── unit3.js        # Generadores de la Unidad 3
tests/                      # Tests automatizados con Node (no se despliegan)
├── generators.test.mjs
├── pwa.test.mjs
├── quiz.test.mjs
└── storage-and-gamification.test.mjs
docs/curriculum/            # Resúmenes curriculares en Markdown por unidad
├── README.md
├── unidad-01-una-entre-cien-mil-millones.md
├── unidad-02-divide-y-venceras.md
├── unidad-03-a-una-decima-del-oro.md
└── trimestres-2-y-3-pendientes.md
```

## Desarrollo local y pruebas

### Ejecutar tests (requiere Node.js 20+)
```bash
node --test tests/*.test.mjs
```

### Previsualizar en local
Cualquier servidor estático sirve `/public` directamente (necesario para ES Modules y Service Worker):
```bash
python3 -m http.server 8080 --directory public
```
O con Firebase CLI:
```bash
firebase emulators:start --only hosting
```

## Despliegue en Firebase Hosting

### Entorno de pruebas (Preview Channel — sin configuración extra)
Permite probar cambios en una URL temporal del mismo proyecto `math-quest-f1fd9` antes de publicar en producción:
```bash
firebase hosting:channel:deploy dev
```

### Producción (solo tras aprobación explícita)
```bash
firebase deploy --only hosting
```

## Cómo añadir una nueva unidad del libro

1. Crear `public/js/generators/unitN.js` con funciones puras que acepten `level` (`1`, `2`, `3`) y usen los helpers de `utils.js`.
2. Registrar los nuevos temas en `public/js/generators/index.js` y `public/js/curriculum.js` (`available: true`, `topics`, `tag`).
3. Añadir el nuevo archivo a `PRECACHE_FILES` en `public/sw.js` e incrementar `CACHE_VERSION`.
4. Añadir pruebas matemáticas en `tests/generators.test.mjs` y ejecutar `node --test tests/*.test.mjs` (el test `tests/pwa.test.mjs` verifica automáticamente que todos los archivos de `public/` estén precacheados en `sw.js`).
