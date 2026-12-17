# Unidad 3 — A una décima del oro

- **Trimestre:** 1.er trimestre · **Páginas de saberes básicos:** 44–61
- **Módulo en Math Quest:** `u3` (`public/js/generators/unit3.js`)
- **Temas activos:** `fractionsIntro`, `fractionsCompare`, `fractionsAddSub`, `fractionsMulDiv`, `decimalsIntro`, `decimalsAddSub`, `decimalsMulDiv`

---

## 1. Conocer las fracciones (p. 44)

### Ideas clave
- En una fracción `a/b`, `a` es el **numerador** (partes tomadas) y `b` es el **denominador** (partes iguales en las que se divide la unidad).
- **Tipos de fracciones:**
  - **Propia:** numerador < denominador (menor que `1`, ej.: `3/4`).
  - **Impropia:** numerador > denominador (mayor que `1`, ej.: `5/4`).
  - **Igual a 1:** numerador = denominador (ej.: `4/4 = 1`).
- **Números mixtos:** toda fracción impropia se puede escribir como un número natural más una fracción propia:
  - Impropia → mixto: se divide numerador entre denominador (`15 : 7 = 2` y resto `1` → `15/7 = 2 1/7`).
  - Mixto → impropia: `3 2/3 = (3 × 3 + 2)/3 = 11/3`.
- **Fracciones equivalentes:** representan la misma cantidad.
  - Se obtienen **amplificando** (multiplicando numerador y denominador por el mismo número) o **simplificando** (dividiendo ambos por un divisor común hasta llegar a la **fracción irreducible**).
  - Comprobación por **productos cruzados:** `a/b` y `c/d` son equivalentes si `a × d = b × c`.

---

## 2. Comparar, ordenar y representar fracciones (p. 46)

### Ideas clave
- **Mismo denominador:** es mayor la fracción de **mayor numerador** (`5/7 > 3/7`).
- **Mismo numerador:** es mayor la fracción de **menor denominador** (`4/5 > 4/9`).
- **Distinto numerador y denominador:** se buscan fracciones equivalentes con el mismo denominador usando el **`m.c.m.`** de los denominadores, y luego se comparan los numeradores.
  - Ejemplo: `7/8` y `5/12` → `m.c.m.(8, 12) = 24` → `21/24 > 10/24` → `7/8 > 5/12`.
- **Recta numérica:** se divide cada unidad en tantas partes iguales como indica el denominador; es mayor la fracción situada más a la derecha.

---

## 3. Operaciones con fracciones (pp. 48–49)

### Suma y resta (p. 48)
- **Igual denominador:** se suman o restan los numeradores y se mantiene el denominador.
- **Distinto denominador:** se reducen primero a común denominador con el `m.c.m.` y después se suman o restan los numeradores.
- Cualquier número natural se escribe como fracción con denominador `1` (`a = a/1`).
- Siempre que se pueda, el resultado se expresa en **fracción irreducible**.

### Multiplicación, fracción de un número y división (p. 49)
- **Multiplicar fracciones:** en línea → `(a/b) × (c/d) = (a × c) / (b × d)`.
- **Fracción de un número:** se multiplica el número por el numerador y se divide entre el denominador → `(a/b) de c = (a × c) / b`.
- **Dividir fracciones:** se multiplica en cruz (equivale a multiplicar por la **fracción inversa** `d/c`) → `(a/b) : (c/d) = (a × d) / (b × c)`.

---

## 4. Conocer los números decimales (p. 52)

### Ideas clave
- Un número decimal tiene **parte entera** y **parte decimal**, separadas por una **coma** (`,`).
- Órdenes decimales:
  - `1 décima (d) = 1/10 = 0,1`
  - `1 centésima (c) = 1/100 = 0,01`
  - `1 milésima (m) = 1/1 000 = 0,001`
- **Fracción decimal ↔ número decimal:**
  - Denominador `10, 100, 1 000…`: tantos ceros en el denominador como cifras decimales (`24/100 = 0,24`; `589/10 = 58,9`; `0,075 = 75/1 000`).
- **Comparación y ordenación:** se comparan en orden parte entera, décimas, centésimas y milésimas (`235,78 > 235,23`).

---

## 5. Sumar y restar números decimales (p. 54)

### Ideas clave
- Se colocan los números alineando las **comas** en la misma columna (coincidiendo cada orden con el suyo).
- Si tienen distinta cantidad de cifras decimales, se pueden añadir ceros a la derecha en la parte decimal (`17,98 − 0,652` → `17,980 − 0,652 = 17,328`).

---

## 6. Multiplicar y dividir números decimales (pp. 56–58)

### Multiplicación (p. 56)
- Se multiplica como si fueran naturales y en el producto se colocan tantas cifras decimales como la suma de cifras decimales de los factores.
- **Multiplicación por una potencia de 10:** se desplaza la coma hacia la derecha tantos lugares como ceros tenga la potencia (`62,731 × 100 = 6 273,1`), añadiendo ceros si hace falta.
- **Cálculo mental del libro (pp. 56–57):**
  - `× 0,5` equivale a **dividir entre 2** (`68 × 0,5 = 34`).
  - `× 0,25` equivale a **dividir entre 4** (`68 × 0,25 = 17`).
  - `× 0,2` equivale a **dividir entre 5** (`25 × 0,2 = 5`).
  - `× 0,1` equivale a **dividir entre 10** (`49 × 0,1 = 4,9`).
  - `× 0,01` equivale a **dividir entre 100** (`562 × 0,01 = 5,62`).

### División (p. 57)
- **Decimal entre natural:** se divide la parte entera y, al bajar la primera cifra decimal, se pone la coma en el cociente (`34,65 : 3 = 11,55`).
- **Natural entre decimal / Decimal entre decimal:** se multiplican dividendo y divisor por `10, 100, 1 000…` según las cifras decimales del divisor para eliminar la coma del divisor y se divide normalmente (`6,8 : 0,4 = 68 : 4 = 17`).

---

## 7. Estrategia de resolución de problemas (p. 60)
- Buscar y seleccionar información útil en folletos, tablas de precios o anuncios antes de elegir las operaciones.

---

## Cobertura en Math Quest

| Tema (`topic`) | Nivel 1 (Explorador) | Nivel 2 (Maestro) | Nivel 3 (Campeón) |
|---|---|---|---|
| `fractionsIntro` | Propia/impropia/igual a 1 y mixtos sencillos | Mixtos y equivalentes (amplificar/simplificar) | Mixtos y equivalentes con denominadores y factores mayores |
| `fractionsCompare` | Mismo denominador o mismo numerador | Distinto denominador (`m.c.m.`) | Fracciones más cercanas (mayor o menor) |
| `fractionsAddSub` | Igual denominador (irreducible) | Distinto denominador (`m.c.m.`) | Denominadores mayores y simplificación |
| `fractionsMulDiv` | Fracción de un número, `×` y `:` sencillos | Denominadores hasta `8` | Denominadores hasta `12` y números mayores |
| `decimalsIntro` | Décimas y centésimas | Hasta milésimas | Milésimas y comparación fina |
| `decimalsAddSub` | 1 cifra decimal | 2 cifras decimales | Hasta 3 cifras y distinta longitud decimal |
| `decimalsMulDiv` | `× 10/100`, `× 0,5`, `× 0,1`, decimal ×/: natural | `× 0,25`, `× 0,2`, `× 0,01`, decimal ×/: natural | Decimal × decimal y decimal : decimal |
