import { Component, ElementRef, computed, effect, signal, untracked, viewChild } from '@angular/core';
import { COLOR_CAMPING, COLOR_REFUGIO, COLOR_VIVAC, Capa, Mapa } from './components/mapa/mapa';
import { PrevisionTiempo } from './components/prevision/prevision';
import { VideoCorto } from './components/video-corto/video-corto';
import { VistaAerea } from './components/vista-aerea/vista-aerea';
import {
  CAMPINGS,
  Camping,
  DESTINOS,
  Destino,
  Dificultad,
  ICONOS_PERNOCTA,
  MOTIVOS,
  Motivo,
  NORMAS_GENERALES,
  NORMATIVA_COMUNIDADES,
  PERMISOS,
  PROVINCIAS,
  Pernocta,
  Provincia,
  Punto,
  REFUGIOS,
  Refugio,
  ZONAS_VIVAC,
  ZonaVivac,
  ZonaVivacId,
  buscarCamping,
  buscarRefugio,
  buscarZona,
  coordsDePunto,
  destinosDePunto,
  distanciaKm,
} from './data/destinos';

@Component({
  selector: 'app-root',
  imports: [Mapa, VideoCorto, VistaAerea, PrevisionTiempo],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: { '(document:keydown.escape)': 'alPulsarEscape()' },
})
export class App {
  protected readonly motivos = MOTIVOS;
  protected readonly motivosLista = Object.keys(MOTIVOS) as Motivo[];
  protected readonly permisos = PERMISOS;
  protected readonly iconosPernocta = ICONOS_PERNOCTA;
  protected readonly provincias = PROVINCIAS;
  protected readonly normativaComunidades = NORMATIVA_COMUNIDADES;
  protected readonly normasGenerales = NORMAS_GENERALES;
  protected readonly anio = new Date().getFullYear();
  protected readonly inazares = DESTINOS.find((d) => d.id === 'inazares')!;
  protected readonly zonasVivac = ZONAS_VIVAC;
  protected readonly colorCamping = COLOR_CAMPING;
  protected readonly colorVivac = COLOR_VIVAC;
  protected readonly colorRefugio = COLOR_REFUGIO;
  protected readonly capasLista: { id: Capa; etiqueta: string; color: string; icono: string }[] = [
    { id: 'campings', etiqueta: 'Campings', color: COLOR_CAMPING, icono: ICONOS_PERNOCTA.camping },
    { id: 'refugios', etiqueta: 'Refugios', color: COLOR_REFUGIO, icono: ICONOS_PERNOCTA.refugio },
    { id: 'vivac', etiqueta: 'Zonas de vivac', color: COLOR_VIVAC, icono: ICONOS_PERNOCTA.vivac },
    { id: 'parajes', etiqueta: 'Parajes', color: '#2f5d50', icono: MOTIVOS.cumbres.icono },
  ];

  protected readonly busqueda = signal('');
  /**
   * Filtros por selección: vacíos se muestra todo; al tocar un chip solo queda ese
   * y hay que ir marcando los demás.
   */
  protected readonly motivosElegidos = signal<ReadonlySet<Motivo>>(new Set());
  protected readonly provincia = signal<Provincia | 'todas'>('todas');
  protected readonly seleccionado = signal<Destino | null>(null);
  /** Camping o zona de vivac pulsado: se describe arriba del panel y debajo va el destino cercano. */
  protected readonly punto = signal<Punto | null>(null);
  /** Posición del usuario, si ha dado permiso de ubicación. */
  protected readonly miUbicacion = signal<[number, number] | null>(null);
  protected readonly capasElegidas = signal<ReadonlySet<Capa>>(new Set());
  /** Capas que pinta el mapa: las elegidas o, si no hay ninguna, todas. */
  protected readonly capas = computed<ReadonlySet<Capa>>(() =>
    this.capasElegidas().size ? this.capasElegidas() : new Set(this.capasLista.map((c) => c.id)),
  );
  /** Hay algo que limpiar en la barra de filtros. */
  protected readonly hayFiltros = computed(
    () =>
      !!this.busqueda().trim() || this.provincia() !== 'todas' || this.motivosElegidos().size > 0 || this.capasElegidas().size > 0,
  );
  /** Identificador del vídeo que se está reproduciendo: solo puede haber uno a la vez. */
  protected readonly videoActivo = signal<string | null>(null);
  private readonly panel = viewChild.required<ElementRef<HTMLElement>>('panel');

  protected readonly estadisticas = {
    destinos: DESTINOS.length,
    campings: CAMPINGS.length,
    refugios: REFUGIOS.length,
    zonasVivac: ZONAS_VIVAC.length,
    rutas: DESTINOS.reduce((n, d) => n + d.rutas.length, 0),
  };

