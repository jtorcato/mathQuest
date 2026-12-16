export const SUBJECTS = [
  {
    id: 'basics',
    name: 'Entrenamiento básico',
    emoji: '⚡',
    desc: 'Tablas, multiplicaciones y divisiones',
    topics: ['multiplication', 'division'],
    available: true,
    tag: 'Disponible',
  },
  {
    id: 'u1',
    name: '1 · Una entre cien mil millones',
    emoji: '🔢',
    desc: 'Números de más de seis cifras · Sumar y restar',
    topics: [],
    available: false,
    tag: 'Contenido pendiente',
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
    desc: 'Fracciones · comparar, ordenar y representar',
    topics: [],
    available: false,
    tag: 'Contenido pendiente',
  },
  {
    id: 'u4',
    name: '4 · En la exacta proporción',
    emoji: '⚖️',
    desc: 'Magnitudes proporcionales',
    topics: [],
    available: false,
    tag: 'Contenido pendiente',
  },
  {
    id: 'u5',
    name: '5 · Tan iguales, tan diferentes',
    emoji: '📍',
    desc: 'Coordenadas cartesianas · traslaciones',
    topics: [],
    available: false,
    tag: 'Contenido pendiente',
  },
  {
    id: 'u6',
    name: '6 · Es hora de dar un giro',
    emoji: '📐',
    desc: 'Medir ángulos · operaciones con ángulos',
    topics: [],
    available: false,
    tag: 'Contenido pendiente',
  },
  {
    id: 'u7',
    name: '7 · El mejor brik',
    emoji: '🧊',
    desc: 'Volúmenes y capacidades · poliedros',
    topics: [],
    available: false,
    tag: 'Contenido pendiente',
  },
  {
    id: 'u8',
    name: '8 · Un trébol de cuatro hojas',
    emoji: '📊',
    desc: 'Recoger y organizar datos estadísticos',
    topics: [],
    available: false,
    tag: 'Contenido pendiente',
  },
  {
    id: 'u9',
    name: '9 · Virus y bacterias',
    emoji: '🧠',
    desc: 'Patrones · programar secuencias',
    topics: [],
    available: false,
    tag: 'Contenido pendiente',
  },
];

export const TOPIC_NAMES = {
  multiplication: 'Multiplicación',
  division: 'División',
  multiples: 'Múltiplos',
  divisors: 'Divisores',
  divisibility: 'Criterios de divisibilidad',
  primes: 'Números primos y compuestos',
  lcm: 'Mínimo común múltiplo (m.c.m.)',
  gcd: 'Máximo común divisor (m.c.d.)',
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
