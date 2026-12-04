/* ==========================================================================
 * Destinos de acampada: pocos, pero cada uno con un motivo para ir,
 * rutas concretas y opciones para dormir (camping y vivac) con su
 * situación legal real.
 * ========================================================================== */

export type Motivo = 'cumbres' | 'agua' | 'costa' | 'estrellas';
export type Provincia = 'Murcia' | 'Albacete' | 'Jaén' | 'Alicante';
export type Dificultad = 'Fácil' | 'Moderada' | 'Exigente';

/**
 * Situación legal de una opción para dormir:
 * - reserva: establecimiento turístico, basta con reservar.
 * - libre: instalación pública de uso libre y gratuito (p. ej. un refugio).
 * - autorizacion: solo con autorización previa del organismo gestor.
 * - declaracion: con declaración responsable previa.
 * - sin-norma: no hay norma autonómica que lo regule; depende del propietario del terreno.
 * - prohibido: no está permitido.
 */
export type Permiso = 'reserva' | 'libre' | 'autorizacion' | 'declaracion' | 'sin-norma' | 'prohibido';

export interface Fuente {
  titulo: string;
  url: string;
}

export interface Video {
  /** Identificador de YouTube (verificado y embebible) */
  id: string;
  titulo: string;
  canal: string;
  /**
   * 'lugar': el vídeo muestra el propio destino.
   * 'entorno': muestra un paraje cercano (no había vídeo fiable del lugar exacto).
   */
  relacion: 'lugar' | 'entorno';
}

export interface Ruta {
  nombre: string;
  trazado: 'Circular' | 'Ida y vuelta' | 'Solo ida' | 'Sin desplazamiento' | 'Actividad guiada';
  /** Distancia total del trazado indicado (p. ej. «7,8 km»). */
  distancia?: string;
  /** Desnivel positivo acumulado. */
  desnivel?: string;
  duracion?: string;
  dificultad: Dificultad;
  descripcion: string;
  fuente: Fuente;
}

export interface Pernocta {
  tipo: 'camping' | 'refugio' | 'vivac' | 'alojamiento';
  /** Nombre para vivac y alojamiento; campings y refugios toman el suyo de su catálogo. */
  nombre?: string;
  /** Qué supone esta opción para este destino concreto (distancia, combinaciones…). */
  detalle: string;
  permiso: Permiso;
  /** Camping al que se refiere (CAMPINGS). */
  camping?: CampingId;
  /** Refugio al que se refiere (REFUGIOS). */
  refugio?: RefugioId;
  /** Zona de vivac a la que se refiere (ZONAS_VIVAC). */
  zona?: ZonaVivacId;
}

export type CampingId =
  | 'sierra-espuna'
  | 'la-puerta'
  | 'nerpio'
  | 'mar-menor'
  | 'playa-mazarron'
  | 'llanos-arance'
  | 'herrerias'
  | 'rio-mundo'
  | 'rio-segura'
  | 'puig-campana'
  | 'los-viveros'
  | 'la-rafa';

/** Camping real, comprobado en su web y en OpenStreetMap. */
export interface Camping {
  id: CampingId;
  nombre: string;
  municipio: string;
  provincia: Provincia;
  coords: [number, number];
  /** Breve descripción del propio camping. */
  descripcion: string;
  web: Fuente;
  /** Vídeo del camping; si no hay uno fiable se muestra la vista aérea. */
  video?: Video;
}

export type RefugioId = 'alto-carche';

/** Refugio de montaña de uso libre (sin guarda). */
export interface Refugio {
  id: RefugioId;
  nombre: string;
  municipio: string;
  provincia: Provincia;
  coords: [number, number];
  altitud: string;
  descripcion: string;
  permiso: Permiso;
  /** Qué hay que saber o cumplir para dormir en él. */
  condiciones: string;
  fuente: Fuente;
  /** Vídeo del refugio; si no hay uno fiable se muestra la vista aérea. */
  video?: Video;
}

export type ZonaVivacId = 'espuna' | 'revolcadores' | 'cerezo' | 'ricote' | 'almorchon' | 'carche' | 'cazorla' | 'calares' | 'aitana';

/** Sierra o comarca donde el vivac es posible (con sus condiciones) y merece la pena. */
export interface ZonaVivac {
  id: ZonaVivacId;
  nombre: string;
  /** Centro aproximado de la zona: no es un punto de pernocta concreto. */
  centro: [number, number];
  radioKm: number;
  comunidad: string;
  permiso: Permiso;
  /** Por qué merece la pena dormir allí. */
  porQue: string;
  /** Qué hay que cumplir para hacerlo legalmente. */
  condiciones: string;
  fuente: Fuente;
  /** Vídeo de la sierra (comprobado). */
  video: Video;
}

export interface Destino {
  id: string;
  nombre: string;
  /** Frase corta con lo espectacular del lugar. */
  lema: string;
  motivo: Motivo;
  provincia: Provincia;
  municipio: string;
  comarca: string;
  espacio: string;
  /** Campamento base recomendado (nombre). */
  base: string;
  /** Ubicación del paraje que motiva el viaje (marcador y «Cómo llegar»). */
  coords: [number, number];
  video: Video;
  resumen: string;
  /** Por qué merece la pena el viaje. */
  porQue: string;
  rutas: Ruta[];
  dormir: Pernocta[];
  mejorEpoca: string;
  consejos: string[];
  fuentes: Fuente[];
}

export interface InfoMotivo {
  etiqueta: string;
  corta: string;
  color: string;
  /** Path SVG (viewBox 0 0 24 24) del icono */
  icono: string;
}

export const MOTIVOS: Record<Motivo, InfoMotivo> = {
  cumbres: {
    etiqueta: 'Cumbres y miradores',
    corta: 'Cumbres',
    color: '#2f5d50',
    icono: 'M2.5 20 9 8.5l3.2 5.4L15 9.5 21.5 20h-19Zm6.5-7.4L6 18h6.2L9 12.6Z',
  },
  agua: {
    etiqueta: 'Ríos, pozas y cascadas',
    corta: 'Agua',
    color: '#2f6f8f',
    icono: 'M12 2.6S5.6 10 5.6 14.6a6.4 6.4 0 0 0 12.8 0C18.4 10 12 2.6 12 2.6Zm-3.4 12.2h1.8a1.8 1.8 0 0 0 1.8 1.8v1.8a3.6 3.6 0 0 1-3.6-3.6Z',
  },
  costa: {
    etiqueta: 'Costa salvaje',
    corta: 'Costa',
    color: '#b5643c',
    icono:
      'M12 4.5a5 5 0 0 1 5 5H7a5 5 0 0 1 5-5ZM2 14c2 0 2-1.6 4-1.6s2 1.6 4 1.6 2-1.6 4-1.6 2 1.6 4 1.6 2-1.6 4-1.6v2.2c-2 0-2 1.6-4 1.6s-2-1.6-4-1.6-2 1.6-4 1.6-2-1.6-4-1.6-2 1.6-4 1.6V14Zm0 4.4c2 0 2-1.6 4-1.6s2 1.6 4 1.6 2-1.6 4-1.6 2 1.6 4 1.6 2-1.6 4-1.6V19c-2 0-2 1.6-4 1.6s-2-1.6-4-1.6-2 1.6-4 1.6-2-1.6-4-1.6-2 1.6-4 1.6v-2.2Z',
  },
  estrellas: {
    etiqueta: 'Cielo nocturno',
    corta: 'Estrellas',
    color: '#2b2f63',
    icono: 'M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8L12 2.8Z',
  },
};

export const PERMISOS: Record<Permiso, { etiqueta: string; tono: 'si' | 'condicion' | 'no' }> = {
  reserva: { etiqueta: 'Basta con reservar', tono: 'si' },
  libre: { etiqueta: 'Libre y gratuito', tono: 'si' },
  autorizacion: { etiqueta: 'Solo con autorización previa', tono: 'condicion' },
  declaracion: { etiqueta: 'Con declaración responsable', tono: 'condicion' },
  'sin-norma': { etiqueta: 'Sin norma regional: pide permiso', tono: 'condicion' },
  prohibido: { etiqueta: 'No permitido', tono: 'no' },
};

export const ICONOS_PERNOCTA: Record<Pernocta['tipo'], string> = {
  camping: 'M12 3.2 2.5 20h19L12 3.2Zm0 6.3 5.3 8.5h-3.1L12 13.9 9.8 18H6.7L12 9.5Z',
  refugio: 'M12 2.8 1.8 11.2l1.3 1.6 1.4-1.1v8.8h15V11.7l1.4 1.1 1.3-1.6-3.1-2.5V4.6h-2.4v2.1L12 2.8Zm-2.2 10h4.4v7.7H9.8v-7.7Z',
  vivac: 'M14.6 3.2a8.6 8.6 0 1 0 6.2 14.6A7.2 7.2 0 0 1 14.6 3.2Z',
  alojamiento: 'M12 3 2.5 11h2.7v9.5h5.3v-6h3v6h5.3V11h2.7L12 3Z',
};

/** Resumen de lo que permite cada comunidad: vivac, hamaca y acampada fuera de zonas habilitadas. */
export const NORMATIVA_COMUNIDADES = [
  {
    comunidad: 'Región de Murcia',
    vivac: 'No regulado',
    hamaca: 'No contemplada',
    resumen:
      'En los espacios naturales protegidos solo se puede pernoctar en las zonas de acampada habilitadas y con autorización previa. ' +
      'Acampar sin autorización puede sancionarse con 200 a 3.000 €.',
    fuente: { titulo: 'Murcia Natural · Zonas de acampada', url: 'https://murcianatural.carm.es/web/guest/zonas-de-acampada' },
  },
  {
    comunidad: 'Andalucía',
    vivac: 'Solo en travesía, con autorización',
    hamaca: 'No contemplada',
    resumen:
      'La acampada libre no está permitida en parques naturales. El vivaqueo o acampada nocturna en travesía puede autorizarse si la ruta ' +
      'obliga a pernoctar (no en rutas de un día): material instalado 1 h antes del anochecer y retirado 1 h después del amanecer.',
    fuente: {
      titulo: 'Junta de Andalucía · Preguntas frecuentes sobre espacios protegidos',
      url: 'https://www.juntadeandalucia.es/medioambiente/portal/servicios/servicio-informacion-atencion-ciudadania/preguntas-frecuentes/espacios-protegidos',
    },
  },
  {
    comunidad: 'Castilla-La Mancha',
    vivac: 'Definido; acampada en travesía con autorización',
    hamaca: 'No contemplada',
    resumen:
      'El Decreto 63/2006 define el vivac como pernocta sin tienda ni caravana. La acampada libre no está permitida con carácter general ' +
      'y la acampada en travesía requiere autorización. Los parques naturales tienen además su propia regulación.',
    fuente: { titulo: 'DOCM · Decreto 63/2006 (uso recreativo y acampada)', url: 'http://amver-online.com/AntiguaWeb/decreto632006.pdf' },
  },
  {
    comunidad: 'Comunitat Valenciana',
    vivac: 'Con declaración responsable',
    hamaca: 'Prohibida',
    resumen:
      'La acampada libre está prohibida en terreno forestal. El vivac (sin tienda ni piquetas) requiere declaración responsable, ' +
      'con un máximo de 9 personas, y no puede hacerse en zonas de acampada. La hamaca está prohibida por el daño a la corteza de los árboles.',
    fuente: {
      titulo: 'Valencia Bonita · Zonas de acampada en la Comunitat Valenciana (2026)',
      url: 'https://www.valenciabonita.es/2026/02/09/zonas-acampada-comunitat-valenciana-2026/',
    },
  },
];