  protected readonly destinosFiltrados = computed(() => {
    const texto = this.normalizar(this.busqueda());
    const motivos = this.motivosElegidos();
    const provincia = this.provincia();
    return DESTINOS.filter(
      (d) =>
        (!motivos.size || motivos.has(d.motivo)) &&
        (provincia === 'todas' || d.provincia === provincia) &&
        (!texto ||
          this.normalizar(
            [d.nombre, d.municipio, d.comarca, d.espacio, d.provincia, d.base, ...d.rutas.map((r) => r.nombre)].join(' '),
          ).includes(texto)),
    );
  });

  /** Destinos visibles para los que sirve el punto pulsado, del más cercano al más lejano. */
  protected readonly cercaDelPunto = computed(() => {
    const p = this.punto();
    return p ? destinosDePunto(p, this.destinosFiltrados()) : [];
  });

  /** Resultados agrupados por provincia, en el orden de PROVINCIAS. */
  protected readonly grupos = computed(() =>
    this.provincias
      .map((p) => ({ provincia: p, destinos: this.destinosFiltrados().filter((d) => d.provincia === p) }))
      .filter((g) => g.destinos.length),
  );

  constructor() {
    // Si los filtros dejan fuera el destino abierto, se cierra su ficha:
    // así la ficha, el listado y el mapa nunca quedan desincronizados.
    effect(() => {
      const visibles = this.destinosFiltrados();
      const actual = untracked(() => this.seleccionado());
      if (actual && !visibles.includes(actual)) {
        this.seleccionado.set(null);
        this.punto.set(null);
      }
    });
  }

  protected alPulsarEscape(): void {
    if (this.seleccionado()) this.cerrar();
  }

  protected alternarMotivo(motivo: Motivo): void {
    this.motivosElegidos.update((actual) => this.alternar(actual, motivo));
  }

  protected alternarCapa(capa: Capa): void {
    this.capasElegidas.update((actual) => this.alternar(actual, capa));
  }

  /** Marca o desmarca un valor; si se desmarca el último, el filtro vuelve a mostrarlo todo. */
  private alternar<T>(actual: ReadonlySet<T>, valor: T): ReadonlySet<T> {
    const nuevo = new Set(actual);
    nuevo.has(valor) ? nuevo.delete(valor) : nuevo.add(valor);
    return nuevo;
  }

  protected restablecer(): void {
    this.busqueda.set('');
    this.motivosElegidos.set(new Set());
    this.provincia.set('todas');
    this.capasElegidas.set(new Set());
  }

  protected seleccionar(destino: Destino): void {
    this.punto.set(null);
    this.seleccionado.set(destino);
    this.mostrarPanel();
  }

  /**
   * Muestra un camping o una zona de vivac: arriba su descripción y debajo el destino
   * que sirve (el que se indique si lo usa; si no, el más cercano que esté visible).
   */
  protected seleccionarPunto(p: Punto, preferido?: Destino): void {
    let cerca = destinosDePunto(p, this.destinosFiltrados());
    if (!cerca.length) {
      this.restablecer();
      cerca = destinosDePunto(p);
    }
    this.punto.set(p);
    this.seleccionado.set(preferido && cerca.includes(preferido) ? preferido : (cerca[0] ?? null));
    this.mostrarPanel();
  }

  /** Abre un punto desde fuera del mapa (sección de vivac): lleva la vista al explorador. */
  protected verPunto(p: Punto): void {
    this.restablecer();
    this.seleccionarPunto(p);
    document.getElementById('explorar')?.scrollIntoView({ behavior: 'smooth' });
  }

  /** Cambia el destino mostrado bajo el punto, sin cerrar el punto. */
  protected verCercano(d: Destino): void {
    this.seleccionado.set(d);
  }

  protected puntoCamping(camping: Camping): Punto {
    return { tipo: 'camping', camping };
  }

  protected puntoRefugio(refugio: Refugio): Punto {
    return { tipo: 'refugio', refugio };
  }

  protected puntoZona(zona: ZonaVivac): Punto {
    return { tipo: 'vivac', zona };
  }

  /** Encabezado del destino bajo el punto: solo se llama «cerca» a lo que de verdad lo está. */
  protected etiquetaCercania(d: Destino): string {
    const p = this.punto();
    if (!p) return '';
    if (distanciaKm(coordsDePunto(p), d.coords) < 20) return 'Muy cerca';
    return p.tipo === 'vivac' ? 'Destino que la propone' : 'Destino al que sirve';
  }

  /** Distancia en línea recta del punto abierto a un destino, redondeada. */
  protected kmDesdePunto(d: Destino): string {
    const p = this.punto();
    if (!p) return '';
    const km = distanciaKm(coordsDePunto(p), d.coords);
    return km < 10 ? km.toFixed(1).replace('.', ',') : String(Math.round(km));
  }

