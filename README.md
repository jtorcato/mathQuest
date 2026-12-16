# Math Quest

PWA educativa de matemáticas para 6.º de Primaria basada en el manual **¡Ay! ¡Que me parto! Matemáticas 6** (Edelvives). Diseñada con HTML, CSS y JavaScript vanilla (sin frameworks ni pasos de compilación), compatible con iPhone, iPad y escritorio.

- **URL de producción:** https://math-quest-f1fd9.web.app
- **Persistencia:** `localStorage` (`mqData`) en el dispositivo, con migración retrocompatible.
- **Modo offline:** Service Worker (`public/sw.js`) con limpieza automática de cachés obsoletas y aviso de actualización en la app.

## Contenido actual

### Activo
- **Entrenamiento básico:** tablas, multiplicaciones y divisiones exactas.
- **Unidad 2 — Divide y vencerás (páginas 26–39):** múltiplos, divisores, criterios de divisibilidad (2, 3, 4, 5, 9, 10 y 11), números primos y compuestos, m.c.m. y m.c.d.
- **Dificultad progresiva:** modo **Adaptativo** (escala automáticamente por tema entre *Explorador*, *Maestro* y *Campeón*) o selección manual en Ajustes.
- **Gamificación:** XP, barra de progreso de nivel, racha diaria real, bono de misión diaria (+25 XP), 9 medallas con progreso y desglose de dominio por tema.

### Estructura de las 9 unidades del libro
1. **Una entre cien mil millones** — números de más de seis cifras; sumar y restar *(pendiente de páginas de referencia)*.
2. **Divide y vencerás** — múltiplos, divisores, divisibilidad, primos, m.c.m. y m.c.d. *(disponible)*.
3. **A una décima del oro** — fracciones: comparar, ordenar y representar *(pendiente)*.
4. **En la exacta proporción** — magnitudes proporcionales *(pendiente)*.
5. **Tan iguales, tan diferentes** — coordenadas cartesianas y traslaciones *(pendiente)*.
6. **Es hora de dar un giro** — medir y operar con ángulos *(pendiente)*.
7. **El mejor brik** — volúmenes, capacidades y poliedros *(pendiente)*.
8. **Un trébol de cuatro hojas** — recoger y organizar datos estadísticos *(pendiente)*.
9. **Virus y bacterias** — patrones y programación de secuencias *(pendiente)*.

## Estructura del proyecto

```text
public/                     # Única carpeta desplegada en Firebase Hosting
├── index.html              # Interfaz principal (ES modules)
├── 404.html                # Página 404 en español
├── manifest.json           # Manifiesto PWA
├── sw.js                   # Service Worker (math-quest-v3)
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
        └── unit2.js        # Generadores de la Unidad 2
tests/                      # Tests automatizados con Node (no se despliegan)
├── generators.test.mjs
├── pwa.test.mjs
├── quiz.test.mjs
└── storage-and-gamification.test.mjs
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
