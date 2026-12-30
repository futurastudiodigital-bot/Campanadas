import type { GiftData, UvaMeta } from '../types';
import { ASSETS } from './assets';

export const UVAS_META: UvaMeta[] = [
  {
    num: 1,
    roman: 'I',
    title: 'Un deseo para ti',
    shortLabel: 'Deseo 2027',
    accentHue: 'violet',
    defaultPrompt: 'Para empezar con el pie derecho: ¿qué deseo bonito le pides al 2027 para {destinatario}?',
    altPrompt: 'Si pudieras regalarle una sola cosa invisible en 2027 a {destinatario}, ¿qué sería?',
    chips: [
      'Que nunca te falten motivos para...',
      'Que este año te traiga la calma...',
      'Que todos esos planes que sueñas...',
      'Que te mires al espejo con...',
    ],
    placeholder: 'Escribe tu primer deseo de medianoche...',
    colorHex: '#A86BF0',
  },
  {
    num: 2,
    roman: 'II',
    title: 'Algo que haremos juntos',
    shortLabel: 'Propósitos',
    accentHue: 'green',
    defaultPrompt: 'Dime 3 planes o propósitos que sí o sí van a cumplir juntos en 2027.',
    altPrompt: '¿Qué 3 pequeñas tradiciones o escapadas quieres estrenar con {destinatario} este año?',
    chips: [
      'Ver un amanecer juntos',
      'Probar un restaurante nuevo al mes',
      'Hacer una escapada improvisada',
      'Cocinar nuestra cena favorita',
    ],
    placeholder: 'Un plan que queremos cumplir...',
    colorHex: '#A7D94B',
  },
  {
    num: 3,
    roman: 'III',
    title: 'Lo que nunca te dije',
    shortLabel: 'Confesión',
    accentHue: 'indigo',
    defaultPrompt: 'Esta llega como un mensaje secreto a las 00:00. ¿Qué detalle o verdad nunca le terminaste de decir a {destinatario}?',
    altPrompt: '¿Qué cosa pequeña hace {destinatario} que siempre te salva el día y quizá no lo sabe?',
    chips: [
      'Nunca te dije lo mucho que me...',
      'Todavía guardo el recuerdo de...',
      'Cuando estás cerca siento que...',
      'Me encantan esos momentos en los que...',
    ],
    placeholder: 'Esa confesión que guardabas para medianoche...',
    colorHex: '#7B93F5',
  },
  {
    num: 4,
    roman: 'IV',
    title: 'Un vale de regalo',
    shortLabel: 'Vale 2027',
    accentHue: 'gold',
    defaultPrompt: '¡Hora del cupón oficial! ¿Por qué quieres regalarle un vale canjeable a {destinatario}?',
    altPrompt: 'Si {destinatario} tuviera un comodín que pudieras cumplirle cualquier domingo, ¿cuál sería?',
    chips: [
      'Una cena donde tú elijas todo',
      'Un día entero de mimos y películas',
      'Un desayuno en la cama sin prisas',
      'Un viaje sorpresa de fin de semana',
    ],
    placeholder: 'Ej: Una cena en tu lugar favorito sin mirar el reloj',
    colorHex: '#E8C56D',
  },
  {
    num: 5,
    roman: 'V',
    title: 'Nuestro momento de 2026',
    shortLabel: 'Recuerdo',
    accentHue: 'amber',
    defaultPrompt: 'Piensa en el instante más inolvidable del 2026 con {destinatario}. ¿Cuál fue? (Si subiste foto, será su pie de Polaroid).',
    altPrompt: 'Si 2026 tuviera una sola fotografía en tu memoria junto a {destinatario}, ¿cuál describirías?',
    chips: [
      'Aquella tarde de risas que no...',
      'Ese café eterno hablando de...',
      'La noche en que nos quedamos...',
      'Cuando nos perdimos y terminó...',
    ],
    placeholder: 'Describe ese recuerdo que quieres guardar para siempre...',
    colorHex: '#F0AE65',
  },
  {
    num: 6,
    roman: 'VI',
    title: 'Lo que más admiro de ti',
    shortLabel: 'Admiración',
    accentHue: 'rose',
    defaultPrompt: 'Dile a {destinatario} qué cualidad suya admiras con el corazón. Después encenderá un farolillo con su propio deseo.',
    altPrompt: '¿Qué es eso que hace único/a a {destinatario} y que el mundo tiene suerte de conocer?',
    chips: [
      'Admiro la forma en que conviertes...',
      'Tu calma y tu risa cuando...',
      'La valentía que tienes para...',
      'Cómo cuidas a los que quieres...',
    ],
    placeholder: 'Lo que más admiro de ti es...',
    colorHex: '#EC8FA9',
  },
  {
    num: 7,
    roman: 'VII',
    title: 'Un sitio al que llevarte',
    shortLabel: 'Destino',
    accentHue: 'indigo',
    defaultPrompt: 'Emitamos un billete de solo ida. ¿A qué lugar o plan sueñas llevar a {destinatario} en 2027?',
    altPrompt: '¿Cuál es ese rincón, ciudad o concierto pendiente que quieres compartir con {destinatario}?',
    chips: [
      'Bariloche',
      'Un concierto bajo las estrellas',
      'Lisboa',
      'La playa al atardecer',
    ],
    placeholder: 'Ej: Bariloche',
    colorHex: '#7BC4E8',
  },
  {
    num: 8,
    roman: 'VIII',
    title: 'Nuestra canción',
    shortLabel: 'Canción',
    accentHue: 'green',
    defaultPrompt: 'Toda historia merece banda sonora. Pega un enlace de Spotify (opcional) o escribe el título y artista de su canción.',
    altPrompt: '¿Qué canción te hace pensar inmediatamente en {destinatario} apenas suenan los primeros segundos?',
    chips: [
      'https://open.spotify.com/track/4iV5W9uYEdYUVa79Axb7Rh',
      'Nuestra canción de carretera',
      'La que bailamos aquella noche',
    ],
    placeholder: 'Pega un link de Spotify o busca tu tema...',
    colorHex: '#7ED96E',
  },
  {
    num: 9,
    roman: 'IX',
    title: 'Lo que dejamos atrás',
    shortLabel: 'Soltar 2026',
    accentHue: 'amber',
    defaultPrompt: 'Esta hoja se quemará simbólicamente con brasas doradas. ¿Qué peso, miedo o prisa quieren dejar en 2026?',
    altPrompt: '¿Qué lección difícil ya cumplieron en 2026 y están listos para soltar con cariño?',
    chips: [
      'Las prisas y las dudas que nos...',
      'Los miedos de decir lo que...',
      'Las tardes grises y el cansancio...',
      'Lo que no pudimos controlar...',
    ],
    placeholder: 'Lo que dejamos atrás en 2026...',
    colorHex: '#E8834F',
  },
  {
    num: 10,
    roman: 'X',
    title: 'Una predicción para 2027',
    shortLabel: 'Oráculo',
    accentHue: 'violet',
    defaultPrompt: 'Ponte la capa del oráculo. ¿Qué buena sorpresa o predicción secreta le espera a {destinatario} en 2027?',
    altPrompt: 'Si miraras en una bola de cristal el mejor capítulo de {destinatario} en 2027, ¿qué verías?',
    chips: [
      'El 2027 te sorprenderá con un...',
      'Antes de que acabe la primavera...',
      'Llega una noticia que llevabas...',
      'Vas a brindar por algo que hoy...',
    ],
    placeholder: 'El oráculo predice que este año...',
    colorHex: '#B680F7',
  },
  {
    num: 11,
    roman: 'XI',
    title: 'Una promesa',
    shortLabel: 'Promesa',
    accentHue: 'gold',
    defaultPrompt: 'Esta va sobre papel pergamino y {destinatario} la sellará con su firma. ¿Qué promesa le haces para el 2027?',
    altPrompt: '¿Qué compromiso sencillo y verdadero quieres sellar junto a {destinatario} para este año?',
    chips: [
      'Prometo escucharte siempre sin...',
      'Prometo celebrar hasta tus...',
      'Prometo ser tu lugar seguro...',
      'Prometo nunca irnos a dormir...',
    ],
    placeholder: 'Prometo que este 2027...',
    colorHex: '#F2C97D',
  },
  {
    num: 12,
    roman: 'XII',
    title: 'Mi deseo más grande',
    shortLabel: 'Última uva',
    accentHue: 'gold',
    defaultPrompt: 'La duodécima campanada: la más importante, la que cae con confeti dorado. ¿Cuál es tu deseo más grande para {destinatario} y para ustedes?',
    altPrompt: 'Para cerrar las 12 uvas mirando a {destinatario} a los ojos, ¿qué te nace decirle ahora mismo?',
    chips: [
      'Que en diciembre de 2027 miremos...',
      'Mi deseo más grande es seguir...',
      'Gracias por existir y hacerme...',
      'Que nunca nos falte salud, risa...',
    ],
    placeholder: 'Tu mensaje final de medianoche...',
    colorHex: '#F5D98E',
  },
];

