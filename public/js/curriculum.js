export const SUBJECTS = [
  {
    id: 'basics',
    name: 'Entrenamiento básico',
    emoji: '⚡',
    desc: 'Tablas, multiplicaciones y divisiones exactas',
    topics: ['multiplication', 'division'],
    available: true,
    tag: 'Disponible',
  },
  {
    id: 'u1',
    name: '1 · Una entre cien mil millones',
    emoji: '🔢',
    desc: 'Números > 6 cifras, suma/resta, multiplicación/división, potencias y combinadas',
    topics: ['bigNumbers', 'addSubProps', 'mulDivProps', 'powers', 'combinedOps'],
    available: true,
    tag: 'Disponible · páginas 8–19',
  },
  {
    id: 'u2',
    name: '2 · Divide y vencerás',
    emoji: '🧩',
    desc: 'Múltiplos, divisores, divisibilidad, primos, m.c.m. y m.c.d.',
    topics: ['multiples', 'divisors', 'divisibility', 'primes', 'lcm', 'gcd'],
    available: true,
    tag: 'Disponible · páginas 26–39',
  },
  {
    id: 'u3',
    name: '3 · A una décima del oro',
    emoji: '🍕',
    desc: 'Fracciones, operaciones con fracciones y números decimales',
    topics: [
      'fractionsIntro',
      'fractionsCompare',
      'fractionsAddSub',
      'fractionsMulDiv',
      'decimalsIntro',
      'decimalsAddSub',
      'decimalsMulDiv',
    ],
    available: true,
    tag: 'Disponible · páginas 44–61',
  },
  {
    id: 'u4',
    name: '4 · En la exacta proporción',
    emoji: '⚖️',
    desc: 'Proporcionalidad directa, porcentajes y escalas',
    topics: [],
    available: false,
    tag: '2.º trimestre · pendiente',
  },
  {
    id: 'u5',
    name: '5 · Tan iguales, tan diferentes',
    emoji: '📍',
    desc: 'Coordenadas cartesianas, traslaciones, simetrías, giros y semejanza',
    topics: [],
    available: false,
    tag: '2.º trimestre · pendiente',
  },
  {
    id: 'u6',
    name: '6 · Es hora de dar un giro',
    emoji: '📐',
    desc: 'Medir y operar con ángulos y tiempos',
    topics: [],
    available: false,
    tag: '2.º trimestre · pendiente',
  },
  {
    id: 'u7',
    name: '7 · El mejor brik',
    emoji: '🧊',
    desc: 'Volúmenes, capacidades, poliedros, prismas, pirámides y cuerpos redondos',
    topics: [],
    available: false,
    tag: '3.er trimestre · pendiente',
  },
  {
    id: 'u8',
    name: '8 · Un trébol de cuatro hojas',
    emoji: '📊',
    desc: 'Datos estadísticos, media, moda, mediana, rango y probabilidades',
    topics: [],
    available: false,
    tag: '3.er trimestre · pendiente',
  },
  {
    id: 'u9',
    name: '9 · Virus y bacterias',
    emoji: '🧠',
    desc: 'Patrones, secuencias, bucles, condiciones y variables',
    topics: [],
    available: false,
    tag: '3.er trimestre · pendiente',
  },
];

export const TOPIC_NAMES = {
  multiplication: 'Multiplicación',
  division: 'División',
  bigNumbers: 'Números de más de 6 cifras',
  addSubProps: 'Sumar, restar y propiedades',
  mulDivProps: 'Multiplicar, dividir y prueba',
  powers: 'Potencias y base 10',
  combinedOps: 'Operaciones combinadas',
  multiples: 'Múltiplos',
  divisors: 'Divisores',
  divisibility: 'Criterios de divisibilidad',
  primes: 'Números primos y compuestos',
  lcm: 'Mínimo común múltiplo (m.c.m.)',
  gcd: 'Máximo común divisor (m.c.d.)',
  fractionsIntro: 'Fracciones, mixtos y equivalentes',
  fractionsCompare: 'Comparar y ordenar fracciones',
  fractionsAddSub: 'Sumar y restar fracciones',
  fractionsMulDiv: 'Multiplicar y dividir fracciones',
  decimalsIntro: 'Números y fracciones decimales',
  decimalsAddSub: 'Sumar y restar decimales',
  decimalsMulDiv: 'Multiplicar y dividir decimales',
};

export function getSubjectById(id) {
  return SUBJECTS.find((subject) => subject.id === id) || null;
}

export function getActiveTopics() {
  return SUBJECTS.filter((s) => s.available).flatMap((s) => s.topics);
}

export function getTopicsForMode(modeId) {
  if (modeId === 'daily') {
    return getActiveTopics();
  }
  const subject = getSubjectById(modeId);
  return subject ? [...subject.topics] : [];
}

export function getUnitIdForTopic(topic) {
  const subject = SUBJECTS.find((s) => s.topics.includes(topic));
  return subject ? subject.id : 'unknown';
}
