# Unidad 1 — Una entre cien mil millones

- **Trimestre:** 1.er trimestre · **Páginas de saberes básicos:** 8–19
- **Módulo en Math Quest:** `u1` (`public/js/generators/unit1.js`)
- **Temas activos:** `bigNumbers`, `addSubProps`, `mulDivProps`, `powers`, `combinedOps`

---

## 1. Conocer los números de más de seis cifras (p. 8)

### Ideas clave
- Nuestro sistema de numeración es **posicional** (el valor de cada cifra depende del lugar que ocupa) y **decimal** (10 unidades de un orden forman 1 unidad del orden inmediatamente superior).
- Órdenes de unidades:
  - `U` (unidades) → `D` (10 U) → `C` (100 U) → `UM` (1 000 U) → `DM` (10 000 U) → `CM` (100 000 U) → `UMM` (1 000 000 U) → `DMM` (10 000 000 U).
- **Comparación:** se comparan las cifras una a una de izquierda a derecha hasta encontrar la primera diferente. En la recta numérica, el mayor está a la derecha.
- **Redondeo (aproximación):** se observa la cifra del orden inmediatamente inferior al que queremos aproximar:
  - Si es **menor que 5**, se deja igual la cifra elegida (**aproximación por defecto**).
  - Si es **mayor o igual que 5**, se suma 1 a la cifra elegida (**aproximación por exceso**).

### Ejemplos rápidos
- En `2 941 876`, la cifra `9` ocupa las centenas de millar (`CM`) y vale `900 000`.
- `17 356 845` redondeado a la unidad de millón es `17 000 000` (por defecto, porque `3 < 5`), y a la decena de millón es `20 000 000` (por exceso, porque `7 ≥ 5`).

---

## 2. Sumar y restar (p. 10)

### Ideas clave
- **Términos:** `sumando + sumando = suma`; `minuendo − sustraendo = diferencia`.
- **Prueba de la resta:** `sustraendo + diferencia = minuendo`.
- **Operaciones inversas:** si `a + b = c`, entonces `c − a = b` y `c − b = a`.
- **Propiedades de la suma:**
  - **Conmutativa:** el orden de los sumandos no cambia el resultado (`a + b = b + a`).
  - **Asociativa:** el modo de agrupar tres o más sumandos no cambia el resultado (`a + (b + c) = (a + b) + c`).
- **Propiedad fundamental de la resta:** si se suma o se resta un mismo número al minuendo y al sustraendo, la diferencia no varía.
- **Cálculo mental — Estimación:**
  - Estimar sumas redondeando a la **centena** (`367 + 123 ≈ 400 + 100 = 500`).
  - Estimar restas redondeando a la **decena** (`647 − 68 ≈ 650 − 70 = 580`).

---

## 3. Multiplicar y dividir (p. 12)

### Ideas clave
- **Propiedades de la multiplicación:**
  - **Conmutativa:** `a × b = b × a`.
  - **Asociativa:** `(a × b) × c = a × (b × c)`.
  - **Distributiva respecto a la suma y la resta:** `a × (b + c) = a × b + a × c` y `a × (b − c) = a × b − a × c`.
  - **Elemento neutro:** multiplicar por `1` deja el número igual.
- **Prueba de la división:**
  - `dividendo = divisor × cociente + resto` (con `resto < divisor`).

---

## 4. Calcular potencias (p. 14)

### Ideas clave
- Una **potencia** abrevia un producto de factores iguales: `5⁴ = 5 × 5 × 5 × 5 = 625`.
  - **Base:** el factor que se repite (`5`).
  - **Exponente:** cuántas veces se repite (`4`).
- Exponente `2` se lee **al cuadrado** (`3²`) y exponente `3` se lee **al cubo** (`2³`).
- Toda potencia de base distinta de 0 con exponente `0` vale **1** (`a⁰ = 1`).
- **Potencias de base 10:** son un `1` seguido de tantos ceros como indica el exponente (`10³ = 1 000`, `10⁶ = 1 000 000` un millón, `10¹²` un billón).
- **Expresión abreviada y descomposición polinómica:** `478 000 000 = 478 × 10⁶`.

---

## 5. Realizar operaciones combinadas (p. 16)

### Jerarquía de las operaciones
1. Operaciones entre **paréntesis**.
2. **Potencias**.
3. **Multiplicaciones y divisiones** (de izquierda a derecha).
4. **Sumas y restas** (de izquierda a derecha).

### Ejemplo
- `3 × (12 + 4) − 6 = 3 × 16 − 6 = 48 − 6 = 42`.
- `4 + 3 × 5² = 4 + 3 × 25 = 4 + 75 = 79`.

---

## 6. Estrategia de resolución de problemas (p. 18)
- Leer el enunciado despacio, identificar la pregunta exacta y los datos necesarios, buscar datos intermedios, planificar las operaciones paso a paso y comprobar si el resultado tiene sentido.

---

## Cobertura en Math Quest

| Tema (`topic`) | Nivel 1 (Explorador) | Nivel 2 (Maestro) | Nivel 3 (Campeón) |
|---|---|---|---|
| `bigNumbers` | Valor posicional 7 cifras, redondeo a UM, comparación | Redondeo a CM y UMM | 8 cifras, redondeo a UMM y DMM |
| `addSubProps` | Prueba de la resta, estimación y propiedad fundamental con números pequeños | Rangos medianos | Rangos de millares |
| `mulDivProps` | Prueba de la división, distributiva y propiedades básicas | Factores y divisores mayores | Divisores hasta 35 y cocientes hasta 45 |
| `powers` | Cuadrados, cubos sencillos, `a⁰`, `10²–10⁵` | Potencias hasta `3⁴`, `5³`, `k × 10⁶` | Hasta `5⁴`, `15²`, `10⁸` |
| `combinedOps` | Sin paréntesis ni potencias | Con paréntesis | Con paréntesis y potencias |