export const TOAST_CHIPS = [
  'Por un 2027 lleno de amor y calma',
  'Por las risas que todavía nos faltan',
  'Por nosotros y todo lo bonito que viene',
  'Por salud, viajes y noches como esta',
];

const LOCAL_AI_BANK: Record<number, (r: string, s: string, draft: string) => string[]> = {
  1: (r) => [
    `Que este 2027 te regale mañanas tranquilas, abrazos que duren un poquito más y toda la luz que siempre le das a los demás, ${r}.`,
    `Le pido al año nuevo que te sorprenda bonito, que te encuentres con calma en medio del ruido y que nunca te falte un motivo para sonreír.`,
    `Que cada deseo que guardas en silencio este año encuentre su camino hacia ti con la misma magia que tú traes a mi vida.`,
  ],
  2: () => [
    'Ver un amanecer juntos sin mirar el reloj\nCocinar algo nuevo y brindar con lo que salga\nEscaparnos un fin de semana sin plan fijo',
    'Elegir una canción nueva cada mes para nuestro año\nHacer un picnic al atardecer con fotos analógicas\nCelebrar cada pequeña noticia buena como se merece',
  ],
  3: (r) => [
    `Nunca te dije lo mucho que me cambia el ánimo escuchar tu risa cuando el día viene torcido. Gracias por hacer todo más liviano, ${r}.`,
    `A veces me quedo mirándote en silencio solo para memorizar el momento y recordarme qué suerte tan grande es coincidir contigo.`,
    `Hay días en los que no digo nada, pero me siento infinitamente afortunado de tenerte cerca.`,
  ],
  4: (r) => [
    `Una cena inolvidable en el lugar que tú elijas, ${r}, sin celulares ni prisas, y con postre obligatorio.`,
    `Un domingo entero a tu medida: desayuno en la cama, película elegida por ti y un paseo largo al atardecer.`,
    `Una escapada sorpresa de fin de semana organizada al 100% por mí, tú solo tienes que llevar ganas de disfrutar.`,
  ],
  5: () => [
    `Aquella tarde en que se nos fue el tiempo volando entre risas y canciones, y supimos que ese momento se iba a quedar a vivir en nuestra memoria.`,
    `Esa conversación interminable en la que el mundo alrededor pareció ponerse en pausa solo para escucharnos.`,
    `Cuando un plan improvisado salió mil veces mejor de lo imaginado y terminó siendo nuestro recuerdo favorito del 2026.`,
  ],
  6: (r) => [
    `Admiro profundamente tu forma de cuidar a quienes quieres, la ternura con la que hablas y esa fuerza serena con la que enfrentas todo, ${r}.`,
    `Admiro tu luz propia: esa manera tan tuya de volver cálido cualquier lugar al que entras y de hacerme sentir en casa.`,
  ],
  7: () => [
    `Un viaje donde el despertador no exista y la única agenda sea descubrir rincones nuevos de la mano.`,
    `Una noche entera frente al paisaje que siempre mencionamos, brindando bajo un cielo lleno de estrellas.`,
  ],
  8: () => [
    `Esta canción siempre tendrá el sonido exacto de nuestros mejores momentos.`,
  ],
  9: () => [
    `Las prisas innecesarias, las dudas que pesan de más y los días en los que nos exigimos ser perfectos. Dejamos todo eso atrás para empezar ligeros.`,
    `El cansancio acumulado, los miedos pequeños y todo lo que no pudimos cambiar. Que el 2026 se lleve lo que sobra y nos deje solo lo aprendido.`,
  ],
  10: (r) => [
    `El oráculo ve un 2027 lleno de coincidencias felices: un viaje que llevas tiempo posponiendo, una gran noticia en primavera y muchas noches para celebrar, ${r}.`,
    `Este año vas a descubrir una versión aún más luminosa de ti, rodeada de abrazos sinceros y caminos que se abren justo cuando los necesitas.`,
  ],
  11: () => [
    `Prometo ser tu lugar seguro en los días difíciles, celebrar tus victorias como propias y seguir eligiéndote con cariño en las cosas pequeñas.`,
    `Prometo escucharte con paciencia, regalarte risa en las tardes grises y no dar nunca por sentada la suerte de caminar contigo.`,
  ],
  12: (r, s) => [
    `Mi deseo más grande es que cuando volvamos a abrir esta cápsula el 31 de diciembre de 2027, sonriamos sabiendo que lo vivimos todo con el corazón abierto. Feliz Año Nuevo, ${r}. Con todo mi cariño, ${s}.`,
    `Que la vida nos siga encontrando juntos en cada brindis, en cada abrazo largo y en cada comienzo. Gracias por ser parte de mi historia, ${r}.`,
  ],
};

