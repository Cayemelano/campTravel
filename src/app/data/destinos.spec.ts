import {
  CAMPINGS,
  DESTINOS,
  MOTIVOS,
  NORMATIVA_COMUNIDADES,
  PERMISOS,
  PROVINCIAS,
  REFUGIOS,
  ZONAS_VIVAC,
  buscarCamping,
  buscarRefugio,
  buscarZona,
  destinosDePunto,
  distanciaKm,
  localidadTiempo,
  urlPrevision,
} from './destinos';

describe('Datos de los destinos', () => {
  it('son una selección corta con identificadores únicos', () => {
    const ids = DESTINOS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(DESTINOS.length).toBeGreaterThanOrEqual(6);
    expect(DESTINOS.length).toBeLessThanOrEqual(12);
  });

  it('usan motivos y provincias conocidos', () => {
    for (const d of DESTINOS) {
      expect(MOTIVOS[d.motivo], d.id).toBeDefined();
      expect(PROVINCIAS, d.id).toContain(d.provincia);
    }
  });

  it('tienen coordenadas dentro del área de la guía', () => {
    for (const d of DESTINOS) {
      const [lat, lon] = d.coords;
      expect(lat, d.id).toBeGreaterThan(37.3);
      expect(lat, d.id).toBeLessThan(38.8);
      expect(lon, d.id).toBeGreaterThan(-3.1);
      expect(lon, d.id).toBeLessThan(-0.1);
    }
  });

  it('dan un motivo para ir: lema y explicación', () => {
    for (const d of DESTINOS) {
      expect(d.lema.length, d.id).toBeGreaterThan(15);
      expect(d.porQue.length, d.id).toBeGreaterThan(120);
    }
  });

  it('proponen al menos dos rutas, cada una con dificultad y fuente', () => {
    for (const d of DESTINOS) {
      expect(d.rutas.length, d.id).toBeGreaterThanOrEqual(2);
      for (const r of d.rutas) {
        expect(['Fácil', 'Moderada', 'Exigente'], r.nombre).toContain(r.dificultad);
        expect(r.fuente.url, r.nombre).toMatch(/^https?:\/\//);
        if (r.trazado !== 'Sin desplazamiento' && r.trazado !== 'Actividad guiada') expect(r.distancia, r.nombre).toMatch(/km$/);
      }
    }
  });

  it('ofrecen al menos un camping o un refugio del catálogo', () => {
    for (const d of DESTINOS) {
      const campings = d.dormir.filter((p) => p.tipo === 'camping');
      const refugios = d.dormir.filter((p) => p.tipo === 'refugio');
      expect(campings.length + refugios.length, d.id).toBeGreaterThan(0);
      for (const r of refugios) expect(buscarRefugio(r.refugio), d.id).toBeDefined();
      for (const c of campings) {
        expect(c.permiso, d.id).toBe('reserva');
        expect(buscarCamping(c.camping), `${d.id} → ${c.camping}`).toBeDefined();
      }
    }
  });

  it('describen cada camping con ubicación, web y vídeo o vista aérea', () => {
    const ids = CAMPINGS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const c of CAMPINGS) {
      expect(c.descripcion.length, c.id).toBeGreaterThan(40);
      expect(c.web.url, c.id).toMatch(/^https:\/\//);
      expect(PROVINCIAS, c.id).toContain(c.provincia);
      if (c.video) expect(c.video.id, c.id).toMatch(/^[A-Za-z0-9_-]{11}$/);
      // Todos los campings del catálogo sirven al menos a un destino.
      expect(destinosDePunto({ tipo: 'camping', camping: c }).length, c.id).toBeGreaterThan(0);
    }
  });

  it('son coherentes por distancia: campings a menos de 30 km y vivac cerca salvo en la costa', () => {
    for (const d of DESTINOS) {
      for (const p of d.dormir) {
        const lugar = buscarCamping(p.camping) ?? buscarRefugio(p.refugio);
        if (lugar) expect(distanciaKm(d.coords, lugar.coords), `${d.id} → ${lugar.id}`).toBeLessThan(30);
        const zona = buscarZona(p.zona);
        if (zona && d.motivo !== 'costa') {
          const alBorde = distanciaKm(d.coords, zona.centro) - zona.radioKm;
          expect(alBorde, `${d.id} → ${zona.id}`).toBeLessThan(15);
        }
      }
    }
  });

  it('no mezclan Inazares con el río Alhárabe: cada uno tiene su camping y su sierra', () => {
    const dormir = (id: string) => DESTINOS.find((d) => d.id === id)!.dormir;
    const inazares = dormir('inazares');
    const alharabe = dormir('rio-alharabe');
    expect(inazares.find((p) => p.zona)?.zona).toBe('revolcadores');
    expect(alharabe.find((p) => p.zona)?.zona).toBe('cerezo');
    const campingsDe = (ps: typeof inazares) => ps.flatMap((p) => p.camping ?? []);
    expect(campingsDe(inazares).filter((c) => campingsDe(alharabe).includes(c))).toEqual([]);
  });

  it('incluyen el refugio libre de la cumbre del Carche, con su fuente oficial', () => {
    const refugio = REFUGIOS.find((r) => r.id === 'alto-carche')!;
    expect(refugio.permiso).toBe('libre');
    expect(refugio.fuente.url).toContain('jumilla.org');
    // Está en la cumbre de La Madama, junto al paraje del destino.
    const carche = DESTINOS.find((d) => d.id === 'sierra-carche')!;
    expect(distanciaKm(refugio.coords, carche.coords)).toBeLessThan(0.1);
    expect(carche.dormir.some((p) => p.refugio === 'alto-carche')).toBe(true);
  });

  it('proponen el Almorchón como vivac del Cañón de Almadenes, dentro de su ZEPA', () => {
    const zona = ZONAS_VIVAC.find((z) => z.id === 'almorchon')!;
    expect(zona.permiso).toBe('sin-norma');
    expect(zona.condiciones).toContain('ZEPA');
    const almadenes = DESTINOS.find((d) => d.id === 'almadenes')!;
    // El borde de la zona queda a pie del cañón (≈ 3 km del paraje).
    expect(distanciaKm(zona.centro, almadenes.coords)).toBeLessThan(zona.radioKm + 1);
    expect(almadenes.dormir.find((p) => p.tipo === 'vivac')?.zona).toBe('almorchon');
  });

  it('enlazan la previsión de AEMET del pueblo más cercano a cada lugar (a menos de 20 km)', () => {
    expect(urlPrevision([38.4277, -1.16402])).toBe('https://www.aemet.es/es/eltiempo/prediccion/municipios/pinos-el-pinoso-id03105');
    const lugares: [number, number][] = [
      ...DESTINOS.map((d) => d.coords),
      ...CAMPINGS.map((c) => c.coords),
      ...REFUGIOS.map((r) => r.coords),
      ...ZONAS_VIVAC.map((z) => z.centro),
    ];
    for (const l of lugares) expect(distanciaKm(l, localidadTiempo(l).coords), l.join(',')).toBeLessThan(20);
  });

  it('no recomiendan el camping clausurado de La Manga', () => {
    expect(CAMPINGS.some((c) => /la manga/i.test(c.nombre))).toBe(false);
  });

  it('proponen siempre una zona de vivac existente, con sus condiciones legales', () => {
    for (const d of DESTINOS) {
      const vivac = d.dormir.find((p) => p.tipo === 'vivac');
      expect(vivac, d.id).toBeDefined();
      const zona = ZONAS_VIVAC.find((z) => z.id === vivac!.zona);
      expect(zona, d.id).toBeDefined();
      // Ningún vivac se presenta como libre: siempre lleva un trámite o una condición.
      expect(vivac!.permiso, d.id).not.toBe('reserva');
      expect(vivac!.detalle.length, d.id).toBeGreaterThan(60);
    }
  });

  it('describen cada zona de vivac: por qué ir y qué exige la ley', () => {
    const ids = ZONAS_VIVAC.map((z) => z.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const z of ZONAS_VIVAC) {
      expect(PERMISOS[z.permiso], z.id).toBeDefined();
      expect(z.permiso, z.id).not.toBe('reserva');
      expect(z.porQue.length, z.id).toBeGreaterThan(40);
      expect(z.condiciones.length, z.id).toBeGreaterThan(60);
      expect(z.radioKm, z.id).toBeGreaterThan(0);
      expect(z.video.id, z.id).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(DESTINOS.some((d) => d.dormir.some((p) => p.zona === z.id)), z.id).toBe(true);
    }
  });

  it('no proponen vivac en la costa: remiten a una sierra', () => {
    for (const id of ['calblanque', 'bolnuevo']) {
      const vivac = DESTINOS.find((d) => d.id === id)!.dormir.find((p) => p.tipo === 'vivac')!;
      expect(vivac.zona, id).toBe('espuna');
      expect(vivac.detalle, id).toMatch(/no se puede/i);
    }
  });

  it('incluyen el Cañón de Almadenes y Fuente Caputa', () => {
    expect(DESTINOS.map((d) => d.id)).toEqual(expect.arrayContaining(['almadenes', 'fuente-caputa']));
  });

  it('incluyen un vídeo de YouTube válido', () => {
    for (const d of DESTINOS) {
      expect(d.video.id, d.id).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(['lugar', 'entorno'], d.id).toContain(d.video.relacion);
    }
    // Ningún vídeo se repite entre destinos, zonas de vivac y campings.
    const videos = [
      ...DESTINOS.map((d) => d.video.id),
      ...ZONAS_VIVAC.map((z) => z.video.id),
      ...CAMPINGS.flatMap((c) => c.video?.id ?? []),
    ];
    expect(new Set(videos).size).toBe(videos.length);
  });

  it('citan fuentes con URL', () => {
    for (const d of DESTINOS) {
      expect(d.fuentes.length, d.id).toBeGreaterThan(0);
      for (const f of d.fuentes) expect(f.url, d.id).toMatch(/^https?:\/\//);
    }
  });

  it('resumen la normativa de cada comunidad', () => {
    expect(NORMATIVA_COMUNIDADES.map((n) => n.comunidad)).toEqual([
      'Región de Murcia',
      'Andalucía',
      'Castilla-La Mancha',
      'Comunitat Valenciana',
    ]);
  });

  it('incluyen Inazares como destino de cielo nocturno', () => {
    expect(DESTINOS.find((d) => d.id === 'inazares')?.motivo).toBe('estrellas');
  });
});
