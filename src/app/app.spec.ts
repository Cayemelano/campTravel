import { Component, input, output } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { Mapa } from './components/mapa/mapa';
import { PrevisionService } from './components/prevision/prevision.service';
import { CAMPINGS, DESTINOS, Destino, Punto, REFUGIOS, ZONAS_VIVAC } from './data/destinos';

/** Acceso a los miembros protegidos del componente para probar su lógica. */
type AppPrueba = App & Record<string, any>;

/** Sustituto del mapa: Leaflet necesita un navegador real con tamaño de pantalla. */
@Component({ selector: 'app-mapa', template: '' })
class MapaFalso {
  readonly destinos = input<Destino[]>([]);
  readonly capas = input<ReadonlySet<string>>(new Set());
  readonly seleccionado = input<Destino | null>(null);
  readonly punto = input<Punto | null>(null);
  readonly seleccionarDestino = output<Destino>();
  readonly seleccionarPunto = output<Punto>();
  readonly vaciar = output<void>();
  readonly ubicacion = output<[number, number]>();
}

/** Previsión fija: las pruebas no salen a la red. */
const previsionFalsa = {
  obtener: () =>
    Promise.resolve({
      altitud: 1316,
      dias: ['2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08'].map((fecha) => ({
        fecha, codigo: 1, maxima: 12, minima: 3, lluvia: 10, viento: 12,
      })),
    }),
};