/** Normas que se aplican en todas partes, sea cual sea la comunidad. */
export const NORMAS_GENERALES: { texto: string; fuente?: Fuente }[] = [
  {
    texto:
      'Las playas y el resto del dominio público marítimo-terrestre: la Ley de Costas prohíbe los campamentos y las acampadas (art. 33.5).',
    fuente: { titulo: 'BOE · Ley 22/1988, de Costas', url: 'https://www.boe.es/buscar/act.php?id=BOE-A-1988-18762' },
  },
  {
    texto:
      'Hacer fuego en el monte está prohibido salvo en lugares y épocas expresamente habilitados. En vivac, nada de hogueras ni hornillos de llama en época de riesgo.',
    fuente: {
      titulo: 'CARM · Red de Senderos Naturales (recomendaciones)',
      url: 'https://urbanismo.cartagena.es/medionatural/Areas%5C230%5CSenderos%20de%20los%20Espacios%20del%20Mar%20Menor%20y%20Calblanque.pdf',
    },
  },
  {
    texto: 'Fuera de los espacios protegidos el terreno casi siempre tiene dueño (particular, ayuntamiento o comunidad): sin su permiso no se puede pernoctar.',
  },
];

export const PROVINCIAS: Provincia[] = ['Murcia', 'Albacete', 'Jaén', 'Alicante'];

/* ---------------------------------------------------------------------- */
/* Textos legales reutilizados                                            */
/* ---------------------------------------------------------------------- */

const VIVAC_MURCIA_SIN_NORMA =
  'La Región de Murcia no regula el vivac. Fuera de los espacios naturales protegidos depende del propietario del terreno ' +
  '(monte público o finca privada): pide permiso antes. Sin fuego y sin dejar rastro.';

const VIVAC_ANDALUCIA =
  'En el parque natural no hay acampada libre. El vivac solo se autoriza en travesías de varios días (por ejemplo, la GR-247), ' +
  'pidiendo permiso a la Delegación Territorial con itinerario y lugares de pernocta. Material montado 1 h antes del anochecer y recogido 1 h después del amanecer.';

const CARM_CENIZAS_PDF = {
  titulo: 'CARM · Senderos de los Espacios del Mar Menor y Calblanque (folleto oficial)',
  url: 'https://urbanismo.cartagena.es/medionatural/Areas%5C230%5CSenderos%20de%20los%20Espacios%20del%20Mar%20Menor%20y%20Calblanque.pdf',
};


/* ---------------------------------------------------------------------- */
/* Zonas de vivac: sierras donde se puede dormir al raso (con condiciones) */
/* y que merecen la noche. Son áreas aproximadas, no puntos concretos.     */
/* ---------------------------------------------------------------------- */

export const ZONAS_VIVAC: ZonaVivac[] = [
  {
    id: 'espuna',
    nombre: 'Sierra Espuña',
    centro: [37.855, -1.55],
    radioKm: 5,
    comunidad: 'Región de Murcia',
    permiso: 'autorizacion',
    porQue: 'Pinar de montaña por encima de 1.000 m, cielos limpios y amaneceres sobre el valle del Guadalentín, a una hora de la costa.',
    condiciones:
      'Solo en las zonas de acampada habilitadas del parque regional (Las Alquerías, La Perdiz, Campamento de Exploradores), ' +
      'con autorización previa de la Dirección General de Medio Natural y tasa; máximo 3 noches. Se pide en ' +
      'infoespaciosprotegidos@carm.es (procedimiento 5161) entre 2 meses y 5 días antes.',
    fuente: { titulo: 'Murcia Natural · Zonas de acampada', url: 'https://murcianatural.carm.es/web/guest/zonas-de-acampada' },
    video: { id: 'f-po6GGXx6g', titulo: 'Sierra Espuña a vista de pájaro', canal: 'Aerodynamic Drone Grabaciones Aéreas', relacion: 'lugar' },
  },
  {
    id: 'revolcadores',
    nombre: 'Macizo de Revolcadores',
    // Desplazado al este del pico para quedarse en Murcia: al oeste empieza Albacete (Reserva Natural de la Sierra de las Cabras).
    centro: [38.07, -2.24],
    radioKm: 4,
    comunidad: 'Región de Murcia',
    permiso: 'sin-norma',
    porQue: 'El techo de Murcia (Los Obispos, 2.014 m) y el cielo más oscuro de la región: parameras kársticas, pinar laricio y casi ninguna luz artificial.',
    condiciones:
      VIVAC_MURCIA_SIN_NORMA +
      ' La vertiente oeste ya es Nerpio (Albacete), con la Reserva Natural de la Sierra de las Cabras: allí rige Castilla-La Mancha y la acampada libre no está permitida.',
    fuente: { titulo: 'Wikipedia · Macizo de Revolcadores', url: 'https://es.wikipedia.org/wiki/Macizo_de_Revolcadores' },
    video: { id: 'SuoPNRJPGho', titulo: 'Ruta al macizo de Revolcadores con vistas de dron', canal: 'Antonio Abellán (tomatealgoporelmundo)', relacion: 'lugar' },
  },
  {
    id: 'cerezo',
    nombre: 'Sierra del Cerezo (Moratalla)',
    centro: [38.2558, -1.8943],
    radioKm: 4,
    comunidad: 'Región de Murcia',
    permiso: 'sin-norma',
    porQue: 'Cumbres de casi 1.200 m sobre el valle del Alhárabe, a unos minutos del Camping La Puerta: pinar, una fuente natural y vistas de todo el Noroeste.',
    condiciones:
      VIVAC_MURCIA_SIN_NORMA +
      ' Es ZEPA, el terreno es mayoritariamente privado y gran parte es coto de caza: pide permiso al propietario y evita los días de caza.',
    fuente: { titulo: 'Wikipedia · Sierra del Cerezo', url: 'https://es.wikipedia.org/wiki/Sierra_del_Cerezo' },
    video: { id: 'H8MUVJU7wEc', titulo: 'Panorámica 360° desde el vértice geodésico de la Sierra del Cerezo', canal: 'moratali', relacion: 'lugar' },
  },
  {
    id: 'ricote',
    nombre: 'Sierra de Ricote y La Navela',
    centro: [38.12733, -1.40833],
    radioKm: 6,
    comunidad: 'Región de Murcia',
    permiso: 'autorizacion',
    porQue: 'Sierra tranquila entre el Valle de Ricote y Mula, con vistas al Segura; a mano de Fuente Caputa y del Cañón de Almadenes.',
    condiciones:
      'La zona de acampada del Vivero de Ricote, gestionada por la Comunidad Autónoma, admite pernoctar con autorización previa ' +
      '(mismo trámite que Sierra Espuña). Fuera de ella no hay norma regional: depende del propietario del terreno.',
    fuente: { titulo: 'Murcia Natural · Zonas de acampada', url: 'https://murcianatural.carm.es/web/guest/zonas-de-acampada' },
    video: { id: 'iJiDEhdeVyg', titulo: 'ZEC/ZEPA «Sierra de Ricote y La Navela»', canal: 'Nuestros Espacios Protegidos', relacion: 'lugar' },
  },
  {
    id: 'almorchon',
    nombre: 'Sierra del Almorchón (Cieza)',
    // Mole del Almorchón y la ladera que rodea el PR-MU 25, junto al final del Cañón de Almadenes.
    centro: [38.215, -1.552],
    radioKm: 2.5,
    comunidad: 'Región de Murcia',
    permiso: 'sin-norma',
    porQue:
      'La «mítica y mágica mole del Almorchón»: un peñón calizo de más de 700 m que domina Cieza, con el final del Cañón de ' +
      'Almadenes y el embalse del Quípar a sus pies. Lo rodea el PR-MU 25 (13 km, fácil) y su cara sur la cruza el GR-7.',
    condiciones:
      VIVAC_MURCIA_SIN_NORMA +
      ' Está dentro de la ZEPA «Sierra del Molino, Embalse del Quípar y Llanos del Cagitán»: en sus paredes crían rapaces, ' +
      'así que duerme lejos de los cortados y sin luces ni ruido.',
    fuente: {
      titulo: 'Turismo de Cieza · Senderos PR y GR (PR-MU 25)',
      url: 'https://www.turismoregiondemurcia.es/catalogos/OTCIEZA_6458505Folleto_SenderosPRyGR_Cieza_BUENO20130911.pdf',
    },
    video: {
      id: 'potcAF0xi30',
      titulo: 'A los pies de El Almorchón · vista aérea del embalse de Alfonso XIII',
      canal: 'Danipaco',
      relacion: 'lugar',
    },
  },
  {
    id: 'carche',
    nombre: 'Sierra del Carche',
    centro: [38.437, -1.165],
    radioKm: 2.5,
    comunidad: 'Región de Murcia',
    permiso: 'autorizacion',
    porQue: 'Cumbres por encima de 1.200 m en pleno Altiplano, lejos de las luces de la costa, con amaneceres sobre todo el sureste peninsular.',
    condiciones:
      'Es parque regional: fuera de los sitios habilitados no se puede pernoctar. El refugio de la cumbre permite el vivac; el refugio del ' +
      'Collado del Revolcador (50 plazas, sin duchas, agua no potable) y su área de acampada necesitan autorización previa del ' +
      'Ayuntamiento de Jumilla y de la Dirección General de Medio Natural.',
    fuente: { titulo: 'Ayuntamiento de Jumilla · Ruta del Carche', url: 'https://jumilla.org/turismo/ruta_carche.asp' },
    video: { id: 'qNBBxWNxmx4', titulo: 'El Carche por la cara sur · Pico de La Madama', canal: 'Annapurna Grupo de Montaña Elda', relacion: 'lugar' },
  },
  {
    id: 'cazorla',
    nombre: 'Sierras de Cazorla y Segura (GR-247)',
    centro: [38.0, -2.86],
    radioKm: 14,
    comunidad: 'Andalucía',
    permiso: 'autorizacion',
    porQue: 'El mayor espacio protegido de España: bosques de pino salgareño, ríos de agua esmeralda y la berrea del ciervo en otoño.',
    condiciones: VIVAC_ANDALUCIA,
    fuente: {
      titulo: 'Junta de Andalucía · Vivaqueo en parques naturales',
      url: 'https://www.juntadeandalucia.es/medioambiente/portal/servicios/servicio-informacion-atencion-ciudadania/preguntas-frecuentes/espacios-protegidos',
    },
    video: { id: 'lKVaO9BsDDk', titulo: 'Bosques del Sur: el GR-247, el sendero circular más grande de España', canal: 'Historias de Luz', relacion: 'lugar' },
  },
  {
    id: 'calares',
    nombre: 'Calares del Mundo y de la Sima',
    centro: [38.39541, -2.4317],
    radioKm: 9,
    comunidad: 'Castilla-La Mancha',
    permiso: 'autorizacion',
    porQue: 'Altiplanos kársticos sobre el nacimiento del río Mundo, con simas, bosques de ribera y muy poca gente fuera de Los Chorros.',
    condiciones:
      'La acampada libre no está permitida y la acampada en travesía necesita autorización; el parque natural tiene además su propia ' +
      'regulación. Pide permiso a la Delegación Provincial de Albacete antes de planificarlo.',
    fuente: { titulo: 'DOCM · Decreto 63/2006 (uso recreativo y acampada)', url: 'http://amver-online.com/AntiguaWeb/decreto632006.pdf' },
    video: { id: 'oz6G5TouU2I', titulo: 'Volando por el Calar de la Sima', canal: 'Casas Rurales Batán Río Tus', relacion: 'lugar' },
  },
  {
    id: 'aitana',
    nombre: 'Puig Campana y Sierra de Aitana',
    centro: [38.62, -0.22],
    radioKm: 7,
    comunidad: 'Comunitat Valenciana',
    permiso: 'declaracion',
    porQue: 'Cumbres de más de 1.400 m mirando al Mediterráneo: al amanecer se ve toda la Costa Blanca.',
    condiciones:
      'El vivac (sin tienda ni piquetas) exige declaración responsable previa, con un máximo de 9 personas, y no puede hacerse en ' +
      'zonas de acampada. La hamaca está prohibida. Respeta las normas propias del paisaje protegido.',
    fuente: {
      titulo: 'Valencia Bonita · Zonas de acampada en la Comunitat Valenciana (2026)',
      url: 'https://www.valenciabonita.es/2026/02/09/zonas-acampada-comunitat-valenciana-2026/',
    },
    video: { id: 'VNC71oPOgXM', titulo: 'Sierra de Aitana desde la Font de Partegat (Benifato)', canal: 'Sendas y Leyendas', relacion: 'lugar' },
  },
];

