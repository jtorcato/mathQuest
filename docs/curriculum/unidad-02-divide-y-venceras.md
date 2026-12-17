# Unidad 2 — Divide y vencerás

- **Trimestre:** 1.er trimestre · **Páginas de saberes básicos:** 26–39
- **Módulo en Math Quest:** `u2` (`public/js/generators/unit2.js`)
- **Temas activos:** `multiples`, `divisors`, `divisibility`, `primes`, `lcm`, `gcd`

---

## 1. Reconocer múltiplos y divisores (p. 26)

### Ideas clave
- Los **múltiplos** de un número se obtienen al multiplicarlo por cualquier número natural (`1, 2, 3, 4…`). Son infinitos.
- Los **divisores** de un número son aquellos que lo dividen de forma **exacta** (resto `0`). Son finitos.
- El número **`1`** es divisor de todos los números, y todo número es divisor de sí mismo.
- Tres formas equivalentes de decir que `a : b` es exacta:
  - `a` es **múltiplo** de `b`.
  - `a` es **divisible por** `b`.
  - `b` es **divisor** de `a`.

---

## 2. Criterios de divisibilidad (pp. 28 y 30)

Permiten saber si un número es divisible por otro analizando sus cifras sin hacer la división:

| Divisible por | Regla del libro | Ejemplo |
|---|---|---|
| **2** | Termina en `0` o cifra par (`2, 4, 6, 8`) | `386` termina en `6` |
| **3** | La suma de sus cifras es múltiplo de `3` | `1 215` → `1+2+1+5 = 9` |
| **4** | Sus dos últimas cifras son `00` o forman un múltiplo de `4` | `15 224` (`24` es múltiplo de 4), `6 200` |
| **5** | Su última cifra es `0` o `5` | `3 960`, `3 475` |
| **6** | Es divisible por `2` **y** por `3` a la vez | `126` (par y `1+2+6 = 9`) |
| **9** | La suma de sus cifras es múltiplo de `9` | `2 385` → `2+3+8+5 = 18` |
| **10** | Su última cifra es `0` | `6 120` |
| **11** | La diferencia entre la suma de las cifras en posiciones impares y pares es `0` o múltiplo de `11` | `209` → `(2+9) − 0 = 11`; `3 784` → `(3+8) − (7+4) = 0` |
| **12** | Es divisible por `2`, por `3` y por `4` (basta con `3` y `4`) | `144` (divisible por 3 y por 4) |

---

## 3. Todos los divisores, números primos y compuestos (p. 29)

### Ideas clave
- **Buscar todos los divisores:** se aplican los criterios de divisibilidad en orden creciente y se empareja cada divisor con su cociente (si `a : b = c` exacta, tanto `b` como `c` son divisores de `a`).
  - Ejemplo para `30`: `(1, 30)`, `(2, 15)`, `(3, 10)`, `(5, 6)` → divisores: `1, 2, 3, 5, 6, 10, 15, 30`.
- **Número primo:** solo tiene **dos divisores**, el `1` y él mismo (ej.: `2, 3, 5, 7, 11, 13, 17, 19, 23…`).
- **Número compuesto:** tiene **más de dos divisores** (ej.: `4, 6, 8, 9, 10, 12, 15, 18…`).
- El número **`1`** solo tiene un divisor, por lo que no es primo ni compuesto.

---

## 4. Mínimo común múltiplo y máximo común divisor (pp. 32–34)

### Mínimo común múltiplo (`m.c.m.`)
- Es el **menor múltiplo positivo** que comparten dos o más números.
- Método del libro: escribir los primeros múltiplos de cada número y elegir el menor múltiplo común.
  - Ejemplo: `m.c.m. (6, 8) = 24`; `m.c.m. (10, 12, 15) = 120`.
- Propiedad útil: si `a` es múltiplo de `b`, entonces `m.c.m. (a, b) = a`.

### Máximo común divisor (`m.c.d.`)
- Es el **mayor divisor** que comparten dos o más números.
- Método del libro: hallar los divisores de cada número y elegir el mayor divisor común.
  - Ejemplo: `m.c.d. (24, 40) = 8`; `m.c.d. (10, 12, 15) = 1`.
- Cuando `m.c.d. (a, b) = 1`, los números son **primos entre sí**.
- **Propiedad del producto (p. 33):** `m.c.m. (a, b) × m.c.d. (a, b) = a × b`.

---

## 5. Estrategia de resolución de problemas (p. 36)
- Completar el enunciado de un problema a partir de la solución analizando los múltiplos o divisores comunes que la generan y añadiendo las condiciones necesarias.

---

## Cobertura en Math Quest

| Tema (`topic`) | Nivel 1 (Explorador) | Nivel 2 (Maestro) | Nivel 3 (Campeón) |
|---|---|---|---|
| `multiples` | Múltiplos de `2–9` | Múltiplos de `3–12` | Múltiplos de `6–15` |
| `divisors` | Divisores propios de `12–36` | Divisores propios de `24–60` | Divisores propios de `48–96` |
| `divisibility` | Criterios de `2, 3, 5, 10` | Criterios de `2, 3, 4, 5, 6, 9, 10` | Todos: `2, 3, 4, 5, 6, 9, 10, 11, 12` |
| `primes` | Primos y compuestos hasta `30` | Hasta `50` (con distractores impares) | Hasta `97` (compuestos impares difíciles como `51, 57, 91`) |
| `lcm` | 2 números (`m.c.m. ≤ 40`) | 2 números (`m.c.m. ≤ 120`) | 2 y 3 números (`m.c.m. ≤ 180`) |
| `gcd` | 2 números (`8–30`) | 2 números (`12–60`) | 2 y 3 números (`24–96`) |