export async function generateSuggestion(params: {
  uvaNumber: number;
  title: string;
  question: string;
  recipientName: string;
  senderName: string;
  currentDraft: string;
  extraContext?: string;
}): Promise<{ text: string; source: 'gemini' | 'local' }> {
  try {
    const res = await fetch('/api/assist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (res.ok) {
      const data = (await res.json()) as { text?: string };
      if (data.text && data.text.trim().length > 0) {
        return { text: data.text.trim(), source: 'gemini' };
      }
    }
  } catch {
    // Seamless fallback to local poetic suggestion bank (works 100% offline / static hosting)
  }

  // Simulate gentle thinking pause
  await new Promise((r) => setTimeout(r, 380));

  const bankFn = LOCAL_AI_BANK[params.uvaNumber];
  const options = bankFn
    ? bankFn(params.recipientName || 'ti', params.senderName || 'yo', params.currentDraft)
    : ['Que este 2027 nos encuentre más cerca, más felices y llenos de historias bonitas por contar.'];

  const draft = params.currentDraft.trim();
  if (draft.length > 6 && params.uvaNumber !== 2) {
    // Polish the user's draft gently when offline
    const clean = draft.endsWith('.') || draft.endsWith('!') ? draft : `${draft}.`;
    return {
      text: `${clean} Ojalá este 2027 nos regale el tiempo y la magia para hacerlo realidad.`,
      source: 'local',
    };
  }

  const pick = options[Math.floor(Math.random() * options.length)];
  return { text: pick, source: 'local' };
}