/* ---------------------------------------------------------------------- */
/* Campings: ubicación (OpenStreetMap), web oficial y vídeo comprobados.  */
/* ---------------------------------------------------------------------- */

export const CAMPINGS: Camping[] = [
  {
    id: 'sierra-espuna',
    nombre: 'Camping Sierra Espuña',
    municipio: 'El Berro (Alhama de Murcia)',
    provincia: 'Murcia',
    coords: [37.8888, -1.49334],
    descripcion:
      'En la pedanía de El Berro, a unos 650 m de altitud y en el límite del parque regional. Parcelas, cabañas de madera y piscina de temporada; abre todo el año.',
    web: { titulo: 'campingsierraespuna.com', url: 'https://campingsierraespuna.com/' },
    video: { id: 'SoGLDVvQ2yg', titulo: 'Camping Sierra Espuña, El Berro (Murcia)', canal: 'estartittv', relacion: 'lugar' },
  },
  {
    id: 'la-puerta',
    nombre: 'Camping La Puerta',
    municipio: 'Moratalla',
    provincia: 'Murcia',
    coords: [38.2114, -1.94802],
    descripcion:
      'En el paraje de La Puerta, junto al río Alhárabe: parcelas, cabañas, piscina y restaurante. De su aparcamiento sale la ruta a las pozas de Somogil.',
    web: { titulo: 'campinglapuerta.com', url: 'https://campinglapuerta.com/' },
    video: { id: 'eHeY5c9F69s', titulo: 'Camping La Puerta en Moratalla', canal: 'Hoteles en TV', relacion: 'lugar' },
  },
  {
    id: 'nerpio',
    nombre: 'Camping Las Nogueras de Nerpio',
    municipio: 'Nerpio',
    provincia: 'Albacete',
    coords: [38.14075, -2.30415],
    descripcion:
      'Camping y turismo rural entre nogales centenarios, en la Sierra del Segura: parcelas, casas rurales, bungalows y albergue, piscina exterior y climatizada.',
    web: { titulo: 'campingdenerpio.com', url: 'https://campingdenerpio.com/' },
    video: { id: 's3tV1EPNM5s', titulo: 'Piscina exterior e interior · Camping Las Nogueras de Nerpio', canal: 'Camping Las Nogueras de Nerpio', relacion: 'lugar' },
  },
  {
    id: 'mar-menor',
    nombre: 'Camping Mar Menor Playa',
    municipio: 'Los Alcázares',
    provincia: 'Murcia',
    coords: [37.76926, -0.81521],
    descripcion:
      'A orillas del Mar Menor, entre Los Alcázares y San Javier: parcelas y bungalows en primera línea de playa, con piscina y restaurante.',
    web: { titulo: 'campingmarmenor.com', url: 'https://www.campingmarmenor.com/' },
    video: { id: 'ohAs6NCMqcI', titulo: 'Camping Mar Menor, Los Alcázares', canal: 'Hostetur', relacion: 'lugar' },
  },
  {
    id: 'playa-mazarron',
    nombre: 'Camping Playa de Mazarrón',
    municipio: 'Bolnuevo (Mazarrón)',
    provincia: 'Murcia',
    coords: [37.56296, -1.30265],
    descripcion: 'En Bolnuevo, a un paseo de las Erosiones y de la playa. Parcelas, bungalows y casas de madera.',
    web: { titulo: 'playamazarron.com', url: 'https://www.playamazarron.com/' },
    video: { id: 'UjQx887IFJc', titulo: 'Camping Playa de Mazarrón', canal: 'Camping Playa de Mazarrón', relacion: 'lugar' },
  },
  {
    id: 'llanos-arance',
    nombre: 'Camping Llanos de Arance',
    municipio: 'Coto Ríos (Santiago-Pontones)',
    provincia: 'Jaén',
    coords: [38.05349, -2.84044],
    descripcion: 'Bajo árboles frondosos junto al Guadalquivir, en Coto Ríos: parcelas, cabañas y piscina, muy cerca del inicio de la ruta del Borosa.',
    web: { titulo: 'llanosdearance.com', url: 'https://llanosdearance.com/' },
    video: { id: 'UIdMQRXsyPU', titulo: 'Camping Llanos de Arance', canal: 'Roger', relacion: 'lugar' },
  },
  {
    id: 'herrerias',
    nombre: 'Camping Puente de las Herrerías',
    municipio: 'Cazorla',
    provincia: 'Jaén',
    coords: [37.90213, -2.93763],
    descripcion:
      'A unos 1.000 m de altitud, junto al Guadalquivir recién nacido y a 20 km de Cazorla: parcelas, cabañas, restaurante y piscina. Abre de Semana Santa a noviembre.',
    web: { titulo: 'puentedelasherrerias.com', url: 'https://www.puentedelasherrerias.com/' },
    video: { id: 'FGkAbKqhfK4', titulo: 'Camping Puente de las Herrerías', canal: 'Roger', relacion: 'lugar' },
  },
  {
    id: 'rio-mundo',
    nombre: 'Camping Río Mundo',
    municipio: 'Mesones (Molinicos)',
    provincia: 'Albacete',
    coords: [38.4886, -2.3441],
    descripcion: 'En la aldea de Mesones, junto a las pozas del río Mundo y unos 12 km aguas abajo del nacimiento. Piscina, restaurante y baño en el río.',
    web: { titulo: 'ACSI Eurocampings · Camping Río Mundo', url: 'https://eurocampings.co.uk/spain/castille-la-mancha/albacete/mesones/rio-mundo-108959' },
  },
  {
    id: 'rio-segura',
    nombre: 'Camping Río Segura',
    municipio: 'Yeste',
    provincia: 'Albacete',
    coords: [38.29686, -2.41532],
    descripcion: 'A orillas del Segura, en la carretera de Yeste a Santiago de la Espada (km 18): parcelas, piscina y el río a unos pasos.',
    web: { titulo: 'campingriosegura.com', url: 'https://www.campingriosegura.com/' },
    video: { id: 'FtvgRWwuKNk', titulo: 'Camping Río Segura', canal: 'CONMIPERRO.ES', relacion: 'lugar' },
  },
  {
    id: 'puig-campana',
    nombre: 'Camping Puig Campana',
    municipio: 'Finestrat',
    provincia: 'Alicante',
    coords: [38.5706, -0.18179],
    descripcion: 'En Finestrat, a los pies de la montaña y a pocos minutos de la costa de Benidorm.',
    web: { titulo: 'campingpuigcampana.com', url: 'https://www.campingpuigcampana.com/' },
  },
  {
    id: 'los-viveros',
    nombre: 'Camping Los Viveros',
    municipio: 'Calasparra',
    provincia: 'Murcia',
    coords: [38.25529, -1.7189],
    descripcion:
      'A las afueras de Calasparra, entre arrozales, a unos 300 m del río Segura y a menos de 2 km del Santuario de la Esperanza. Parcelas, casas de madera y casa rural; abre todo el año.',
    web: { titulo: 'campinglosviveros.net', url: 'https://campinglosviveros.net/' },
  },
  {
    id: 'la-rafa',
    nombre: 'Camping La Rafa',
    municipio: 'Bullas',
    provincia: 'Murcia',
    coords: [38.03601, -1.67066],
    descripcion:
      'En el paraje de La Rafa: 100 parcelas, una zona de acampada libre dentro del propio camping, apartamentos y albergue. Cerca del Salto del Usero.',
    web: { titulo: 'larafabullas.es', url: 'https://www.larafabullas.es/' },
    video: { id: 'qkYg147IRjE', titulo: 'La Rafa desde el cielo', canal: 'Camping La Rafa (Bullas)', relacion: 'lugar' },
  },
];