  protected verInazares(): void {
    this.abrir(this.inazares);
  }

  /** Abre un destino desde fuera del mapa: los filtros activos podrían excluirlo, así que se restablecen. */
  protected abrir(destino: Destino): void {
    this.restablecer();
    this.punto.set(null);
    this.seleccionado.set(destino);
    document.getElementById('explorar')?.scrollIntoView({ behavior: 'smooth' });
    this.panel().nativeElement.scrollTop = 0;
  }

  /** Clic en una zona vacía del mapa: vuelve al listado sin mover la página. */
  protected vaciarSeleccion(): void {
    if (!this.seleccionado() && !this.punto()) return;
    this.punto.set(null);
    this.seleccionado.set(null);
    this.panel().nativeElement.scrollTop = 0;
  }

  protected cerrar(): void {
    this.punto.set(null);
    this.seleccionado.set(null);
    this.mostrarPanel();
  }

  /** Lleva el panel al principio; en móvil (panel bajo el mapa) desplaza la página hasta él. */
  private mostrarPanel(): void {
    const panel = this.panel().nativeElement;
    panel.scrollTop = 0;
    if (window.matchMedia('(max-width: 960px)').matches) {
      requestAnimationFrame(() => panel.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  }

  protected zona(id: ZonaVivacId | undefined): ZonaVivac | undefined {
    return buscarZona(id);
  }

  protected camping(id: Pernocta['camping']): Camping | undefined {
    return buscarCamping(id);
  }

  protected refugio(id: Pernocta['refugio']): Refugio | undefined {
    return buscarRefugio(id);
  }

  protected refugiosDe(d: Destino): Refugio[] {
    return d.dormir.flatMap((p) => buscarRefugio(p.refugio) ?? []);
  }

  /** «a 23 km de ti», si el usuario ha compartido su ubicación. */
  protected distanciaATi(coords: [number, number]): string {
    const yo = this.miUbicacion();
    if (!yo) return '';
    const km = distanciaKm(yo, coords);
    return km < 1 ? 'a menos de 1 km de ti' : `a ${km < 10 ? km.toFixed(1).replace('.', ',') : Math.round(km)} km de ti`;
  }

  /** Lo que se está viendo arriba del panel: el punto pulsado o, si no hay, el destino. */
  protected readonly destinoFlotante = computed(() => {
    const p = this.punto();
    if (p) return { coords: this.coordsPunto(p), nombre: this.nombrePunto(p) };
    const s = this.seleccionado();
    return s ? { coords: s.coords, nombre: s.nombre } : null;
  });

  /** Baja hasta la previsión del panel y la resalta un momento. */
  protected irAlTiempo(): void {
    const prevision = this.panel().nativeElement.querySelector<HTMLElement>('app-prevision');
    if (!prevision) return;
    const suave = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    prevision.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'center' });
    prevision.classList.remove('resaltado');
    void prevision.offsetWidth; // reinicia la animación si se pulsa dos veces
    prevision.classList.add('resaltado');
  }

  protected coordsPunto(p: Punto): [number, number] {
    return coordsDePunto(p);
  }

  protected nombrePunto(p: Punto): string {
    return p.tipo === 'camping' ? p.camping.nombre : p.tipo === 'refugio' ? p.refugio.nombre : p.zona.nombre;
  }

  protected campingsDe(d: Destino): Camping[] {
    return d.dormir.flatMap((p) => buscarCamping(p.camping) ?? []);
  }

  protected nombrePernocta(p: Pernocta): string {
    return buscarCamping(p.camping)?.nombre ?? buscarRefugio(p.refugio)?.nombre ?? p.nombre ?? '';
  }

  protected vivacDe(d: Destino): Pernocta | undefined {
    return d.dormir.find((p) => p.tipo === 'vivac');
  }

  /** Destinos para los que una zona de vivac es la propuesta para dormir al raso. */
  protected destinosDeZona(z: ZonaVivac): Destino[] {
    return destinosDePunto({ tipo: 'vivac', zona: z });
  }

  protected claseDificultad(d: Dificultad): string {
    return { Fácil: 'facil', Moderada: 'moderada', Exigente: 'exigente' }[d];
  }

  protected etiquetaPernocta(tipo: Pernocta['tipo']): string {
    return { camping: 'Camping', refugio: 'Refugio libre', vivac: 'Vivac', alojamiento: 'Alojamiento' }[tipo];
  }

  protected miniatura(d: Destino): string {
    return `https://i.ytimg.com/vi/${d.video.id}/mqdefault.jpg`;
  }

  protected urlComoLlegar([lat, lon]: [number, number]): string {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;
  }

  private normalizar(t: string): string {
    return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  }
}