export function createEmptyGift(): GiftData {
  return {
    recipientName: '',
    senderName: '',
    photoDataUrl: undefined,
    uva1Wish: '',
    uva2Resolutions: ['', '', ''],
    uva3SecretMessage: '',
    uva4Voucher: '',
    uva5MomentCaption: '',
    uva6Admire: '',
    uva7Destination: { place: '', note: '' },
    uva8Song: { url: '', trackId: '', title: '', artist: '' },
    uva9LetGo: '',
    uva10Prediction: '',
    uva11Promise: '',
    uva12GrandWish: '',
    lock: {
      initials: '',
      shape: 'heart',
      color: 'gold',
      message: 'Siempre juntos',
    },
    toastText: '',
    createdAt: new Date().toISOString(),
  };
}

export const SAMPLE_GIFT: GiftData = {
  recipientName: 'Sofía',
  senderName: 'Flor',
  photoDataUrl: ASSETS.sampleCoupleMoment,
  bgMusicId: 'christmas',
  uva1Wish:
    'Que este 2027 te regale mañanas sin prisa, calma en el pecho y todas esas alegrías que hace rato vienes sembrando con tanto cariño.',
  uva2Resolutions: [
    'Ver un amanecer juntas frente al mar',
    'Cocinar pasta casera y brindar un viernes cualquiera',
    'Hacer una escapada improvisada sin mirar el reloj',
  ],
  uva3SecretMessage:
    'Nunca te dije del todo cuánto me cambia el día tu risa. Incluso en las semanas más difíciles, cinco minutos contigo bastan para volver a sentirme en casa.',
  uva4Voucher:
    'Una cena entera en tu restaurante favorito, con postre obligatorio, charla sin celulares y un paseo nocturno después.',
  uva5MomentCaption:
    'Brindando con bengalas sobre la ciudad mientras nos reíamos de todo lo que había pasado en el año.',
  uva6Admire:
    'Admiro la ternura con la que cuidas a tu gente, tu manera honesta de mirar el mundo y esa fuerza serena que tienes incluso cuando todo se pone cuesta arriba.',
  uva7Destination: {
    place: 'Bariloche',
    note: 'Para perdernos entre lagos, chocolate caliente y tardes de montaña en cualquier época del año.',
  },
  uva8Song: {
    url: 'https://open.spotify.com/track/4iV5W9uYEdYUVa79Axb7Rh',
    trackId: '4iV5W9uYEdYUVa79Axb7Rh',
    title: 'Nuestra canción de medianoche',
    artist: 'Para escuchar mirando las estrellas',
  },
  uva9LetGo:
    'Las prisas innecesarias, el miedo a equivocarse y esas tardes en las que nos exigimos demasiado. Todo eso se queda atrás en 2026.',
  uva10Prediction:
    'En la primavera de 2027 llega una noticia muy bonita que estabas esperando, acompañada de un viaje corto y muchas risas inolvidables.',
  uva11Promise:
    'Prometo estar en tus días de fiesta y también en tus días grises, celebrar cada logro tuyo y no olvidar nunca lo afortunada que soy de tenerte.',
  uva12GrandWish:
    'Mi deseo más grande es que el 31 de diciembre de 2027 volvamos a abrir esta cápsula y sonriamos sabiendo que este año lo vivimos de verdad, con el corazón lleno.',
  lock: {
    initials: 'S ♥ F',
    shape: 'heart',
    color: 'gold',
    message: 'Por muchos años más brindando juntas',
  },
  toastText: 'Por un 2027 lleno de amor, calma y risas compartidas',
  createdAt: new Date().toISOString(),
};