/* ---------------------------------------------------------------------- */
/* Refugios libres                                                        */
/* ---------------------------------------------------------------------- */

export const REFUGIOS: Refugio[] = [
  {
    id: 'alto-carche',
    nombre: 'Refugio del Alto del Carche',
    municipio: 'Jumilla',
    provincia: 'Murcia',
    // Cabaña de la cumbre de La Madama (OpenStreetMap: tourism=wilderness_hut).
    coords: [38.42767, -1.16408],
    altitud: '1.371 m',
    descripcion:
      'Cabaña de madera abierta en la cumbre de La Madama, techo de la Sierra del Carche. Gratuita y sin guarda: se duerme en vivac, ' +
      'con todo el Altiplano a los pies.',
    permiso: 'libre',
    condiciones:
      'El Ayuntamiento de Jumilla la describe como una cabaña de madera que permite el vivac y, a diferencia del refugio del Collado del ' +
      'Revolcador, no indica que haga falta autorización. Está dentro del parque regional: confirma antes con la Dirección General de ' +
      'Medio Natural (968 228 890) por si hay restricciones (por ejemplo, riesgo de incendio). Sin fuego y deja la puerta cerrada al salir.',
    fuente: { titulo: 'Ayuntamiento de Jumilla · Ruta del Carche', url: 'https://jumilla.org/turismo/ruta_carche.asp' },
  },
];

