/**
 * Ficha de repaso · Matemáticas 6.º de Primaria (15 bloques diarios · 75 ejercicios exactos).
 * Basada en reference/Ficha_repaso_matematicas_6_Primaria.pdf.
 * Todas las soluciones y resoluciones paso a paso están verificadas en tests/worksheet.test.mjs.
 */

export const WORKSHEET_COMPLETION_BONUS_XP = 20;

export const FICHA_REPASO_BLOCKS = [
  // ==================== BLOQUE 1 ====================
  {
    id: 'ficha-01',
    day: 1,
    number: 1,
    page: 1,
    sectionTitle: 'Cálculo escrito',
    title: '1. Restas llevando',
    emoji: '➖',
    topic: 'addSubProps',
    theory: {
      heading: 'Cómo hacer restas llevando sin fallos',
      summary:
        'Coloca las cifras alineadas por la derecha (unidades con unidades, decenas con decenas…) y resta columna a columna empezando por las unidades.',
      steps: [
        'Si la cifra de arriba es menor que la de abajo, pide 10 a la columna de la izquierda (y suma 1 a la cifra de abajo de esa columna, o resta 1 arriba).',
        'Con varios ceros seguidos (como 70 005 o 1 000 000), el préstamo se va pasando columna a columna.',
        'Comprueba siempre con la prueba de la resta: sustraendo + diferencia = minuendo.',
      ],
      example: 'Ejemplo: 5 002 − 1 468 = 3 534 → prueba: 1 468 + 3 534 = 5 002.',
    },
    questions: [
      {
        q: '80 324 − 29 786 = ?',
        a: '50 538',
        opts: ['50 538', '50 638', '51 538', '50 548'],
        explain: '80 324 − 29 786 = 50 538.',
        steps: [
          'Unidades: 14 − 6 = 8 (me llevo 1).',
          'Decenas: 12 − (8 + 1) = 3 (me llevo 1).',
          'Centenas: 13 − (7 + 1) = 5 (me llevo 1).',
          'Millares: 10 − (9 + 1) = 0 (me llevo 1); decenas de millar: 8 − (2 + 1) = 5.',
          'Prueba de la resta: 29 786 + 50 538 = 80 324.',
        ],
      },
      {
        q: '70 005 − 36 879 = ?',
        a: '33 126',
        opts: ['33 126', '33 226', '34 126', '33 136'],
        explain: '70 005 − 36 879 = 33 126.',
        steps: [
          'Unidades: 15 − 9 = 6 (me llevo 1).',
          'Decenas: 10 − (7 + 1) = 2 (me llevo 1).',
          'Centenas: 10 − (8 + 1) = 1 (me llevo 1).',
          'Millares: 10 − (6 + 1) = 3 (me llevo 1); decenas de millar: 7 − (3 + 1) = 3.',
          'Prueba: 36 879 + 33 126 = 70 005.',
        ],
      },
      {
        q: '92 100 − 47 538 = ?',
        a: '44 562',
        opts: ['44 562', '44 662', '45 562', '44 572'],
        explain: '92 100 − 47 538 = 44 562.',
        steps: [
          'Unidades: 10 − 8 = 2 (me llevo 1).',
          'Decenas: 10 − (3 + 1) = 6 (me llevo 1).',
          'Centenas: 11 − (5 + 1) = 5 (me llevo 1).',
          'Millares: 12 − (7 + 1) = 4 (me llevo 1); decenas de millar: 9 − (4 + 1) = 4.',
          'Prueba: 47 538 + 44 562 = 92 100.',
        ],
      },
      {
        q: '605 012 − 287 965 = ?',
        a: '317 047',
        opts: ['317 047', '317 147', '318 047', '327 047'],
        explain: '605 012 − 287 965 = 317 047.',
        steps: [
          'Unidades: 12 − 5 = 7 (me llevo 1); decenas: 11 − 7 = 4 (me llevo 1).',
          'Centenas: 10 − 10 = 0 (me llevo 1).',
          'Millares: 15 − 8 = 7 (me llevo 1); DM: 10 − 9 = 1 (me llevo 1); CM: 6 − 3 = 3.',
          'Prueba: 287 965 + 317 047 = 605 012.',
        ],
      },
      {
        q: '1 000 000 − 784 659 = ?',
        a: '215 341',
        opts: ['215 341', '215 441', '216 341', '225 341'],
        explain: '1 000 000 − 784 659 = 215 341.',
        steps: [
          'Truco con 1 000 000: resta cada cifra de 9, salvo la última (unidades) que se resta de 10.',
          '10 − 9 = 1; 9 − 5 = 4; 9 − 6 = 3; 9 − 4 = 5; 9 − 8 = 1; 9 − 7 = 2.',
          'Resultado: 215 341. Prueba: 784 659 + 215 341 = 1 000 000.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 2 ====================
  {
    id: 'ficha-02',
    day: 2,
    number: 2,
    page: 1,
    sectionTitle: 'Cálculo escrito',
    title: '2. Multiplicaciones',
    emoji: '✖️',
    topic: 'multiplication',
    theory: {
      heading: 'Multiplicaciones por 1, 2 y 3 cifras',
      summary:
        'Multiplica el primer número por cada cifra del segundo (unidades, decenas, centenas) y luego suma todos los productos parciales.',
      steps: [
        'Al multiplicar por las decenas, deja un hueco (o un 0) a la derecha; por las centenas, deja dos huecos.',
        'Si hay un 0 intermedio (como en × 306), recuerda saltar esa columna y desplazar dos lugares las centenas.',
        'Haz una estimación rápida al final para comprobar que el tamaño del resultado tiene sentido.',
      ],
      example: 'Ejemplo: 230 × 24 → 230 × 4 = 920; 230 × 20 = 4 600; total = 5 520.',
    },
    questions: [
      {
        q: '6 384 × 7 = ?',
        a: '44 688',
        opts: ['44 688', '44 588', '43 688', '44 678'],
        explain: '6 384 × 7 = 44 688.',
        steps: [
          '6 000 × 7 = 42 000.',
          '300 × 7 = 2 100; 80 × 7 = 560; 4 × 7 = 28.',
          'Sumamos: 42 000 + 2 100 + 560 + 28 = 44 688.',
        ],
      },
      {
        q: '4 276 × 48 = ?',
        a: '205 248',
        opts: ['205 248', '205 148', '204 248', '215 248'],
        explain: '4 276 × 48 = 205 248.',
        steps: [
          'Producto por 8: 4 276 × 8 = 34 208.',
          'Producto por 40: 4 276 × 40 = 171 040.',
          'Suma de productos parciales: 34 208 + 171 040 = 205 248.',
        ],
      },
      {
        q: '8 352 × 76 = ?',
        a: '634 752',
        opts: ['634 752', '634 652', '624 752', '635 752'],
        explain: '8 352 × 76 = 634 752.',
        steps: [
          'Producto por 6: 8 352 × 6 = 50 112.',
          'Producto por 70: 8 352 × 70 = 584 640.',
          'Suma: 50 112 + 584 640 = 634 752.',
        ],
      },
      {
        q: '2 485 × 306 = ?',
        a: '760 410',
        opts: ['760 410', '89 460', '760 310', '750 410'],
        explain: '2 485 × 306 = 760 410.',
        steps: [
          'Producto por 6: 2 485 × 6 = 14 910.',
          'El 0 de las decenas aporta 0; pasamos a las centenas (× 300).',
          'Producto por 300: 2 485 × 300 = 745 500.',
          'Suma: 14 910 + 745 500 = 760 410.',
        ],
      },
      {
        q: '6 037 × 829 = ?',
        a: '5 004 673',
        opts: ['5 004 673', '5 004 573', '4 994 673', '5 014 673'],
        explain: '6 037 × 829 = 5 004 673.',
        steps: [
          '6 037 × 9 = 54 333.',
          '6 037 × 20 = 120 740.',
          '6 037 × 800 = 4 829 600.',
          'Suma total: 54 333 + 120 740 + 4 829 600 = 5 004 673.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 3 ====================
  {
    id: 'ficha-03',
    day: 3,
    number: 3,
    page: 2,
    sectionTitle: 'Divisiones y operaciones combinadas',
    title: '3. Divisiones',
    emoji: '➗',
    topic: 'division',
    theory: {
      heading: 'Divisiones con cociente y resto',
      summary:
        'Toma suficientes cifras del dividendo para que formen un número mayor o igual que el divisor, calcula cuántas veces cabe y baja la cifra siguiente.',
      steps: [
        'Si al bajar una cifra el número sigue siendo menor que el divisor, escribe 0 en el cociente y baja la siguiente.',
        'El resto final siempre debe ser menor que el divisor.',
        'Comprueba con la prueba de la división: divisor × cociente + resto = dividendo.',
      ],
      example: 'Ejemplo: 127 : 5 → Cociente: 25 · Resto: 2 (5 × 25 + 2 = 127).',
    },
    questions: [
      {
        q: 'Calcula el cociente y el resto de 48 672 : 8.',
        a: 'Cociente: 6 084 · Resto: 0',
        opts: [
          'Cociente: 6 084 · Resto: 0',
          'Cociente: 684 · Resto: 0',
          'Cociente: 6 084 · Resto: 4',
          'Cociente: 6 074 · Resto: 0',
        ],
        explain: '48 672 : 8 es exacta: cociente 6 084 y resto 0.',
        steps: [
          '48 : 8 = 6 (resto 0). Bajamos el 6: como 6 < 8, ponemos 0 en el cociente.',
          'Bajamos el 7 → 67 : 8 = 8 (resto 3).',
          'Bajamos el 2 → 32 : 8 = 4 (resto 0).',
          'Prueba: 8 × 6 084 + 0 = 48 672.',
        ],
      },
      {
        q: 'Calcula el cociente y el resto de 76 356 : 36.',
        a: 'Cociente: 2 121 · Resto: 0',
        opts: [
          'Cociente: 2 121 · Resto: 0',
          'Cociente: 2 120 · Resto: 36',
          'Cociente: 2 111 · Resto: 0',
          'Cociente: 2 121 · Resto: 6',
        ],
        explain: '76 356 : 36 es exacta: cociente 2 121 y resto 0.',
        steps: [
          '76 : 36 = 2 (resto 4). Bajamos el 3 → 43 : 36 = 1 (resto 7).',
          'Bajamos el 5 → 75 : 36 = 2 (resto 3).',
          'Bajamos el 6 → 36 : 36 = 1 (resto 0).',
          'Prueba: 36 × 2 121 = 76 356.',
        ],
      },
      {
        q: 'Calcula el cociente y el resto de 93 643 : 57.',
        a: 'Cociente: 1 642 · Resto: 49',
        opts: [
          'Cociente: 1 642 · Resto: 49',
          'Cociente: 1 642 · Resto: 39',
          'Cociente: 1 643 · Resto: 8',
          'Cociente: 1 632 · Resto: 49',
        ],
        explain: '93 643 : 57 tiene cociente 1 642 y resto 49.',
        steps: [
          '93 : 57 = 1 (resto 36) → 366 : 57 = 6 (resto 24).',
          '244 : 57 = 4 (resto 16) → 163 : 57 = 2 (resto 49).',
          'Como 49 < 57, la división termina.',
          'Prueba: 57 × 1 642 + 49 = 93 594 + 49 = 93 643.',
        ],
      },
      {
        q: 'Calcula el cociente y el resto de 158 604 : 124.',
        a: 'Cociente: 1 279 · Resto: 8',
        opts: [
          'Cociente: 1 279 · Resto: 8',
          'Cociente: 1 279 · Resto: 0',
          'Cociente: 1 278 · Resto: 132',
          'Cociente: 1 289 · Resto: 8',
        ],
        explain: '158 604 : 124 tiene cociente 1 279 y resto 8.',
        steps: [
          '158 : 124 = 1 (resto 34) → 346 : 124 = 2 (resto 98).',
          '980 : 124 = 7 (resto 112) → 1 124 : 124 = 9 (resto 8).',
          'Prueba: 124 × 1 279 + 8 = 158 596 + 8 = 158 604.',
        ],
      },
      {
        q: 'Calcula el cociente y el resto de 483 271 : 356.',
        a: 'Cociente: 1 357 · Resto: 179',
        opts: [
          'Cociente: 1 357 · Resto: 179',
          'Cociente: 1 357 · Resto: 169',
          'Cociente: 1 358 · Resto: 177',
          'Cociente: 1 347 · Resto: 179',
        ],
        explain: '483 271 : 356 tiene cociente 1 357 y resto 179.',
        steps: [
          '483 : 356 = 1 (resto 127) → 1 272 : 356 = 3 (resto 204).',
          '2 047 : 356 = 5 (resto 267) → 2 671 : 356 = 7 (resto 179).',
          'Prueba: 356 × 1 357 + 179 = 483 092 + 179 = 483 271.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 4 ====================
  {
    id: 'ficha-04',
    day: 4,
    number: 4,
    page: 2,
    sectionTitle: 'Divisiones y operaciones combinadas',
    title: '4. Operaciones combinadas',
    emoji: '🧮',
    topic: 'combinedOps',
    theory: {
      heading: 'Jerarquía de las operaciones combinadas',
      summary:
        'No se resuelve todo de izquierda a derecha a la vez: hay un orden estricto que siempre debes respetar.',
      steps: [
        '1.º Paréntesis (lo que está dentro se calcula primero).',
        '2.º Multiplicaciones y divisiones, de izquierda a derecha.',
        '3.º Sumas y restas, de izquierda a derecha.',
      ],
      example: 'Ejemplo: 20 − 3 × 4 + 5 = 20 − 12 + 5 = 8 + 5 = 13.',
    },
    questions: [
      {
        q: '48 − 6 × 5 + 12 = ?',
        a: '30',
        opts: ['30', '222', '6', '18'],
        explain: '48 − 6 × 5 + 12 = 30.',
        steps: [
          '1.º Multiplicación: 6 × 5 = 30.',
          '2.º Restas y sumas de izquierda a derecha: 48 − 30 + 12.',
          '48 − 30 = 18; 18 + 12 = 30.',
        ],
      },
      {
        q: '72 : 8 + 4 × 6 = ?',
        a: '33',
        opts: ['33', '78', '32', '27'],
        explain: '72 : 8 + 4 × 6 = 33.',
        steps: [
          '1.º División y multiplicación: 72 : 8 = 9 y 4 × 6 = 24.',
          '2.º Suma final: 9 + 24 = 33.',
        ],
      },
      {
        q: '96 − (18 + 6) × 3 = ?',
        a: '24',
        opts: ['24', '216', '36', '60'],
        explain: '96 − (18 + 6) × 3 = 24.',
        steps: [
          '1.º Paréntesis: 18 + 6 = 24.',
          '2.º Multiplicación: 24 × 3 = 72.',
          '3.º Resta final: 96 − 72 = 24.',
        ],
      },
      {
        q: '(84 − 24) : 5 + 7 × 3 = ?',
        a: '33',
        opts: ['33', '57', '30', '21'],
        explain: '(84 − 24) : 5 + 7 × 3 = 33.',
        steps: [
          '1.º Paréntesis: 84 − 24 = 60.',
          '2.º División y multiplicación: 60 : 5 = 12 y 7 × 3 = 21.',
          '3.º Suma final: 12 + 21 = 33.',
        ],
      },
      {
        q: '120 : (6 + 4) + 3 × (15 − 8) = ?',
        a: '33',
        opts: ['33', '35', '27', '105'],
        explain: '120 : (6 + 4) + 3 × (15 − 8) = 33.',
        steps: [
          '1.º Paréntesis: 6 + 4 = 10 y 15 − 8 = 7.',
          '2.º División y multiplicación: 120 : 10 = 12 y 3 × 7 = 21.',
          '3.º Suma final: 12 + 21 = 33.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 5 ====================
  {
    id: 'ficha-05',
    day: 5,
    number: 5,
    page: 3,
    sectionTitle: 'Múltiplos y divisores',
    title: '5. Mínimo común múltiplo (m.c.m.)',
    emoji: '🔁',
    topic: 'lcm',
    theory: {
      heading: 'Cómo calcular el mínimo común múltiplo (m.c.m.)',
      summary:
        'El m.c.m. de dos o más números es el menor múltiplo positivo que tienen en común.',
      steps: [
        'Método 1 (múltiplos): escribe los primeros múltiplos de cada número y elige el primero que coincide.',
        'Método 2 (factores primos): descompón cada número y multiplica los factores comunes y no comunes con su mayor exponente.',
      ],
      example: 'Ejemplo: 6 = 2 × 3 y 8 = 2³ → m.c.m.(6, 8) = 2³ × 3 = 24.',
    },
    questions: [
      {
        q: 'Calcula m.c.m. (12, 18) = ?',
        a: '36',
        opts: ['36', '6', '72', '24'],
        explain: 'm.c.m.(12, 18) = 36.',
        steps: [
          'Múltiplos de 12: 12, 24, 36, 48…',
          'Múltiplos de 18: 18, 36, 54…',
          'Por factores primos: 12 = 2² × 3 y 18 = 2 × 3² → 2² × 3² = 4 × 9 = 36.',
        ],
      },
      {
        q: 'Calcula m.c.m. (20, 30) = ?',
        a: '60',
        opts: ['60', '10', '120', '90'],
        explain: 'm.c.m.(20, 30) = 60.',
        steps: [
          'Múltiplos de 20: 20, 40, 60, 80…',
          'Múltiplos de 30: 30, 60, 90…',
          'El menor múltiplo común es 60.',
        ],
      },
      {
        q: 'Calcula m.c.m. (24, 36) = ?',
        a: '72',
        opts: ['72', '12', '144', '48'],
        explain: 'm.c.m.(24, 36) = 72.',
        steps: [
          '24 = 2³ × 3 y 36 = 2² × 3².',
          'Tomamos los factores con mayor exponente: 2³ × 3² = 8 × 9 = 72.',
        ],
      },
      {
        q: 'Calcula m.c.m. (15, 25, 40) = ?',
        a: '600',
        opts: ['600', '300', '200', '1 200'],
        explain: 'm.c.m.(15, 25, 40) = 600.',
        steps: [
          'Descomposición: 15 = 3 × 5; 25 = 5²; 40 = 2³ × 5.',
          'Factores comunes y no comunes con mayor exponente: 2³ × 3 × 5².',
          'Calculamos: 8 × 3 × 25 = 24 × 25 = 600.',
        ],
      },
      {
        q: 'Calcula m.c.m. (18, 24, 30) = ?',
        a: '360',
        opts: ['360', '180', '720', '120'],
        explain: 'm.c.m.(18, 24, 30) = 360.',
        steps: [
          'Descomposición: 18 = 2 × 3²; 24 = 2³ × 3; 30 = 2 × 3 × 5.',
          'Tomamos mayor exponente de cada factor: 2³ × 3² × 5.',
          'Calculamos: 8 × 9 × 5 = 72 × 5 = 360.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 6 ====================
  {
    id: 'ficha-06',
    day: 6,
    number: 6,
    page: 3,
    sectionTitle: 'Múltiplos y divisores',
    title: '6. Máximo común divisor (m.c.d.)',
    emoji: '🧩',
    topic: 'gcd',
    theory: {
      heading: 'Cómo calcular el máximo común divisor (m.c.d.)',
      summary:
        'El m.c.d. de dos o más números es el mayor número que los divide a todos de forma exacta.',
      steps: [
        'Método 1 (divisores): escribe todos los divisores de cada número y elige el mayor que aparece en todos.',
        'Método 2 (factores primos): multiplica SOLO los factores primos comunes con su menor exponente.',
      ],
      example: 'Ejemplo: 24 = 2³ × 3 y 40 = 2³ × 5 → m.c.d.(24, 40) = 2³ = 8.',
    },
    questions: [
      {
        q: 'Calcula m.c.d. (36, 48) = ?',
        a: '12',
        opts: ['12', '6', '24', '144'],
        explain: 'm.c.d.(36, 48) = 12.',
        steps: [
          '36 = 2² × 3² y 48 = 2⁴ × 3.',
          'Factores comunes con menor exponente: 2² × 3 = 4 × 3 = 12.',
          'Comprobación: 36 : 12 = 3 y 48 : 12 = 4 (3 y 4 ya no tienen divisor común mayor que 1).',
        ],
      },
      {
        q: 'Calcula m.c.d. (42, 70) = ?',
        a: '14',
        opts: ['14', '7', '21', '28'],
        explain: 'm.c.d.(42, 70) = 14.',
        steps: [
          '42 = 2 × 3 × 7 y 70 = 2 × 5 × 7.',
          'Factores comunes con menor exponente: 2 × 7 = 14.',
          'Comprobación: 42 : 14 = 3 y 70 : 14 = 5.',
        ],
      },
      {
        q: 'Calcula m.c.d. (60, 84) = ?',
        a: '12',
        opts: ['12', '6', '24', '15'],
        explain: 'm.c.d.(60, 84) = 12.',
        steps: [
          '60 = 2² × 3 × 5 y 84 = 2² × 3 × 7.',
          'Factores comunes: 2² × 3 = 4 × 3 = 12.',
          'Comprobación: 60 : 12 = 5 y 84 : 12 = 7.',
        ],
      },
      {
        q: 'Calcula m.c.d. (48, 72, 96) = ?',
        a: '24',
        opts: ['24', '12', '48', '8'],
        explain: 'm.c.d.(48, 72, 96) = 24.',
        steps: [
          '48 = 2⁴ × 3; 72 = 2³ × 3²; 96 = 2⁵ × 3.',
          'Factores comunes con menor exponente: 2³ × 3 = 8 × 3 = 24.',
          'Comprobación: 48 : 24 = 2, 72 : 24 = 3 y 96 : 24 = 4.',
        ],
      },
      {
        q: 'Calcula m.c.d. (45, 75, 105) = ?',
        a: '15',
        opts: ['15', '5', '30', '45'],
        explain: 'm.c.d.(45, 75, 105) = 15.',
        steps: [
          '45 = 3² × 5; 75 = 3 × 5²; 105 = 3 × 5 × 7.',
          'Factores comunes con menor exponente: 3 × 5 = 15.',
          'Comprobación: 45 : 15 = 3, 75 : 15 = 5 y 105 : 15 = 7.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 7 ====================
  {
    id: 'ficha-07',
    day: 7,
    number: 7,
    page: 4,
    sectionTitle: 'Fracciones: igual denominador',
    title: '7. Fracciones equivalentes',
    emoji: '⚖️',
    topic: 'fractionsIntro',
    theory: {
      heading: 'Cómo completar fracciones equivalentes',
      summary:
        'Dos fracciones son equivalentes cuando representan la misma cantidad. Se obtienen multiplicando (amplificar) o dividiendo (simplificar) numerador y denominador por el mismo número.',
      steps: [
        'Compara los dos números conocidos (ambos numeradores o ambos denominadores) para ver por cuánto se multiplicó o dividió.',
        'Aplica exactamente la misma operación (× o :) al otro término.',
        'Comprueba con los productos cruzados: a × d debe ser igual a b × c.',
      ],
      example: 'Ejemplo: 2/3 = ___/12 → como 3 × 4 = 12, hacemos 2 × 4 = 8 → 8/12.',
    },
    questions: [
      {
        q: 'Completa el hueco: 3/5 = ___/20',
        a: '12',
        opts: ['12', '15', '9', '18'],
        explain: '3/5 = 12/20.',
        steps: [
          'Denominadores: de 5 a 20 hemos multiplicado por 4 (5 × 4 = 20).',
          'Multiplicamos también el numerador por 4: 3 × 4 = 12.',
          'Comprobación en cruz: 3 × 20 = 60 y 5 × 12 = 60.',
        ],
      },
      {
        q: 'Completa el hueco: ___/24 = 5/8',
        a: '15',
        opts: ['15', '12', '16', '20'],
        explain: '15/24 = 5/8.',
        steps: [
          'Denominadores: 8 × 3 = 24.',
          'Multiplicamos el numerador 5 por 3: 5 × 3 = 15.',
          'Comprobación en cruz: 15 × 8 = 120 y 24 × 5 = 120.',
        ],
      },
      {
        q: 'Completa el hueco: 7/9 = 21/___',
        a: '27',
        opts: ['27', '18', '24', '36'],
        explain: '7/9 = 21/27.',
        steps: [
          'Numeradores: de 7 a 21 hemos multiplicado por 3 (7 × 3 = 21).',
          'Multiplicamos el denominador por 3: 9 × 3 = 27.',
          'Comprobación en cruz: 7 × 27 = 189 y 9 × 21 = 189.',
        ],
      },
      {
        q: 'Completa el hueco: 18/30 = ___/5',
        a: '3',
        opts: ['3', '6', '4', '2'],
        explain: '18/30 = 3/5.',
        steps: [
          'Denominadores: de 30 a 5 hemos dividido entre 6 (30 : 6 = 5).',
          'Dividimos el numerador entre 6: 18 : 6 = 3.',
          'Comprobación en cruz: 18 × 5 = 90 y 30 × 3 = 90.',
        ],
      },
      {
        q: 'Completa el hueco: ___/42 = 4/7',
        a: '24',
        opts: ['24', '28', '18', '21'],
        explain: '24/42 = 4/7.',
        steps: [
          'Denominadores: 7 × 6 = 42.',
          'Multiplicamos el numerador 4 por 6: 4 × 6 = 24.',
          'Comprobación en cruz: 24 × 7 = 168 y 42 × 4 = 168.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 8 ====================
  {
    id: 'ficha-08',
    day: 8,
    number: 8,
    page: 4,
    sectionTitle: 'Fracciones: igual denominador',
    title: '8. Sumas con igual denominador',
    emoji: '🍕',
    topic: 'fractionsAddSub',
    theory: {
      heading: 'Sumar fracciones con el mismo denominador',
      summary:
        'Cuando las fracciones tienen el mismo denominador, se suman los numeradores y se deja el mismo denominador.',
      steps: [
        'Suma solo los numeradores (¡nunca sumes los denominadores!).',
        'Mantén el denominador igual.',
        'Revisa si numerador y denominador se pueden dividir por un mismo número para simplificar hasta la fracción irreducible.',
      ],
      example: 'Ejemplo: 5/12 + 3/12 = 8/12 → dividiendo entre 4 queda 2/3.',
    },
    questions: [
      {
        q: '3/11 + 5/11 = ? (simplificada)',
        a: '8/11',
        opts: ['8/11', '8/22', '9/11', '7/11'],
        explain: '3/11 + 5/11 = 8/11.',
        steps: [
          'Sumamos numeradores: 3 + 5 = 8, y dejamos el denominador 11.',
          'Resultado: 8/11 (ya es irreducible porque m.c.d.(8, 11) = 1).',
        ],
      },
      {
        q: '7/15 + 4/15 = ? (simplificada)',
        a: '11/15',
        opts: ['11/15', '11/30', '12/15', '10/15'],
        explain: '7/15 + 4/15 = 11/15.',
        steps: [
          'Sumamos numeradores: 7 + 4 = 11, y dejamos el denominador 15.',
          '11/15 ya es irreducible porque 11 es primo y no divide a 15.',
        ],
      },
      {
        q: '9/14 + 8/14 = ? (simplificada)',
        a: '17/14',
        opts: ['17/14', '17/28', '16/14', '15/14'],
        explain: '9/14 + 8/14 = 17/14.',
        steps: [
          'Sumamos numeradores: 9 + 8 = 17, manteniendo el denominador 14.',
          '17/14 es una fracción impropia irreducible (17 es primo).',
        ],
      },
      {
        q: '11/18 + 4/18 = ? (simplificada)',
        a: '5/6',
        opts: ['5/6', '15/36', '14/18', '3/4'],
        explain: '11/18 + 4/18 = 15/18 = 5/6.',
        steps: [
          'Sumamos numeradores: 11 + 4 = 15 → 15/18.',
          'Simplificamos dividiendo numerador y denominador entre 3: 15 : 3 = 5 y 18 : 3 = 6.',
          'Resultado irreducible: 5/6.',
        ],
      },
      {
        q: '13/20 + 9/20 = ? (simplificada)',
        a: '11/10',
        opts: ['11/10', '22/40', '12/10', '21/20'],
        explain: '13/20 + 9/20 = 22/20 = 11/10.',
        steps: [
          'Sumamos numeradores: 13 + 9 = 22 → 22/20.',
          'Simplificamos dividiendo ambos términos entre 2: 22 : 2 = 11 y 20 : 2 = 10.',
          'Resultado irreducible: 11/10.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 9 ====================
  {
    id: 'ficha-09',
    day: 9,
    number: 9,
    page: 4,
    sectionTitle: 'Fracciones: igual denominador',
    title: '9. Restas con igual denominador',
    emoji: '✂️',
    topic: 'fractionsAddSub',
    theory: {
      heading: 'Restar fracciones con el mismo denominador',
      summary:
        'Se restan los numeradores y se conserva el denominador común; al final se simplifica si es posible.',
      steps: [
        'Resta el segundo numerador al primero.',
        'Conserva el mismo denominador.',
        'Simplifica dividiendo entre el m.c.d. (si numerador y denominador son iguales, la fracción vale 1).',
      ],
      example: 'Ejemplo: 9/10 − 3/10 = 6/10 → dividiendo entre 2 queda 3/5.',
    },
    questions: [
      {
        q: '8/13 − 3/13 = ? (simplificada)',
        a: '5/13',
        opts: ['5/13', '11/13', '5/26', '4/13'],
        explain: '8/13 − 3/13 = 5/13.',
        steps: [
          'Restamos numeradores: 8 − 3 = 5, manteniendo el denominador 13.',
          'Resultado: 5/13 (irreducible).',
        ],
      },
      {
        q: '11/16 − 5/16 = ? (simplificada)',
        a: '3/8',
        opts: ['3/8', '1/2', '5/8', '3/16'],
        explain: '11/16 − 5/16 = 6/16 = 3/8.',
        steps: [
          'Restamos numeradores: 11 − 5 = 6 → 6/16.',
          'Simplificamos entre 2: 6 : 2 = 3 y 16 : 2 = 8 → 3/8.',
        ],
      },
      {
        q: '15/19 − 7/19 = ? (simplificada)',
        a: '8/19',
        opts: ['8/19', '9/19', '7/19', '22/19'],
        explain: '15/19 − 7/19 = 8/19.',
        steps: [
          'Restamos numeradores: 15 − 7 = 8, manteniendo el denominador 19.',
          'Resultado: 8/19 (irreducible porque 19 es primo).',
        ],
      },
      {
        q: '21/24 − 9/24 = ? (simplificada)',
        a: '1/2',
        opts: ['1/2', '1/3', '3/4', '5/12'],
        explain: '21/24 − 9/24 = 12/24 = 1/2.',
        steps: [
          'Restamos numeradores: 21 − 9 = 12 → 12/24.',
          'Simplificamos dividiendo entre 12: 12 : 12 = 1 y 24 : 12 = 2 → 1/2.',
        ],
      },
      {
        q: '17/12 − 5/12 = ? (simplificada)',
        a: '1',
        opts: ['1', '11/12', '5/6', '2'],
        explain: '17/12 − 5/12 = 12/12 = 1.',
        steps: [
          'Restamos numeradores: 17 − 5 = 12 → 12/12.',
          'Cuando numerador y denominador son iguales, la fracción equivale a 1.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 10 ====================
  {
    id: 'ficha-10',
    day: 10,
    number: 10,
    page: 5,
    sectionTitle: 'Fracciones: distinto denominador',
    title: '10. Sumas con distinto denominador',
    emoji: '➕',
    topic: 'fractionsAddSub',
    theory: {
      heading: 'Sumar fracciones con distinto denominador',
      summary:
        'Antes de sumar, convierte las fracciones en equivalentes con el mismo denominador usando el m.c.m.',
      steps: [
        '1.º Calcula el m.c.m. de los denominadores (ese será el denominador común).',
        '2.º Transforma cada fracción: divide el m.c.m. entre su denominador y multiplica por su numerador.',
        '3.º Suma los nuevos numeradores y simplifica al final si es posible.',
      ],
      example: 'Ejemplo: 1/2 + 1/3 → m.c.m.(2, 3) = 6 → 3/6 + 2/6 = 5/6.',
    },
    questions: [
      {
        q: '3/4 + 5/6 = ? (simplificada)',
        a: '19/12',
        opts: ['19/12', '8/10', '17/12', '4/3'],
        explain: '3/4 + 5/6 = 9/12 + 10/12 = 19/12.',
        steps: [
          'm.c.m.(4, 6) = 12.',
          'Convertimos: 3/4 = 9/12 (× 3) y 5/6 = 10/12 (× 2).',
          'Sumamos: 9/12 + 10/12 = 19/12 (irreducible).',
        ],
      },
      {
        q: '5/8 + 7/12 = ? (simplificada)',
        a: '29/24',
        opts: ['29/24', '12/20', '27/24', '13/12'],
        explain: '5/8 + 7/12 = 15/24 + 14/24 = 29/24.',
        steps: [
          'm.c.m.(8, 12) = 24.',
          'Convertimos: 5/8 = 15/24 (× 3) y 7/12 = 14/24 (× 2).',
          'Sumamos: 15/24 + 14/24 = 29/24 (irreducible porque 29 es primo).',
        ],
      },
      {
        q: '7/10 + 3/5 = ? (simplificada)',
        a: '13/10',
        opts: ['13/10', '10/15', '11/10', '6/5'],
        explain: '7/10 + 3/5 = 7/10 + 6/10 = 13/10.',
        steps: [
          'm.c.m.(10, 5) = 10.',
          'Convertimos 3/5 = 6/10 (× 2).',
          'Sumamos: 7/10 + 6/10 = 13/10 (irreducible).',
        ],
      },
      {
        q: '11/15 + 2/9 = ? (simplificada)',
        a: '43/45',
        opts: ['43/45', '13/24', '41/45', '14/15'],
        explain: '11/15 + 2/9 = 33/45 + 10/45 = 43/45.',
        steps: [
          'm.c.m.(15, 9) = 45.',
          'Convertimos: 11/15 = 33/45 (× 3) y 2/9 = 10/45 (× 5).',
          'Sumamos: 33/45 + 10/45 = 43/45 (irreducible porque 43 es primo).',
        ],
      },
      {
        q: '5/6 + 7/14 = ? (simplificada)',
        a: '4/3',
        opts: ['4/3', '12/20', '5/4', '7/6'],
        explain: '5/6 + 7/14 = 5/6 + 1/2 = 8/6 = 4/3.',
        steps: [
          'm.c.m.(6, 14) = 42 (o simplificamos primero 7/14 = 1/2).',
          'Con denominador 42: 5/6 = 35/42 y 7/14 = 21/42 → 35/42 + 21/42 = 56/42.',
          'Simplificamos 56/42 dividiendo entre 14: 56 : 14 = 4 y 42 : 14 = 3 → 4/3.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 11 ====================
  {
    id: 'ficha-11',
    day: 11,
    number: 11,
    page: 5,
    sectionTitle: 'Fracciones: distinto denominador',
    title: '11. Restas con distinto denominador',
    emoji: '📐',
    topic: 'fractionsAddSub',
    theory: {
      heading: 'Restar fracciones con distinto denominador',
      summary:
        'Igual que en la suma: busca primero un denominador común con el m.c.m., transforma ambas fracciones, resta los numeradores y simplifica.',
      steps: [
        '1.º Calcula el m.c.m. de los dos denominadores.',
        '2.º Halla las fracciones equivalentes con ese denominador.',
        '3.º Resta los numeradores y comprueba si el resultado se puede simplificar.',
      ],
      example: 'Ejemplo: 3/4 − 1/6 → m.c.m.(4, 6) = 12 → 9/12 − 2/12 = 7/12.',
    },
    questions: [
      {
        q: '7/8 − 1/6 = ? (simplificada)',
        a: '17/24',
        opts: ['17/24', '6/2', '3/4', '19/24'],
        explain: '7/8 − 1/6 = 21/24 − 4/24 = 17/24.',
        steps: [
          'm.c.m.(8, 6) = 24.',
          'Convertimos: 7/8 = 21/24 (× 3) y 1/6 = 4/24 (× 4).',
          'Restamos: 21/24 − 4/24 = 17/24 (irreducible).',
        ],
      },
      {
        q: '11/12 − 3/8 = ? (simplificada)',
        a: '13/24',
        opts: ['13/24', '8/4', '7/12', '11/24'],
        explain: '11/12 − 3/8 = 22/24 − 9/24 = 13/24.',
        steps: [
          'm.c.m.(12, 8) = 24.',
          'Convertimos: 11/12 = 22/24 (× 2) y 3/8 = 9/24 (× 3).',
          'Restamos: 22/24 − 9/24 = 13/24 (irreducible).',
        ],
      },
      {
        q: '9/10 − 2/15 = ? (simplificada)',
        a: '23/30',
        opts: ['23/30', '7/5', '7/10', '21/30'],
        explain: '9/10 − 2/15 = 27/30 − 4/30 = 23/30.',
        steps: [
          'm.c.m.(10, 15) = 30.',
          'Convertimos: 9/10 = 27/30 (× 3) y 2/15 = 4/30 (× 2).',
          'Restamos: 27/30 − 4/30 = 23/30 (irreducible).',
        ],
      },
      {
        q: '13/18 − 5/12 = ? (simplificada)',
        a: '11/36',
        opts: ['11/36', '4/3', '1/3', '13/36'],
        explain: '13/18 − 5/12 = 26/36 − 15/36 = 11/36.',
        steps: [
          'm.c.m.(18, 12) = 36.',
          'Convertimos: 13/18 = 26/36 (× 2) y 5/12 = 15/36 (× 3).',
          'Restamos: 26/36 − 15/36 = 11/36 (irreducible).',
        ],
      },
      {
        q: '17/20 − 3/7 = ? (simplificada)',
        a: '59/140',
        opts: ['59/140', '14/13', '61/140', '49/140'],
        explain: '17/20 − 3/7 = 119/140 − 60/140 = 59/140.',
        steps: [
          'Como 20 y 7 son primos entre sí, m.c.m.(20, 7) = 140.',
          'Convertimos: 17/20 = 119/140 (× 7) y 3/7 = 60/140 (× 20).',
          'Restamos: 119/140 − 60/140 = 59/140 (irreducible porque 59 es primo).',
        ],
      },
    ],
  },

  // ==================== BLOQUE 12 ====================
  {
    id: 'ficha-12',
    day: 12,
    number: 12,
    page: 6,
    sectionTitle: 'Fracciones: multiplicación y división',
    title: '12. Multiplicación de fracciones',
    emoji: '🎯',
    topic: 'fractionsMulDiv',
    theory: {
      heading: 'Cómo multiplicar fracciones',
      summary:
        'Para multiplicar dos fracciones NO hace falta denominador común: se multiplica en línea (numerador × numerador y denominador × denominador).',
      steps: [
        'Multiplica los dos numeradores para obtener el nuevo numerador.',
        'Multiplica los dos denominadores para obtener el nuevo denominador.',
        'Simplifica siempre el resultado hasta la fracción irreducible (también puedes simplificar antes en cruz).',
      ],
      example: 'Ejemplo: 2/5 × 10/3 = (2 × 10)/(5 × 3) = 20/15 = 4/3.',
    },
    questions: [
      {
        q: '3/5 × 7/9 = ? (simplificada)',
        a: '7/15',
        opts: ['7/15', '27/35', '10/14', '21/40'],
        explain: '3/5 × 7/9 = 21/45 = 7/15.',
        steps: [
          'Multiplicamos en línea: (3 × 7)/(5 × 9) = 21/45.',
          'Simplificamos dividiendo numerador y denominador entre 3: 21 : 3 = 7 y 45 : 3 = 15.',
          'Resultado irreducible: 7/15.',
        ],
      },
      {
        q: '5/8 × 4/15 = ? (simplificada)',
        a: '1/6',
        opts: ['1/6', '1/3', '2/9', '5/24'],
        explain: '5/8 × 4/15 = 20/120 = 1/6.',
        steps: [
          'Multiplicamos en línea: (5 × 4)/(8 × 15) = 20/120.',
          'Simplificamos dividiendo entre 20: 20 : 20 = 1 y 120 : 20 = 6 → 1/6.',
        ],
      },
      {
        q: '9/14 × 7/12 = ? (simplificada)',
        a: '3/8',
        opts: ['3/8', '3/4', '9/16', '7/16'],
        explain: '9/14 × 7/12 = 63/168 = 3/8.',
        steps: [
          'Multiplicamos en línea: (9 × 7)/(14 × 12) = 63/168.',
          'Simplificamos entre 21 (o primero entre 7 → 9/24, y luego entre 3 → 3/8).',
          'Resultado irreducible: 3/8.',
        ],
      },
      {
        q: '11/18 × 6/22 = ? (simplificada)',
        a: '1/6',
        opts: ['1/6', '1/3', '1/12', '2/9'],
        explain: '11/18 × 6/22 = 66/396 = 1/6.',
        steps: [
          'Multiplicamos en línea: (11 × 6)/(18 × 22) = 66/396.',
          'Truco simplificando antes: 11/22 = 1/2 y 6/18 = 1/3 → (1 × 1)/(3 × 2) = 1/6.',
        ],
      },
      {
        q: '15/16 × 24/25 = ? (simplificada)',
        a: '9/10',
        opts: ['9/10', '3/5', '4/5', '7/10'],
        explain: '15/16 × 24/25 = 360/400 = 9/10.',
        steps: [
          'Multiplicamos en línea: (15 × 24)/(16 × 25) = 360/400.',
          'Simplificamos entre 40: 360 : 40 = 9 y 400 : 40 = 10 → 9/10.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 13 ====================
  {
    id: 'ficha-13',
    day: 13,
    number: 13,
    page: 6,
    sectionTitle: 'Fracciones: multiplicación y división',
    title: '13. División de fracciones',
    emoji: '🔀',
    topic: 'fractionsMulDiv',
    theory: {
      heading: 'Cómo dividir fracciones',
      summary:
        'Para dividir dos fracciones, se multiplica en cruz (o se multiplica la primera por la inversa de la segunda) y se simplifica.',
      steps: [
        'Numerador del resultado = numerador de la 1.ª × denominador de la 2.ª.',
        'Denominador del resultado = denominador de la 1.ª × numerador de la 2.ª.',
        'Simplifica siempre la fracción final hasta hacerla irreducible.',
      ],
      example: 'Ejemplo: 3/5 : 2/7 = (3 × 7)/(5 × 2) = 21/10.',
    },
    questions: [
      {
        q: '3/4 : 2/5 = ? (simplificada)',
        a: '15/8',
        opts: ['15/8', '3/10', '8/15', '5/6'],
        explain: '3/4 : 2/5 = (3 × 5)/(4 × 2) = 15/8.',
        steps: [
          'Multiplicamos en cruz: (3 × 5)/(4 × 2) = 15/8.',
          '15/8 ya es irreducible.',
        ],
      },
      {
        q: '7/9 : 14/15 = ? (simplificada)',
        a: '5/6',
        opts: ['5/6', '6/5', '7/15', '2/3'],
        explain: '7/9 : 14/15 = 105/126 = 5/6.',
        steps: [
          'Multiplicamos en cruz: (7 × 15)/(9 × 14) = 105/126.',
          'Simplificamos entre 21 (primero entre 7 → 15/18, luego entre 3 → 5/6).',
          'Resultado irreducible: 5/6.',
        ],
      },
      {
        q: '5/12 : 10/18 = ? (simplificada)',
        a: '3/4',
        opts: ['3/4', '4/3', '5/12', '1/2'],
        explain: '5/12 : 10/18 = 90/120 = 3/4.',
        steps: [
          'Multiplicamos en cruz: (5 × 18)/(12 × 10) = 90/120.',
          'Simplificamos dividiendo entre 30: 90 : 30 = 3 y 120 : 30 = 4 → 3/4.',
        ],
      },
      {
        q: '11/16 : 33/8 = ? (simplificada)',
        a: '1/6',
        opts: ['1/6', '6', '1/3', '1/2'],
        explain: '11/16 : 33/8 = 88/528 = 1/6.',
        steps: [
          'Multiplicamos en cruz: (11 × 8)/(16 × 33) = 88/528.',
          'Simplificamos: 11/33 = 1/3 y 8/16 = 1/2 → (1 × 1)/(2 × 3) = 1/6.',
        ],
      },
      {
        q: '21/25 : 14/15 = ? (simplificada)',
        a: '9/10',
        opts: ['9/10', '10/9', '3/5', '7/10'],
        explain: '21/25 : 14/15 = 315/350 = 9/10.',
        steps: [
          'Multiplicamos en cruz: (21 × 15)/(25 × 14) = 315/350.',
          'Simplificamos entre 35 (primero entre 5 → 63/70, luego entre 7 → 9/10).',
          'Resultado irreducible: 9/10.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 14 ====================
  {
    id: 'ficha-14',
    day: 14,
    number: 14,
    page: 7,
    sectionTitle: 'Unidad seguida de ceros',
    title: '14. Multiplicación por 10, 100, 1 000…',
    emoji: '🚀',
    topic: 'decimalsMulDiv',
    theory: {
      heading: 'Multiplicar por la unidad seguida de ceros',
      summary:
        'Al multiplicar por 10, 100, 1 000 o 10 000, el número se hace más grande: mueve la coma decimal hacia la DERECHA tantos lugares como ceros haya.',
      steps: [
        'Cuenta los ceros (10 → 1 lugar, 100 → 2 lugares, 1 000 → 3 lugares, 10 000 → 4 lugares).',
        'Desplaza la coma hacia la derecha esos lugares.',
        'Si te faltan cifras a la derecha, completa con ceros.',
      ],
      example: 'Ejemplo: 6,25 × 1 000 → movemos 3 lugares a la derecha → 6 250.',
    },
    questions: [
      {
        q: '83 × 10 = ?',
        a: '830',
        opts: ['830', '8 300', '8,3', '83'],
        explain: '83 × 10 = 830.',
        steps: [
          '10 tiene 1 cero.',
          'Como 83 es natural, añadimos un cero a la derecha: 830.',
        ],
      },
      {
        q: '4,67 × 100 = ?',
        a: '467',
        opts: ['467', '46,7', '4 670', '0,0467'],
        explain: '4,67 × 100 = 467.',
        steps: [
          '100 tiene 2 ceros.',
          'Desplazamos la coma 2 lugares a la derecha: 4,67 → 46,7 → 467.',
        ],
      },
      {
        q: '0,305 × 1 000 = ?',
        a: '305',
        opts: ['305', '30,5', '3 050', '3,05'],
        explain: '0,305 × 1 000 = 305.',
        steps: [
          '1 000 tiene 3 ceros.',
          'Desplazamos la coma 3 lugares a la derecha: 0,305 → 3,05 → 30,5 → 305.',
        ],
      },
      {
        q: '27,8 × 1 000 = ?',
        a: '27 800',
        opts: ['27 800', '2 780', '278', '278 000'],
        explain: '27,8 × 1 000 = 27 800.',
        steps: [
          '1 000 tiene 3 ceros.',
          '1 lugar quita la coma (278) y los 2 lugares restantes añaden dos ceros → 27 800.',
        ],
      },
      {
        q: '0,042 × 10 000 = ?',
        a: '420',
        opts: ['420', '42', '4 200', '4,2'],
        explain: '0,042 × 10 000 = 420.',
        steps: [
          '10 000 tiene 4 ceros.',
          '3 lugares a la derecha llevan 0,042 a 42; el 4.º lugar añade un cero → 420.',
        ],
      },
    ],
  },

  // ==================== BLOQUE 15 ====================
  {
    id: 'ficha-15',
    day: 15,
    number: 15,
    page: 7,
    sectionTitle: 'Unidad seguida de ceros',
    title: '15. División entre 10, 100, 1 000…',
    emoji: '🎯',
    topic: 'decimalsMulDiv',
    theory: {
      heading: 'Dividir entre la unidad seguida de ceros',
      summary:
        'Al dividir entre 10, 100, 1 000 o 10 000, el número se hace más pequeño: mueve la coma decimal hacia la IZQUIERDA tantos lugares como ceros haya.',
      steps: [
        'Cuenta los ceros del divisor (10 → 1, 100 → 2, 1 000 → 3, 10 000 → 4).',
        'Desplaza la coma hacia la izquierda esos lugares (si es un número entero, la coma parte desde su derecha).',
        'Si faltan cifras a la izquierda, añade ceros delante y pon 0, al inicio.',
      ],
      example: 'Ejemplo: 27,5 : 100 → movemos 2 lugares a la izquierda → 0,275.',
    },
    questions: [
      {
        q: '8 450 : 10 = ?',
        a: '845',
        opts: ['845', '84,5', '84 500', '8,45'],
        explain: '8 450 : 10 = 845.',
        steps: [
          '10 tiene 1 cero.',
          'Desplazamos 1 lugar a la izquierda (o quitamos un cero final): 8 450 → 845.',
        ],
      },
      {
        q: '576 : 100 = ?',
        a: '5,76',
        opts: ['5,76', '57,6', '0,576', '57 600'],
        explain: '576 : 100 = 5,76.',
        steps: [
          '100 tiene 2 ceros.',
          'Partiendo de la derecha de 576, movemos la coma 2 lugares a la izquierda: 5,76.',
        ],
      },
      {
        q: '27,5 : 100 = ?',
        a: '0,275',
        opts: ['0,275', '2,75', '0,0275', '2 750'],
        explain: '27,5 : 100 = 0,275.',
        steps: [
          '100 tiene 2 ceros.',
          'Movemos la coma 2 lugares a la izquierda: 27,5 → 2,75 → 0,275.',
        ],
      },
      {
        q: '4,82 : 1 000 = ?',
        a: '0,00482',
        opts: ['0,00482', '0,0482', '0,482', '0,000482'],
        explain: '4,82 : 1 000 = 0,00482.',
        steps: [
          '1 000 tiene 3 ceros.',
          'Movemos la coma 3 lugares a la izquierda: 4,82 → 0,482 → 0,0482 → 0,00482.',
        ],
      },
      {
        q: '307,6 : 10 000 = ?',
        a: '0,03076',
        opts: ['0,03076', '0,3076', '0,003076', '3,076'],
        explain: '307,6 : 10 000 = 0,03076.',
        steps: [
          '10 000 tiene 4 ceros.',
          '3 lugares a la izquierda llevan 307,6 a 0,3076; el 4.º lugar añade un cero tras la coma → 0,03076.',
        ],
      },
    ],
  },
];

export function getWorksheetBlockById(id) {
  return FICHA_REPASO_BLOCKS.find((block) => block.id === id) || null;
}

export function getNextRecommendedBlock(worksheetProgress = {}) {
  const next = FICHA_REPASO_BLOCKS.find(
    (block) => !worksheetProgress?.[block.id]?.completedAt
  );
  return next || FICHA_REPASO_BLOCKS[FICHA_REPASO_BLOCKS.length - 1];
}

export function getWorksheetStats(worksheetProgress = {}) {
  const totalBlocks = FICHA_REPASO_BLOCKS.length;
  let completedCount = 0;
  for (const block of FICHA_REPASO_BLOCKS) {
    if (worksheetProgress?.[block.id]?.completedAt) {
      completedCount += 1;
    }
  }
  return {
    completedCount,
    totalBlocks,
    pct: totalBlocks > 0 ? Math.round((completedCount / totalBlocks) * 100) : 0,
    allDone: completedCount === totalBlocks,
  };
}