describe('App', () => {
  let app: AppPrueba;
  const flush = () => TestBed.tick();
  const destino = (id: string) => DESTINOS.find((d) => d.id === id)!;
  const camping = (id: string): Punto => ({ tipo: 'camping', camping: CAMPINGS.find((c) => c.id === id)! });
  const zonaVivac = (id: string): Punto => ({ tipo: 'vivac', zona: ZONAS_VIVAC.find((z) => z.id === id)! });

  beforeAll(() => {
    // APIs de navegador que el entorno de pruebas (jsdom) no implementa.
    Element.prototype.scrollIntoView ??= () => {};
    window.matchMedia ??= ((q: string) => ({ matches: false, media: q }) as MediaQueryList);
  });

  beforeEach(async () => {
    TestBed.overrideComponent(App, { remove: { imports: [Mapa] }, add: { imports: [MapaFalso] } });
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: PrevisionService, useValue: previsionFalsa }],
    }).compileComponents();
    app = TestBed.createComponent(App).componentInstance as AppPrueba;
  });

  const ids = () => (app['destinosFiltrados']() as Destino[]).map((d) => d.id);

  it('se crea y muestra el título', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent).toContain('Once escapadas');
  });

  it('muestra todos los destinos sin filtros', () => {
    expect(ids().length).toBe(DESTINOS.length);
  });

  it('filtra por provincia', () => {
    app['provincia'].set('Jaén');
    expect(ids()).toEqual(['rio-borosa']);
  });

  it('al tocar un motivo muestra solo ese y se pueden ir sumando otros', () => {
    const motivos = () => new Set((app['destinosFiltrados']() as Destino[]).map((d) => d.motivo));
    app['alternarMotivo']('agua');
    expect([...motivos()]).toEqual(['agua']);
    app['alternarMotivo']('costa');
    expect(motivos()).toEqual(new Set(['agua', 'costa']));
    app['alternarMotivo']('agua');
    app['alternarMotivo']('costa');
    // Sin ninguno marcado se vuelve a ver todo.
    expect(ids().length).toBe(DESTINOS.length);
  });

  it('busca también por nombre de ruta, sin distinguir tildes', () => {
    app['busqueda'].set('cerrada de elias');
    expect(ids()).toEqual(['rio-borosa']);
    app['busqueda'].set('OBISPO');
    expect(ids()).toEqual(['inazares']);
  });

  it('agrupa los resultados por provincia sin perder ninguno', () => {
    const grupos = app['grupos']() as { destinos: Destino[] }[];
    expect(grupos.reduce((n, g) => n + g.destinos.length, 0)).toBe(DESTINOS.length);
  });

  it('restablece todos los filtros', () => {
    app['busqueda'].set('zzz');
    app['provincia'].set('Jaén');
    app['alternarMotivo']('costa');
    app['restablecer']();
    expect(ids().length).toBe(DESTINOS.length);
  });

  it('cierra la ficha si los filtros dejan fuera el destino abierto', () => {
    app['seleccionado'].set(destino('sierra-espuna'));
    flush();
    app['provincia'].set('Jaén');
    flush();
    expect(app['seleccionado']()).toBeNull();
  });

  it('mantiene la ficha si el destino sigue visible', () => {
    const espuna = destino('sierra-espuna');
    app['seleccionado'].set(espuna);
    app['provincia'].set('Murcia');
    flush();
    expect(app['seleccionado']()).toBe(espuna);
  });

  it('abre Inazares aunque los filtros lo excluyeran', () => {
    app['alternarMotivo']('estrellas');
    app['provincia'].set('Alicante');
    flush();
    app['verInazares']();
    flush();
    expect(app['seleccionado']()?.id).toBe('inazares');
    expect(ids()).toContain('inazares');
  });

  it('cierra la ficha con Escape', () => {
    const fixture = TestBed.createComponent(App);
    const instancia = fixture.componentInstance as AppPrueba;
    fixture.detectChanges();
    instancia['seleccionado'].set(DESTINOS[0]);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(instancia['seleccionado']()).toBeNull();
  });

  it('solo permite un vídeo reproduciéndose a la vez', () => {
    app['videoActivo'].set('ficha:abc');
    app['videoActivo'].set('estrellas:xyz');
    expect(app['videoActivo']()).toBe('estrellas:xyz');
  });

  it('relaciona cada destino con sus campings y su zona de vivac', () => {
    expect(app['campingsDe'](destino('rio-borosa')).length).toBe(2);
    expect(app['zona'](app['vivacDe'](destino('fuente-caputa'))?.zona)?.id).toBe('ricote');
    // Del más cercano al más lejano.
    expect((app['destinosDeZona'](app['zona']('ricote')!) as Destino[]).map((d) => d.id)).toEqual(['fuente-caputa', 'almadenes']);
  });

  it('al tocar una capa el mapa muestra solo esa, y limpiar filtros vuelve a todas', () => {
    expect([...app['capas']()].sort()).toEqual(['campings', 'parajes', 'refugios', 'vivac']);
    app['alternarCapa']('vivac');
    expect([...app['capas']()]).toEqual(['vivac']);
    app['alternarCapa']('campings');
    expect([...app['capas']()].sort()).toEqual(['campings', 'vivac']);
    expect(app['hayFiltros']()).toBe(true);
    app['restablecer']();
    expect(app['capas']().size).toBe(4);
    expect(app['hayFiltros']()).toBe(false);
  });

  it('el botón de limpiar filtros solo se activa si hay algo que limpiar', async () => {
    const fixture = TestBed.createComponent(App);
    const instancia = fixture.componentInstance as AppPrueba;
    await fixture.whenStable();
    const boton = () => (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.limpiar')!;
    expect(boton().disabled).toBe(true);
    instancia['busqueda'].set('mula');
    await fixture.whenStable();
    expect(boton().disabled).toBe(false);
    boton().click();
    await fixture.whenStable();
    expect(instancia['busqueda']()).toBe('');
    expect(boton().disabled).toBe(true);
  });

  it('abre un destino desde la sección de vivac aunque los filtros lo excluyan', () => {
    app['provincia'].set('Jaén');
    app['abrir'](destino('almadenes'));
    flush();
    expect(app['seleccionado']()?.id).toBe('almadenes');
  });

  it('al pulsar un camping lo describe y debajo muestra el destino más cercano', async () => {
    const fixture = TestBed.createComponent(App);
    const instancia = fixture.componentInstance as AppPrueba;
    instancia['seleccionarPunto'](camping('herrerias'));
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.punto h2')?.textContent).toContain('Puente de las Herrerías');
    expect(el.querySelector('.punto app-video-corto')).not.toBeNull();
    expect(el.querySelector('.punto__descripcion')?.textContent).toContain('Guadalquivir');
    // El punto va arriba y la ficha del destino debajo.
    expect(el.querySelector('.punto')!.compareDocumentPosition(el.querySelector('.ficha')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(el.querySelector('.ficha h2')?.textContent).toContain('Río Borosa');
  });

  it('usa la vista aérea si el camping no tiene un vídeo fiable', async () => {
    const fixture = TestBed.createComponent(App);
    const instancia = fixture.componentInstance as AppPrueba;
    instancia['seleccionarPunto'](camping('los-viveros'));
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.punto app-vista-aerea')).not.toBeNull();
    expect(el.querySelectorAll('.aerea__tesela').length).toBe(15);
  });

  it('al pulsar una zona de vivac muestra su vídeo, sus condiciones y los destinos cercanos', async () => {
    const fixture = TestBed.createComponent(App);
    const instancia = fixture.componentInstance as AppPrueba;
    instancia['seleccionarPunto'](zonaVivac('ricote'));
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.punto--vivac h2')?.textContent).toContain('Ricote');
    expect(el.querySelector('.punto__condiciones')?.textContent).toContain('autorización');
    expect([...el.querySelectorAll('.punto__destino')].map((b) => b.textContent!.trim().split(' ·')[0])).toEqual([
      'Fuente Caputa',
      'Cañón de Almadenes',
    ]);
    expect(instancia['seleccionado']()?.id).toBe('fuente-caputa');
    // Cambiar de destino cercano no cierra la zona.
    instancia['verCercano'](destino('almadenes'));
    await fixture.whenStable();
    expect(instancia['punto']()?.tipo).toBe('vivac');
    expect(el.querySelector('.ficha h2')?.textContent).toContain('Almadenes');
  });

  it('al pulsar el refugio del Carche muestra su vista aérea, sus condiciones y la previsión', async () => {
    const fixture = TestBed.createComponent(App);
    const instancia = fixture.componentInstance as AppPrueba;
    instancia['seleccionarPunto']({ tipo: 'refugio', refugio: REFUGIOS[0] });
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.punto--refugio h2')?.textContent).toContain('Alto del Carche');
    expect(el.querySelector('.punto app-vista-aerea')).not.toBeNull();
    expect(el.querySelector('.punto .permiso')?.textContent).toContain('Libre y gratuito');
    expect(el.querySelector('.punto app-prevision')).not.toBeNull();
    expect(el.querySelector('.punto .prevision__pie a')?.getAttribute('href')).toContain('aemet.es/es/eltiempo/prediccion/municipios/');
    expect(el.querySelector('.ficha h2')?.textContent).toContain('Sierra del Carche');
    // Con un punto abierto no se duplica la previsión en la ficha de debajo.
    expect(el.querySelectorAll('app-prevision').length).toBe(1);
  });

  it('los botones flotantes llevan a Google Maps hasta lo que se está viendo y al tiempo', async () => {
    const fixture = TestBed.createComponent(App);
    const instancia = fixture.componentInstance as AppPrueba;
    const el = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
    expect(el.querySelector('.flotantes')).toBeNull();

    instancia['seleccionar'](destino('sierra-carche'));
    await fixture.whenStable();
    const llegar = () => el.querySelector<HTMLAnchorElement>('.flotante--principal')!;
    expect(llegar().href).toBe('https://www.google.com/maps/dir/?api=1&destination=38.4277,-1.16402');
    expect(llegar().target).toBe('_blank');

    // Con un punto abierto, la ruta va al punto y no al destino de debajo.
    instancia['seleccionarPunto']({ tipo: 'refugio', refugio: REFUGIOS[0] });
    await fixture.whenStable();
    expect(llegar().href).toContain('destination=38.42767,-1.16408');
    expect(llegar().getAttribute('aria-label')).toContain('Refugio del Alto del Carche');

    const prevision = el.querySelector<HTMLElement>('app-prevision')!;
    prevision.scrollIntoView = vi.fn();
    el.querySelector<HTMLButtonElement>('.flotantes button')!.click();
    expect(prevision.scrollIntoView).toHaveBeenCalled();
    expect(prevision.classList).toContain('resaltado');
  });

  it('un clic en una zona vacía del mapa vuelve al listado', async () => {
    const fixture = TestBed.createComponent(App);
    const instancia = fixture.componentInstance as AppPrueba;
    instancia['seleccionarPunto'](camping('la-rafa'));
    await fixture.whenStable();
    instancia['vaciarSeleccion']();
    await fixture.whenStable();
    expect(instancia['punto']()).toBeNull();
    expect(instancia['seleccionado']()).toBeNull();
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('.tarjeta').length).toBe(DESTINOS.length);
  });

  it('con la ubicación del usuario indica a qué distancia está cada lugar', async () => {
    const fixture = TestBed.createComponent(App);
    const instancia = fixture.componentInstance as AppPrueba;
    // Plaza de Jumilla: el Carche queda a unos 15 km.
    instancia['miUbicacion'].set([38.4746, -1.3256]);
    instancia['seleccionar'](destino('sierra-carche'));
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('.a-ti')?.textContent).toMatch(/a 1[45] km de ti/);
  });

  it('respeta el destino desde el que se abre un camping compartido', () => {
    app['seleccionarPunto'](camping('rio-segura'), destino('rio-mundo'));
    expect(app['seleccionado']()?.id).toBe('rio-mundo');
  });

  it('pulsar un destino o cerrar quita el punto', () => {
    app['seleccionarPunto'](camping('nerpio'));
    expect(app['seleccionado']()?.id).toBe('inazares');
    app['seleccionar'](destino('calblanque'));
    expect(app['punto']()).toBeNull();
    app['seleccionarPunto'](zonaVivac('cerezo'));
    expect(app['seleccionado']()?.id).toBe('rio-alharabe');
    app['cerrar']();
    expect(app['punto']()).toBeNull();
    expect(app['seleccionado']()).toBeNull();
  });

  it('si los filtros dejan fuera los destinos del punto, se cierra', () => {
    app['seleccionarPunto'](camping('puig-campana'));
    flush();
    app['provincia'].set('Jaén');
    flush();
    expect(app['punto']()).toBeNull();
  });

  it('pinta en la ficha las rutas y las opciones para dormir con su permiso', async () => {
    const fixture = TestBed.createComponent(App);
    const instancia = fixture.componentInstance as AppPrueba;
    instancia['seleccionado'].set(destino('calblanque'));
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.ruta').length).toBe(destino('calblanque').rutas.length);
    expect(el.querySelector('.dormir__opcion--vivac .permiso')?.textContent).toContain('autorización');
    expect(el.querySelector('.dormir__opcion--vivac')?.textContent).toContain('Sierra Espuña');
  });
});