export const DESTINOS: Destino[] = [
  /* ------------------------------------------------------------------ */
  {
    id: 'sierra-espuna',
    nombre: 'Sierra Espuña',
    lema: 'El pulmón verde de Murcia y sus pozos de la nieve del siglo XVII',
    motivo: 'cumbres',
    provincia: 'Murcia',
    municipio: 'Alhama de Murcia · Totana',
    comarca: 'Bajo Guadalentín',
    espacio: 'Parque Regional de Sierra Espuña',
    base: 'Camping Sierra Espuña (El Berro)',
    coords: [37.86327, -1.57547],
    video: {
      id: 'vFoczCDB1q8',
      titulo: 'Restauración de los pozos de la nieve de Sierra Espuña · Premio Europa Nostra 2024',
      canal: 'Ecoproyecta',
      relacion: 'lugar',
    },
    resumen: 'Bosque de pino a 1.500 m, el Morrón como techo y los neveros que abastecían de hielo a Murcia.',
    porQue:
      'Sierra Espuña es una isla de bosque en mitad del sureste árido: un pinar repoblado hace más de un siglo que hoy cubre ' +
      'barrancos y cumbres hasta el Morrón de Espuña (1.583 m). En sus laderas se conservan los pozos de la nieve, construcciones ' +
      'abovedadas donde se guardaba la nieve del invierno para venderla como hielo en verano; su restauración recibió el Premio ' +
      'Europa Nostra en 2024. Al amanecer, desde las crestas, se ve el Mediterráneo.',
    rutas: [
      {
        nombre: 'Sendero del Pedro López (Espusenda)',
        trazado: 'Circular',
        distancia: '16 km',
        desnivel: '603 m',
        dificultad: 'Exigente',
        descripcion:
          'La ruta con las mejores panorámicas de la sierra: sube al Pedro López, segunda cumbre de Espuña, con vistas de 360° ' +
          'sobre todo el parque. Es una de las cinco Espusendas señalizadas.',
        fuente: {
          titulo: 'Escapada Rural · Senderismo en Sierra Espuña',
          url: 'https://www.escapadarural.com/blog/senderismo-en-sierra-espuna-uno-de-los-rincones-mas-asombrosos-de-murcia/',
        },
      },
      {
        nombre: 'Sendero El Berro (Espusenda)',
        trazado: 'Circular',
        distancia: '11,6 km',
        desnivel: '312 m',
        dificultad: 'Fácil',
        descripcion:
          'Sale de la propia pedanía de El Berro, donde está el camping, y recorre el piedemonte del parque entre pinar y cultivos de ' +
          'secano. Perfecta para el primer día.',
        fuente: {
          titulo: 'Escapada Rural · Senderismo en Sierra Espuña',
          url: 'https://www.escapadarural.com/blog/senderismo-en-sierra-espuna-uno-de-los-rincones-mas-asombrosos-de-murcia/',
        },
      },
    ],
    dormir: [
      { tipo: 'camping', camping: 'sierra-espuna', detalle: 'En El Berro, punto de salida de la Espusenda de El Berro.', permiso: 'reserva' },
      {
        tipo: 'vivac',
        nombre: 'Sierra Espuña: zonas de acampada del parque',
        zona: 'espuna',
        detalle:
          'Dentro del parque regional solo se puede pasar la noche en sus zonas de acampada habilitadas, con autorización previa de la ' +
          'Dirección General de Medio Natural (tasa y máximo 3 noches). Allí sí puedes dormir al raso o en tienda. ' +
          'Fuera de ellas, pernoctar puede sancionarse con 200 a 3.000 €.',
        permiso: 'autorizacion',
      },
    ],
    mejorEpoca: 'Primavera y otoño; en invierno, nieve algunos días',
    consejos: [
      'Para el vivac autorizado, escribe a infoespaciosprotegidos@carm.es (procedimiento 5161) entre 2 meses y 5 días antes.',
      'Lleva agua de casa: en verano las fuentes pueden ir escasas.',
      'Madruga en las crestas: el amanecer sobre el valle del Guadalentín es el gran momento del día.',
    ],
    fuentes: [
      { titulo: 'Murcia Natural · Zonas de acampada', url: 'https://murcianatural.carm.es/web/guest/zonas-de-acampada' },
      { titulo: 'Spain.info · Parque Regional de Sierra Espuña', url: 'https://www.spain.info/es/naturaleza/parque-regional-sierra-espuna/' },
      { titulo: 'Turismo Región de Murcia · El mapa del caravaning', url: 'https://blog.turismoregiondemurcia.es/es/turismo/camping-caravaning-murcia' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'rio-alharabe',
    nombre: 'Río Alhárabe y Somogil',
    lema: 'Pozas de agua turquesa y un cañón de piedra en el Noroeste',
    motivo: 'agua',
    provincia: 'Murcia',
    municipio: 'Moratalla',
    comarca: 'Noroeste',
    espacio: 'Ribera del río Alhárabe · Red Natura 2000',
    base: 'Camping La Puerta',
    coords: [38.21945, -1.97107],
    video: { id: 'fN33K152BXg', titulo: 'Río Alhárabe (Moratalla, Murcia)', canal: 'MURSIYA NATURE Turismo Natural', relacion: 'lugar' },
    resumen: 'Pozas para bañarse a pie de camping y el estrecho de Bolvonegro, un pequeño cañón esculpido por el río.',
    porQue:
      'El Alhárabe es uno de los pocos ríos murcianos con agua todo el año. Desde el mismo camping se camina hasta los Baños de ' +
      'Somogil, una sucesión de pozas cristalinas donde bañarse en verano, y aguas abajo el río se encaja en el estrecho de Bolvonegro, ' +
      'un cañón de areniscas con cascada y un poblado íbero (BIC) asomado al cauce.',
    rutas: [
      {
        nombre: 'Baños de Somogil por el río',
        trazado: 'Circular',
        distancia: '7,5 km',
        desnivel: '180 m',
        dificultad: 'Fácil',
        descripcion:
          'Empieza en el aparcamiento del Camping La Puerta. En menos de 4 km se llega a las pozas; la vuelta sigue el lecho del ' +
          'Alhárabe, cruzándolo a veces: lleva calzado que pueda mojarse.',
        fuente: { titulo: 'Escapada Rural · Ruta a las pozas de Somogil', url: 'https://www.escapadarural.com/blog/ruta-poza-somogil-jacuzzi-oculto-murcia/' },
      },
      {
        nombre: 'Estrecho de Bolvonegro (PR-MU 110)',
        trazado: 'Ida y vuelta',
        distancia: '6 km',
        desnivel: '67 m',
        duracion: '3 h',
        dificultad: 'Fácil',
        descripcion:
          'Sendero oficial que sigue el río hasta el final del cañón, con la cascada de Molinicos y un desvío de 5 minutos al ' +
          'yacimiento íbero de Los Molinicos. No recomendado en pleno verano por falta de sombra; precaución por avenidas.',
        fuente: { titulo: 'CARM · Sendero del Estrecho de Bolvonegro (folleto oficial)', url: 'https://nexo.carm.es/nexo/senderos/documentos/FOLLETO_144.pdf' },
      },
    ],
    dormir: [
      { tipo: 'camping', camping: 'la-puerta', detalle: 'La ruta a las pozas de Somogil sale de su aparcamiento: menos de 4 km a pie.', permiso: 'reserva' },
      { tipo: 'vivac', zona: 'cerezo', nombre: 'Sierra del Cerezo', detalle: VIVAC_MURCIA_SIN_NORMA, permiso: 'sin-norma' },
    ],
    mejorEpoca: 'Finales de primavera y verano (baño); otoño para caminar',
    consejos: [
      'En julio y agosto el aparcamiento del camping se llena: madruga.',
      'No saltes a las pozas sin comprobar antes la profundidad.',
    ],
    fuentes: [
      { titulo: 'Turismo Región de Murcia · Playas de interior', url: 'https://www.murciaturistica.es/en/freshwater_beaches' },
      { titulo: 'CARM · Sendero del Estrecho de Bolvonegro', url: 'https://nexo.carm.es/nexo/senderos/documentos/FOLLETO_144.pdf' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'inazares',
    nombre: 'Inazares y Revolcadores',
    lema: 'El cielo más oscuro de la Región y su techo, a más de 2.000 m',
    motivo: 'estrellas',
    provincia: 'Murcia',
    municipio: 'Moratalla',
    comarca: 'Noroeste',
    espacio: 'ZEC Revolcadores (Red Natura 2000)',
    base: 'Caserío de Inazares',
    coords: [38.08086, -2.21089],
    video: { id: 'Cjx2qLm3Qb4', titulo: 'Inazares, tres madrugadas con estrellas', canal: 'josemmol', relacion: 'lugar' },
    resumen: 'De día, el Pico del Obispo, techo de Murcia; de noche, la Vía Láctea de horizonte a horizonte.',
    porQue:
      'Inazares es una pedanía de Moratalla a unos 1.350 m de altitud, al pie del macizo de Revolcadores. Su aislamiento y la ' +
      'ausencia casi total de luz artificial la han convertido en el lugar de referencia de la región para ver la Vía Láctea y las ' +
      'lluvias de estrellas. De día, un sendero oficial sube desde la plaza del pueblo hasta el Pico del Obispo, techo de la Región de Murcia.',
    rutas: [
      {
        nombre: 'Ascenso al Pico del Obispo (PR-MU 105)',
        trazado: 'Ida y vuelta',
        distancia: '16,2 km',
        desnivel: '771 m',
        duracion: '5 h',
        dificultad: 'Exigente',
        descripcion:
          'Sale de la plaza de Inazares y atraviesa pinar laricio y lapiaces. El tramo final tiene pendiente fuerte y firme rocoso. ' +
          'Sin agua en todo el recorrido; en invierno puede haber nieve y requerir material técnico.',
        fuente: { titulo: 'CARM · Sendero de Ascenso al Pico del Obispo (folleto oficial)', url: 'https://nexo.carm.es/nexo/senderos/documentos/FOLLETO_145.pdf' },
      },
      {
        nombre: 'Noche de cielo profundo',
        trazado: 'Sin desplazamiento',
        duracion: '2–3 h',
        dificultad: 'Fácil',
        descripcion:
          'Sal de las luces del caserío unos minutos a pie, deja que la vista se adapte 20 minutos y busca la Vía Láctea hacia el sur ' +
          'en verano. En luna nueva el cielo es espectacular.',
        fuente: { titulo: 'Wikipedia · Inazares', url: 'https://en.wikipedia.org/wiki/Inazares' },
      },
    ],
    dormir: [
      {
        tipo: 'alojamiento',
        nombre: 'Casas rurales en Inazares',
        detalle: 'La opción más cómoda para observar: sales de la puerta y ya estás bajo el cielo oscuro.',
        permiso: 'reserva',
      },
      {
        tipo: 'camping',
        camping: 'nerpio',
        detalle: 'El camping más cercano, a unos 10 km en línea recta, ya en Nerpio (Albacete), con el mismo cielo de sierra.',
        permiso: 'reserva',
      },
      { tipo: 'vivac', zona: 'revolcadores', nombre: 'Macizo de Revolcadores', detalle: VIVAC_MURCIA_SIN_NORMA, permiso: 'sin-norma' },
    ],
    mejorEpoca: 'Noches sin luna de primavera a otoño',
    consejos: [
      'Consulta el calendario lunar: las noches de luna nueva ofrecen el mejor cielo.',
      'Aunque sea verano, lleva ropa de abrigo: a 1.350 m las noches son frías.',
      'Usa linterna de luz roja para no deslumbrar a otros observadores.',
    ],
    fuentes: [
      { titulo: 'CARM · PR-MU 105 Pico del Obispo', url: 'https://nexo.carm.es/nexo/senderos/documentos/FOLLETO_145.pdf' },
      { titulo: 'Wikipedia · Inazares', url: 'https://en.wikipedia.org/wiki/Inazares' },
      { titulo: 'Escapada Rural · 10 fotos para desear ir a Moratalla', url: 'https://www.escapadarural.com/blog/fotos-para-desear-ir-a-moratalla/' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'calblanque',
    nombre: 'Calblanque',
    lema: 'La última costa virgen de Murcia: dunas, salinas y calas sin edificios',
    motivo: 'costa',
    provincia: 'Murcia',
    municipio: 'Cartagena',
    comarca: 'Campo de Cartagena',
    espacio: 'Parque Regional de Calblanque, Monte de las Cenizas y Peña del Águila',
    base: 'Camping Mar Menor Playa (Los Alcázares)',
    coords: [37.60371, -0.73025],
    video: { id: 'lRae8-XfgU0', titulo: 'Calblanque', canal: 'Visit Región de Murcia', relacion: 'lugar' },
    resumen: 'Playas de arena dorada sin urbanizar, acantilados fósiles y una batería militar con vistas a todo el litoral.',
    porQue:
      'Entre Portmán y Cabo de Palos sobrevive un tramo de costa sin una sola construcción: arenales amarillos, dunas fósiles, ' +
      'las salinas del Rasall con sus aves y montes cubiertos de ciprés de Cartagena. Por encima, el Monte de las Cenizas guarda una ' +
      'batería de costa de 1931 con portada de estilo maya y dos cañones Vickers que miran al mar.',
    rutas: [
      {
        nombre: 'Circular al Cabezo de la Fuente (PR-MU 1)',
        trazado: 'Circular',
        distancia: '7,8 km',
        desnivel: '175 m',
        duracion: '2 h 30 min',
        dificultad: 'Moderada',
        descripcion:
          'Desde el punto de información de Las Cobaticas rodea el Cabezo de la Fuente y baja a la costa por el GR-92, con el ' +
          'mejor mirador sobre las playas. Sin agua potable; no salgas del sendero por los pozos mineros.',
        fuente: CARM_CENIZAS_PDF,
      },
      {
        nombre: 'Monte de las Cenizas (PR-MU 2)',
        trazado: 'Solo ida',
        distancia: '3 km',
        desnivel: '166 m',
        duracion: '50 min',
        dificultad: 'Fácil',
        descripcion:
          'Pista entre pinar hasta la batería militar de 1931: portada maya-tolteca, cañones Vickers y un mirador que abarca el Mar ' +
          'Menor, Calblanque y los acantilados de Cabo Tiñoso. Vuelta por el mismo camino.',
        fuente: CARM_CENIZAS_PDF,
      },
      {
        nombre: 'Mirador de Punta Negra (GR-92)',
        trazado: 'Solo ida',
        distancia: '3,9 km',
        desnivel: '35 m',
        duracion: '50 min',
        dificultad: 'Fácil',
        descripcion:
          'Llano y junto al mar: rodea las salinas del Rasall, con dos observatorios de aves, y termina en el mirador de Punta Negra ' +
          'con el Cabezo de la Fuente de fondo.',
        fuente: CARM_CENIZAS_PDF,
      },
    ],
    dormir: [
      {
        tipo: 'camping',
        camping: 'mar-menor',
        detalle:
          'A unos 20 km del parque (25 min en coche). El camping que había a la entrada de La Manga, Caravaning La Manga, está clausurado ' +
          'por orden municipal y fuera del registro turístico.',
        permiso: 'reserva',
      },
      {
        tipo: 'vivac',
        zona: 'espuna',
        nombre: 'Vivac: Sierra Espuña (a 1 h 15 min aprox.)',
        detalle:
          'En Calblanque no se puede: es parque regional sin zona de acampada y en las playas la Ley de Costas prohíbe acampar. ' +
          'La zona de vivac legal más cercana que merece la pena son las zonas de acampada de Sierra Espuña, con autorización previa. ' +
          'Combina: noche en la sierra y día de playa.',
        permiso: 'autorizacion',
      },
    ],
    mejorEpoca: 'Primavera y otoño; en verano, a primera hora',
    consejos: [
      'En verano el acceso en coche a las playas se regula: consulta si hay que usar el aparcamiento disuasorio y el autobús lanzadera.',
      'No hay sombra ni agua en las rutas: lleva gorra, agua y protección solar.',
      'Llévate la basura: no hay papeleras en las calas.',
    ],
    fuentes: [
      CARM_CENIZAS_PDF,
      {
        titulo: 'Murcia Plaza · Villas Caravaning (La Manga), clausurado',
        url: 'https://murciaplaza.com/murciaplaza/cartagena/turismo-se-desmarca-de-la-vigilancia-en-villas-caravaning-el-camping-esta-clausurado',
      },
      { titulo: 'Turismo Región de Murcia · Sendero Monte de las Cenizas', url: 'https://www.turismoregiondemurcia.es/en/route/trail-monte-de-las-cenizas-8828' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'bolnuevo',
    nombre: 'Bolnuevo y las calas de Mazarrón',
    lema: 'Una ciudad encantada de arenisca frente al mar',
    motivo: 'costa',
    provincia: 'Murcia',
    municipio: 'Mazarrón · Lorca',
    comarca: 'Costa Cálida',
    espacio: 'Monumento Natural Erosiones de Bolnuevo',
    base: 'Camping Playa de Mazarrón',
    coords: [37.56481, -1.31369],
    video: { id: 'jaikDRt0ExY', titulo: 'Erosiones de Bolnuevo', canal: 'Camping Playa de Mazarrón', relacion: 'lugar' },
    resumen: 'Esculturas de arenisca labradas por el viento junto a la playa y, al sur, kilómetros de calas sin urbanizar.',
    porQue:
      'Las Erosiones de Bolnuevo son formaciones de arenisca que el viento y el agua han tallado en forma de setas, columnas y ' +
      'panales; son Monumento Natural de la Región de Murcia desde 2019 y se encuentran junto a la playa. Hacia el sur empieza uno de ' +
      'los litorales más solitarios del Mediterráneo español: casi 11 km de playas vírgenes hasta Puntas de Calnegre.',
    rutas: [
      {
        nombre: 'Ruta del Cuartel del Ciscar',
        trazado: 'Circular',
        distancia: '12 km',
        duracion: '4 h',
        dificultad: 'Moderada',
        descripcion:
          'Desde el albergue municipal de Puntas de Calnegre pasa por las calas del Baño de las Mujeres y del Siscal hasta el antiguo ' +
          'cuartel de carabineros, que aún vigila Cabo Cope. A unos 20 minutos en coche del camping.',
        fuente: { titulo: 'Escapada Rural · Senderos y playas vírgenes en Calnegre', url: 'https://www.escapadarural.com/blog/senderos-y-playas-virgenes-en-calnegre/' },
      },
      {
        nombre: 'Playa de Percheles',
        trazado: 'Ida y vuelta',
        distancia: '≈7 km',
        duracion: '2 h',
        dificultad: 'Fácil',
        descripcion: 'Paseo familiar desde Calnegre hacia Mazarrón por la playa de Percheles, con zona infantil y buena conexión.',
        fuente: { titulo: 'Escapada Rural · Senderos y playas vírgenes en Calnegre', url: 'https://www.escapadarural.com/blog/senderos-y-playas-virgenes-en-calnegre/' },
      },
      {
        nombre: 'Erosiones al atardecer',
        trazado: 'Sin desplazamiento',
        duracion: '1 h',
        dificultad: 'Fácil',
        descripcion: 'Un paseo entre las formaciones cuando la luz baja y la arenisca se vuelve dorada. No trepes: la roca es frágil.',
        fuente: { titulo: 'Turismo Región de Murcia · Erosiones de Bolnuevo', url: 'https://itrem.carm.es/en/natural_area/erosiones-de-bolnuevo-7219/' },
      },
    ],
    dormir: [
      { tipo: 'camping', camping: 'playa-mazarron', detalle: 'A 1 km de las Erosiones: se va andando.', permiso: 'reserva' },
      {
        tipo: 'vivac',
        zona: 'espuna',
        nombre: 'Vivac: Sierra Espuña (a 50 min aprox.)',
        detalle:
          'En playas y calas no se puede (Ley de Costas), y la vecina Sierra de las Moreras es paisaje protegido sin zona de acampada. ' +
          'La opción legal más cercana son las zonas de acampada de Sierra Espuña, con autorización previa.',
        permiso: 'autorizacion',
      },
    ],
    mejorEpoca: 'Todo el año; ideal de octubre a mayo',
    consejos: [
      'Las Erosiones son frágiles: no te subas a ellas ni las toques.',
      'En las calas no hay servicios: lleva agua y sombra.',
    ],
    fuentes: [
      { titulo: 'Turismo Región de Murcia · Erosiones de Bolnuevo', url: 'https://itrem.carm.es/en/natural_area/erosiones-de-bolnuevo-7219/' },
      { titulo: 'Spain.info · Mazarrón', url: 'https://www.spain.info/es/destino/mazarron/' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'rio-borosa',
    nombre: 'Río Borosa y la Cerrada de Elías',
    lema: 'Pasarelas de madera colgadas sobre un cañón de agua esmeralda',
    motivo: 'agua',
    provincia: 'Jaén',
    municipio: 'Santiago-Pontones (Coto Ríos)',
    comarca: 'Sierra de Segura',
    espacio: 'Parque Natural Sierras de Cazorla, Segura y Las Villas',
    base: 'Camping Llanos de Arance (Coto Ríos)',
    coords: [37.99803, -2.84462],
    video: {
      id: '3171skzLj80',
      titulo: 'Cerrada de Elías, Río Borosa · Sierras de Cazorla, Segura y Las Villas',
      canal: 'GPS Málaga',
      relacion: 'lugar',
    },
    resumen: 'La ruta más famosa de Cazorla: cascadas, pozas y un desfiladero que se recorre por pasarelas.',
    porQue:
      'El río Borosa baja desde las lagunas de Valdeazores entre cascadas y pozas de un verde imposible. Su tramo estrella es la ' +
      'Cerrada de Elías, un desfiladero tan estrecho que se atraviesa por pasarelas de madera ancladas a la roca. Al atardecer, ' +
      'en los prados de Coto Ríos, es fácil ver ciervos y, en septiembre, oír la berrea.',
    rutas: [
      {
        nombre: 'Hasta la Cerrada de Elías',
        trazado: 'Ida y vuelta',
        distancia: '10 km',
        dificultad: 'Fácil',
        descripcion:
          'Desde el Centro de Visitantes del Río Borosa, por pista junto al río, hasta las pasarelas de la Cerrada. Casi llano: ' +
          'el tramo más popular y apto para casi todos.',
        fuente: { titulo: 'Escapada Rural · Guía de la Cerrada de Elías', url: 'https://www.escapadarural.com/blog/el-sendero-de-la-cerrada-de-elias/' },
      },
      {
        nombre: 'Ruta completa al nacimiento del Borosa',
        trazado: 'Ida y vuelta',
        distancia: '22 km',
        desnivel: '≈600 m',
        duracion: '7 h 30 min',
        dificultad: 'Exigente',
        descripcion:
          'Tras la Cerrada continúa por la central eléctrica y los túneles del canal hasta la laguna de Aguas Negras y el nacimiento. ' +
          'Lleva frontal para los túneles.',
        fuente: { titulo: 'Senditur · Ruta del río Borosa', url: 'https://www.senditur.com/es/ruta/ruta-del-rio-borosa/' },
      },
    ],
    dormir: [
      { tipo: 'camping', camping: 'llanos-arance', detalle: 'El más cercano al inicio de la ruta, en Coto Ríos.', permiso: 'reserva' },
      {
        tipo: 'camping',
        camping: 'herrerias',
        detalle: 'Más lejos (unos 13 km en línea recta), pero en el corazón del parque: buena base para combinar con el nacimiento del Guadalquivir.',
        permiso: 'reserva',
      },
      { tipo: 'vivac', zona: 'cazorla', nombre: 'Travesía por la GR-247 Bosques del Sur', detalle: VIVAC_ANDALUCIA, permiso: 'autorizacion' },
    ],
    mejorEpoca: 'Primavera y otoño (berrea en septiembre-octubre)',
    consejos: [
      'Las pasarelas de la Cerrada se cierran tras tormentas: consulta el estado antes de ir.',
      'Empieza temprano en fin de semana: el aparcamiento del inicio se llena.',
    ],
    fuentes: [
      { titulo: 'Escapada Rural · Cerrada de Elías', url: 'https://www.escapadarural.com/blog/el-sendero-de-la-cerrada-de-elias/' },
      { titulo: 'Senditur · Ruta del río Borosa', url: 'https://www.senditur.com/es/ruta/ruta-del-rio-borosa/' },
      { titulo: 'Red Europarc · Camping Los Llanos de Arance', url: 'https://redeuroparc.org/acadp_listings/camping-los-llanos-de-arance' },
      {
        titulo: 'Junta de Andalucía · Vivaqueo en parques naturales',
        url: 'https://www.juntadeandalucia.es/medioambiente/portal/servicios/servicio-informacion-atencion-ciudadania/preguntas-frecuentes/espacios-protegidos',
      },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'rio-mundo',
    nombre: 'Nacimiento del Río Mundo',
    lema: 'Un río que nace a media pared en cascada y, a veces, «revienta»',
    motivo: 'agua',
    provincia: 'Albacete',
    municipio: 'Riópar',
    comarca: 'Sierra del Segura',
    espacio: 'Parque Natural de los Calares del Mundo y de la Sima',
    base: 'Camping Río Mundo (Mesones)',
    coords: [38.45008, -2.43707],
    video: { id: '6uUOFe4GKjg', titulo: 'Nacimiento del Río Mundo, Riópar', canal: 'GPS Málaga', relacion: 'lugar' },
    resumen: 'Los Chorros: el río nace en una cueva a media pared y se despeña en cascadas entre un bosque de ribera.',
    porQue:
      'El río Mundo nace en la Cueva de los Chorros, abierta en mitad de un farallón calizo, y cae en una sucesión de cascadas. ' +
      'Tras lluvias intensas se produce el «reventón»: el sistema kárstico expulsa el agua a presión y la cascada multiplica su caudal. ' +
      'Es uno de los espectáculos naturales más impresionantes del interior peninsular.',
    rutas: [
      {
        nombre: 'Miradores de Los Chorros',
        trazado: 'Ida y vuelta',
        distancia: '1,8 km',
        desnivel: '180 m',
        duracion: '45 min',
        dificultad: 'Fácil',
        descripcion:
          'Del aparcamiento principal (aforo limitado, unos 100 coches) a los miradores al pie de la cascada. Hay pista alternativa ' +
          'para personas con movilidad reducida.',
        fuente: { titulo: 'Senditur · Nacimiento del río Mundo', url: 'https://www.senditur.com/es/ruta/nacimiento-del-rio-mundo/' },
      },
      {
        nombre: 'Desde el Puerto del Arenal',
        trazado: 'Ida y vuelta',
        distancia: '≈8 km',
        dificultad: 'Moderada',
        descripcion:
          'Si el aparcamiento está lleno o cerrado, un sendero balizado de algo más de 3 km por sentido enlaza el Puerto del Arenal ' +
          'con el aparcamiento de Los Chorros; súmale el tramo a los miradores.',
        fuente: { titulo: 'Senditur · Nacimiento del río Mundo', url: 'https://www.senditur.com/es/ruta/nacimiento-del-rio-mundo/' },
      },
    ],
    dormir: [
      { tipo: 'camping', camping: 'rio-mundo', detalle: 'Unos 12 km aguas abajo del nacimiento (unos 20 min en coche).', permiso: 'reserva' },
      { tipo: 'camping', camping: 'rio-segura', detalle: 'Más al sur, en la sierra de Yeste: para combinar el Río Mundo con el valle del Segura.', permiso: 'reserva' },
      {
        tipo: 'vivac',
        nombre: 'Calares del Mundo y de la Sima',
        zona: 'calares',
        detalle:
          'En Castilla-La Mancha la acampada libre no está permitida y la acampada en travesía necesita autorización; el parque tiene ' +
          'además su propia regulación. Pide permiso a la Delegación Provincial de Albacete antes de planificarlo.',
        permiso: 'autorizacion',
      },
    ],
    mejorEpoca: 'Primavera y tras lluvias fuertes (posible reventón)',
    consejos: [
      'La subida a la cueva y su interior tienen acceso restringido: necesitan autorización.',
      'En días punta el aparcamiento se llena pronto o se cierra: llega temprano.',
    ],
    fuentes: [
      { titulo: 'Senditur · Nacimiento del río Mundo', url: 'https://www.senditur.com/es/ruta/nacimiento-del-rio-mundo/' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'puig-campana',
    nombre: 'Puig Campana',
    lema: 'La montaña con un mordisco en la cima, a un paso del mar',
    motivo: 'cumbres',
    provincia: 'Alicante',
    municipio: 'Finestrat',
    comarca: 'Marina Baixa',
    espacio: 'Paisaje Protegido Puig Campana y Ponotx',
    base: 'Camping Puig Campana',
    coords: [38.59722, -0.19583],
    video: { id: 'CfC5gOEng18', titulo: 'Puig Campana · volando entre las cumbres de Alicante', canal: 'Fafastable FPV', relacion: 'lugar' },
    resumen: '1.406 m que se levantan casi desde la playa, con la muesca que, según la leyenda, abrió el gigante Roldán.',
    porQue:
      'Pocas montañas del Mediterráneo suben tanto tan cerca del mar: el Puig Campana alcanza los 1.406 m a un paso de Benidorm. ' +
      'Su silueta tiene una muesca en la cumbre que la leyenda atribuye al gigante Roldán, que habría arrancado ese trozo de roca de una ' +
      'patada; el pedazo sería la isla de Benidorm. Desde arriba se ve toda la Costa Blanca.',
    rutas: [
      {
        nombre: 'Ascenso circular por el PR-CV 289',
        trazado: 'Circular',
        distancia: '16,1 km',
        desnivel: '1.187 m',
        duracion: '6 h',
        dificultad: 'Exigente',
        descripcion:
          'Desde la Font del Molí de Finestrat, con marcas de PR, sube a la cumbre y vuelve por la Font de la Solsida y el refugio ' +
          'del Tío Fraile. Muy expuesto al sol: en verano, solo de madrugada.',
        fuente: { titulo: 'Escapada Rural · Rutas para subir al Puig Campana', url: 'https://www.escapadarural.com/blog/subida-puig-campana-alicante/' },
      },
      {
        nombre: 'Kilómetro vertical',
        trazado: 'Circular',
        distancia: '11,6 km',
        desnivel: '≈1.000 m',
        dificultad: 'Exigente',
        descripcion:
          'Variante muy dura y directa por una pedrera de gran pendiente. Solo para montañeros con experiencia y buen estado de forma.',
        fuente: { titulo: 'Escapada Rural · Rutas para subir al Puig Campana', url: 'https://www.escapadarural.com/blog/subida-puig-campana-alicante/' },
      },
    ],
    dormir: [
      { tipo: 'camping', camping: 'puig-campana', detalle: 'A los pies de la montaña, a unos 3 km en línea recta de la cumbre.', permiso: 'reserva' },
      {
        tipo: 'vivac',
        nombre: 'Puig Campana y Sierra de Aitana',
        zona: 'aitana',
        detalle:
          'En la Comunitat Valenciana el vivac (sin tienda ni piquetas) exige declaración responsable previa, con un máximo de 9 personas. ' +
          'La hamaca está prohibida.',
        permiso: 'declaracion',
      },
    ],
    mejorEpoca: 'Otoño, invierno y primavera',
    consejos: [
      'Lleva al menos 2 litros de agua por persona: no hay fuentes fiables en la subida.',
      'El tramo final es de piedra suelta: calzado de montaña y bastones.',
    ],
    fuentes: [
      { titulo: 'Escapada Rural · Subida al Puig Campana', url: 'https://www.escapadarural.com/blog/subida-puig-campana-alicante/' },
      { titulo: 'FEMECV · PR-CV 289', url: 'https://senders.femecv.com/en/sendero/ver/pr-cv-289' },
      { titulo: 'Comunitat Valenciana · Camping Puig Campana', url: 'https://www.comunitatvalenciana.com/en/travel-proposals/camping-puig-campana' },
    ],
  },
  /* ------------------------------------------------------------------ */
  {
    id: 'almadenes',
    nombre: 'Cañón de Almadenes',
    lema: 'El Segura entre paredes de más de 100 m y cuevas con pinturas rupestres',
    motivo: 'agua',
    provincia: 'Murcia',
    municipio: 'Calasparra · Cieza',
    comarca: 'Noroeste · Vega Alta del Segura',
    espacio: 'Cañón de Almadenes (espacio natural, 116 ha) · Red Natura 2000',
    base: 'Camping Los Viveros (Calasparra)',
    coords: [38.237415, -1.56261],
    video: { id: 'cXB9MYvPb_Q', titulo: 'Cañón de Almadenes · Cieza (Región de Murcia)', canal: 'IN THE WAY', relacion: 'lugar' },
    resumen: 'Un desfiladero de 11 km que se recorre a pie por arriba o en rafting por dentro, con cuevas de arte rupestre.',
    porQue:
      'El río Segura y el Quípar han excavado entre Calasparra y Cieza un cañón de 11 km con paredes verticales que superan los ' +
      '100 metros. Abajo, un bosque de galería de álamos, fresnos y sauces; en los cortados, búho real y águila culebrera; y en las ' +
      'paredes, cuevas como la de los Monigotes o la Cueva-Sima de la Serreta, con pinturas rupestres. Se puede asomar uno desde ' +
      'los miradores o bajarlo en balsa.',
    rutas: [
      {
        nombre: 'Ruta circular del cañón',
        trazado: 'Circular',
        distancia: '10 km',
        duracion: '4 h',
        dificultad: 'Moderada',
        descripcion:
          'Sale y termina en la Central Hidroeléctrica de Almadenes y recorre el borde del cañón con vistas al río, pasando por la ' +
          'Cueva-Sima de la Serreta. Apta para quien tenga una mínima preparación; lleva agua y gorra.',
        fuente: { titulo: 'Escapada Rural · Ruta por el Cañón de Almadenes', url: 'https://www.escapadarural.com/blog/ruta-por-el-canon-de-almadenes-de-cieza/' },
      },
      {
        nombre: 'Descenso en rafting con visita a cuevas',
        trazado: 'Actividad guiada',
        duracion: '≈3 h',
        dificultad: 'Fácil',
        descripcion:
          'La forma más espectacular de ver el cañón: desde el agua. Las empresas autorizadas de Calasparra organizan descensos en ' +
          'balsa aptos para casi todas las edades, con parada en las cuevas.',
        fuente: { titulo: 'Spain.info · Almadenes Canyon', url: 'https://www.spain.info/en/activities/almadenes-canyon/' },
      },
    ],
    dormir: [
      { tipo: 'camping', camping: 'los-viveros', detalle: 'En Calasparra, a unos 14 km en línea recta del cañón; las empresas de rafting salen de la zona.', permiso: 'reserva' },
      {
        tipo: 'vivac',
        zona: 'almorchon',
        nombre: 'Sierra del Almorchón',
        detalle:
          'A unos 3 km del cañón, por el PR-MU 25: dormir al raso bajo la mole del Almorchón, con permiso del propietario del ' +
          'terreno y lejos de los cortados donde crían rapaces.',
        permiso: 'sin-norma',
      },
      {
        tipo: 'vivac',
        zona: 'ricote',
        nombre: 'Sierra de Ricote y La Navela',
        detalle:
          'En el propio cañón no hay zona de acampada. La zona habilitada más cercana es la del Vivero de Ricote, ' +
          'con autorización previa de la Comunidad Autónoma.',
        permiso: 'autorizacion',
      },
    ],
    mejorEpoca: 'Primavera y otoño',
    consejos: [
      'En verano camina a primera hora: el borde del cañón apenas tiene sombra.',
      'El rafting se hace siempre con empresa autorizada: no bajes el río por tu cuenta.',
      'Aprovecha para ver los arrozales de Calasparra y el Santuario de la Esperanza, junto al camping.',
    ],
    fuentes: [
      { titulo: 'Escapada Rural · Ruta por el Cañón de Almadenes', url: 'https://www.escapadarural.com/blog/ruta-por-el-canon-de-almadenes-de-cieza/' },
      { titulo: 'Turismo Región de Murcia · Cañón de Almadenes', url: 'https://www.turismoregiondemurcia.es/en/natural_area/caon-de-almadenes-4508' },
      { titulo: 'Camping Los Viveros (Calasparra)', url: 'https://www.campinglosviveros.com' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'fuente-caputa',
    nombre: 'Fuente Caputa',
    lema: 'Una cascada y pozas de agua turquesa escondidas en el secano de Mula',
    motivo: 'agua',
    provincia: 'Murcia',
    municipio: 'Mula',
    comarca: 'Río Mula',
    espacio: 'Paraje húmedo Fuente Caputa · entorno de la Sierra de Ricote',
    base: 'Camping La Rafa (Bullas)',
    coords: [38.07929, -1.5009],
    video: { id: 'ofgA-PtZRV0', titulo: 'Fuente Caputa a vista de drone', canal: 'Antonio Abellán (tomatealgoporelmundo)', relacion: 'lugar' },
    resumen: 'Un manantial que brota en mitad del paisaje árido y forma una cascada y una cadena de pozas.',
    porQue:
      'Su nombre viene de los romanos: «caput aquae», la cabeza del agua. Aquí afloran las aguas que se filtran en los Llanos del ' +
      'Ardal y en las sierras del entorno, y forman una cascada y un sistema de pozas de agua turquesa al norte del embalse de ' +
      'La Cierva. Un oasis inesperado a pocos minutos de Mula.',
    rutas: [
      {
        nombre: 'Fuente Caputa y Rambla de Perea',
        trazado: 'Circular',
        distancia: '6,1 km',
        desnivel: '130 m',
        duracion: '1 h 45 min',
        dificultad: 'Fácil',
        descripcion:
          'La ruta más popular del río Mula: llega a la cascada de Fuente Caputa y vuelve por la rambla de Perea. Algunos tramos de ' +
          'la rambla son rocosos y piden pisar con cuidado.',
        fuente: {
          titulo: 'Komoot · Fuente Caputa and Rambla de Perea loop',
          url: 'https://blog.komoot.nl/smarttour/e897791108/fuente-caputa-and-rambla-de-perea-loop',
        },
      },
      {
        nombre: 'Baño en las pozas',
        trazado: 'Sin desplazamiento',
        duracion: '1–2 h',
        dificultad: 'Fácil',
        descripcion:
          'En los días de calor, las pozas al pie de la cascada son el gran premio. Entra con cuidado, no saltes sin comprobar la ' +
          'profundidad y respeta la vegetación de las orillas: es un paraje húmedo frágil.',
        fuente: { titulo: 'Turismo Región de Murcia · Paraje húmedo Fuente Caputa', url: 'https://itrem.carm.es/en/interesting_place/paraje-humedo-fuente-caputa-5166/' },
      },
    ],
    dormir: [
      { tipo: 'camping', camping: 'la-rafa', detalle: 'En Bullas, a unos 25 minutos en coche de Fuente Caputa.', permiso: 'reserva' },
      {
        tipo: 'vivac',
        zona: 'ricote',
        nombre: 'Sierra de Ricote y La Navela',
        detalle:
          'Fuente Caputa es un paraje de día. Para dormir al raso, la zona de acampada del Vivero de Ricote, en la sierra vecina, ' +
          'admite pernoctar con autorización previa de la Comunidad Autónoma.',
        permiso: 'autorizacion',
      },
    ],
    mejorEpoca: 'Primavera y otoño para caminar; verano para el baño',
    consejos: [
      'En verano se llena: ve entre semana o a primera hora.',
      'Llévate toda la basura y no uses jabones ni cremas en el agua.',
    ],
    fuentes: [
      { titulo: 'Turismo Región de Murcia · Paraje húmedo Fuente Caputa', url: 'https://itrem.carm.es/en/interesting_place/paraje-humedo-fuente-caputa-5166/' },
      { titulo: 'Camping La Rafa (Bullas)', url: 'https://larafabullas.es/' },
    ],
  },

  /* ------------------------------------------------------------------ */
  {
    id: 'sierra-carche',
    nombre: 'Sierra del Carche',
    lema: 'Una noche en el refugio libre de la cumbre, a 1.371 m, sobre todo el Altiplano',
    motivo: 'cumbres',
    provincia: 'Murcia',
    municipio: 'Jumilla',
    comarca: 'Altiplano',
    espacio: 'Parque Regional de la Sierra de El Carche',
    base: 'Refugio del Alto del Carche',
    coords: [38.4277, -1.16402],
    video: { id: 'JlTNaGJE06o', titulo: 'El Carche: el refugio del pico de La Madama', canal: 'Agustín Galindo López', relacion: 'lugar' },
    resumen: 'La cumbre del Altiplano, con un refugio libre en lo alto y pinos negrales en las umbrías.',
    porQue:
      'El Carche es un macizo cónico entre Jumilla, Yecla y Pinoso, parque regional desde 2003. Su cumbre, La Madama (1.371 m), ' +
      'ofrece vistas amplísimas de las sierras del sureste, y en sus umbrías, por encima de los 1.200 m, sobreviven unos 300 pinos ' +
      'negrales. En lo alto hay una cabaña de madera abierta que permite el vivac: pocas cumbres de Murcia dejan ver el amanecer ' +
      'desde un refugio gratuito.',
    rutas: [
      {
        nombre: 'Torre del Rico a la cumbre del Carche (PR-2)',
        trazado: 'Solo ida',
        distancia: '17 km',
        desnivel: '800 m',
        duracion: '4 h',
        dificultad: 'Moderada',
        descripcion:
          'Sendero señalizado que sube desde la pedanía de Torre del Rico hasta la cumbre, donde está el refugio. El Ayuntamiento lo ' +
          'califica de fácil, pero son 800 m de desnivel: ideal para subir por la tarde con la mochila de vivac y bajar tras el amanecer.',
        fuente: { titulo: 'Ayuntamiento de Jumilla · Ruta del Carche', url: 'https://jumilla.org/turismo/ruta_carche.asp' },
      },
      {
        nombre: 'Casas de La Rosa al Barranco del Saltaor (PR-3)',
        trazado: 'Solo ida',
        distancia: '10 km',
        desnivel: '550 m',
        duracion: '5 h',
        dificultad: 'Moderada',
        descripcion:
          'Pasa por el diapiro de La Rosa y llega al Barranco del Saltaor, un cañón kárstico que es el mejor ejemplo de modelado ' +
          'fluvio-tectónico del Altiplano.',
        fuente: { titulo: 'Ayuntamiento de Jumilla · Ruta del Carche', url: 'https://jumilla.org/turismo/ruta_carche.asp' },
      },
    ],
    dormir: [
      {
        tipo: 'refugio',
        refugio: 'alto-carche',
        detalle: 'En la misma cumbre: subes, cenas mirando el Altiplano y amaneces arriba.',
        permiso: 'libre',
      },
      {
        tipo: 'vivac',
        zona: 'carche',
        nombre: 'Sierra del Carche',
        detalle:
          'Fuera del refugio de la cumbre solo se puede pernoctar en el refugio y el área de acampada del Collado del Revolcador, ' +
          'con autorización previa del Ayuntamiento de Jumilla y de la Dirección General de Medio Natural.',
        permiso: 'autorizacion',
      },
    ],
    mejorEpoca: 'Primavera y otoño; en invierno, noches bajo cero en la cumbre',
    consejos: [
      'No hay ningún camping fiable cerca: el más próximo, El Tranquilo (Pinoso), es solo para adultos y su empresa figura en liquidación.',
      'Sube con toda el agua y el abrigo que necesites: mira la previsión de la cumbre antes de salir.',
      'El refugio es de todos: sin fuego, llévate la basura y deja la puerta cerrada.',
    ],
    fuentes: [
      { titulo: 'Ayuntamiento de Jumilla · Ruta del Carche', url: 'https://jumilla.org/turismo/ruta_carche.asp' },
      {
        titulo: 'Murcia Actualidad · Señalización de los itinerarios de la Sierra del Carche (2026)',
        url: 'https://www.murciaactualidad.com/region/avance-senalizacion-recuperacion-red-11-itinerarios-sierra-carche/20261121095420039028.html',
      },
    ],
  },
];

/* ---------------------------------------------------------------------- */
/* Relaciones entre destinos, campings y zonas de vivac                   */
/* ---------------------------------------------------------------------- */

/** Punto del mapa que no es un destino: un camping o una zona de vivac. */
export type Punto = { tipo: 'camping'; camping: Camping } | { tipo: 'refugio'; refugio: Refugio } | { tipo: 'vivac'; zona: ZonaVivac };

/** Distancia en línea recta, en kilómetros. */
export function distanciaKm([lat1, lon1]: [number, number], [lat2, lon2]: [number, number]): number {
  const r = Math.PI / 180;
  const a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

export function buscarCamping(id: CampingId | undefined): Camping | undefined {
  return CAMPINGS.find((c) => c.id === id);
}

export function buscarRefugio(id: RefugioId | undefined): Refugio | undefined {
  return REFUGIOS.find((r) => r.id === id);
}

export function buscarZona(id: ZonaVivacId | undefined): ZonaVivac | undefined {
  return ZONAS_VIVAC.find((z) => z.id === id);
}

export function coordsDePunto(p: Punto): [number, number] {
  return p.tipo === 'camping' ? p.camping.coords : p.tipo === 'refugio' ? p.refugio.coords : p.zona.centro;
}

/** Destinos para los que sirve un punto, del más cercano al más lejano. */
export function destinosDePunto(p: Punto, entre: readonly Destino[] = DESTINOS): Destino[] {
  const usa = (d: Destino) =>
    d.dormir.some((o) =>
      p.tipo === 'camping' ? o.camping === p.camping.id : p.tipo === 'refugio' ? o.refugio === p.refugio.id : o.zona === p.zona.id,
    );
  const origen = coordsDePunto(p);
  return entre.filter(usa).sort((a, b) => distanciaKm(origen, a.coords) - distanciaKm(origen, b.coords));
}

/** Localidad con previsión oficial de AEMET (identificador de su página y coordenadas del pueblo). */
export interface LocalidadTiempo {
  nombre: string;
  aemet: string;
  coords: [number, number];
}

/**
 * Municipios más cercanos a cada lugar de la guía, con la dirección exacta de su previsión
 * en AEMET (tomada de sus listados por provincia y comprobada una a una).
 */
export const LOCALIDADES_TIEMPO: LocalidadTiempo[] = [
  { nombre: 'Aledo', aemet: 'aledo-id30006', coords: [37.7958, -1.5733] },
  { nombre: 'Alhama de Murcia', aemet: 'alhama-de-murcia-id30008', coords: [37.8514, -1.4264] },
  { nombre: 'Bullas', aemet: 'bullas-id30012', coords: [38.0497, -1.6706] },
  { nombre: 'Calasparra', aemet: 'calasparra-id30013', coords: [38.2311, -1.6978] },
  { nombre: 'Cieza', aemet: 'cieza-id30019', coords: [38.2391, -1.419] },
  { nombre: 'Cotillas', aemet: 'cotillas-id02028', coords: [38.4311, -2.5069] },
  { nombre: 'Finestrat', aemet: 'finestrat-id03069', coords: [38.5669, -0.2125] },
  { nombre: 'La Iruela', aemet: 'iruela-la-id23047', coords: [37.9204, -2.9941] },
  { nombre: 'La Unión', aemet: 'union-la-id30041', coords: [37.6191, -0.8755] },
  { nombre: 'Los Alcázares', aemet: 'alcazares-los-id30902', coords: [37.7436, -0.8497] },
  { nombre: 'Mazarrón', aemet: 'mazarron-id30026', coords: [37.5984, -1.3139] },
  { nombre: 'Moratalla', aemet: 'moratalla-id30028', coords: [38.1864, -1.8906] },
  { nombre: 'Mula', aemet: 'mula-id30029', coords: [38.0419, -1.4907] },
  { nombre: 'Nerpio', aemet: 'nerpio-id02055', coords: [38.1481, -2.3019] },
  { nombre: 'Pinoso', aemet: 'pinos-el-pinoso-id03105', coords: [38.4035, -1.0411] },
  { nombre: 'Ricote', aemet: 'ricote-id30034', coords: [38.15, -1.3667] },
  { nombre: 'Riópar', aemet: 'riopar-id02067', coords: [38.4985, -2.4179] },
  { nombre: 'Santiago-Pontones', aemet: 'santiago-pontones-santiago-de-la-espada-id23904', coords: [38.0988, -2.6566] },
  { nombre: 'Sella', aemet: 'sella-id03124', coords: [38.6083, -0.2728] },
  { nombre: 'Yeste', aemet: 'yeste-id02086', coords: [38.3653, -2.3214] },
];

/** El pueblo con previsión oficial más cercano a unas coordenadas. */
export function localidadTiempo(coords: [number, number]): LocalidadTiempo {
  return LOCALIDADES_TIEMPO.reduce((mejor, l) => (distanciaKm(coords, l.coords) < distanciaKm(coords, mejor.coords) ? l : mejor));
}

/** Previsión detallada de AEMET (7 días, por horas) del pueblo más cercano. */
export function urlPrevision(coords: [number, number]): string {
  return `https://www.aemet.es/es/eltiempo/prediccion/municipios/${localidadTiempo(coords).aemet}`;
}
