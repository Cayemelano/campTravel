import {
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  effect,
  input,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import * as L from 'leaflet';
import { MarkerClusterGroup } from 'leaflet.markercluster';
import {
  CAMPINGS,
  Camping,
  DESTINOS,
  Destino,
  ICONOS_PERNOCTA,
  MOTIVOS,
  PERMISOS,
  Punto,
  REFUGIOS,
  Refugio,
  ZONAS_VIVAC,
  ZonaVivac,
  buscarCamping,
  buscarRefugio,
  buscarZona,
  coordsDePunto,
  destinosDePunto,
  distanciaKm,
} from '../../data/destinos';

/** Capas que se pueden mostrar u ocultar en el mapa. */
export type Capa = 'parajes' | 'campings' | 'refugios' | 'vivac';
export const TODAS_LAS_CAPAS: readonly Capa[] = ['campings', 'refugios', 'vivac', 'parajes'];

/** Zoom a partir del cual se muestran los nombres junto a los marcadores. */
const ZOOM_ETIQUETAS = 10;
export const COLOR_CAMPING = '#b5643c';
export const COLOR_VIVAC = '#6b7a2e';
export const COLOR_REFUGIO = '#7a5638';

const ICONO_LOCALIZAR =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 2h2v3.07A7 7 0 0 1 18.93 11H22v2h-3.07A7 7 0 0 1 13 18.93V22h-2v-3.07A7 7 0 0 1 5.07 13H2v-2h3.07A7 7 0 0 1 11 5.07V2Zm1 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 2.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z"/></svg>';

@Component({
  selector: 'app-mapa',
  template: `<div #contenedor class="mapa"></div>`,
  styles: `
    :host { display: block; height: 100%; }
    .mapa { height: 100%; width: 100%; border-radius: inherit; }
  `,
})
export class Mapa implements OnDestroy {
  readonly destinos = input.required<Destino[]>();
  readonly seleccionado = input<Destino | null>(null);
  /** Camping o zona de vivac pulsado (si lo hay). */
  readonly punto = input<Punto | null>(null);
  readonly capas = input<ReadonlySet<Capa>>(new Set<Capa>(TODAS_LAS_CAPAS));
  readonly seleccionarDestino = output<Destino>();
  readonly seleccionarPunto = output<Punto>();
  /** Clic en una zona vacía del mapa (ni destino, ni camping, ni refugio, ni zona de vivac). */
  readonly vaciar = output<void>();
  /** Posición del usuario cuando da permiso de ubicación. */
  readonly ubicacion = output<[number, number]>();

  private readonly contenedor = viewChild.required<ElementRef<HTMLDivElement>>('contenedor');
  private mapa?: L.Map;
  private grupo?: MarkerClusterGroup;
  private readonly zonas = L.layerGroup();
  private observador?: ResizeObserver;
  private visibilidad?: IntersectionObserver;
  private yo?: L.Marker;
  private precision?: L.Circle;
  private botonUbicacion?: HTMLButtonElement;

  constructor() {
    afterNextRender(() => this.iniciar());

    effect(() => {
      const destinos = this.destinos();
      const capas = this.capas();
      const seleccionado = this.seleccionado();
      const punto = this.punto();
      if (!this.mapa) return;
      this.pintar(destinos, capas, seleccionado, punto);
      this.encuadrar(destinos, seleccionado, punto);
    });
  }

  private iniciar(): void {
    const relieve = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      { attribution: 'Mapa &copy; Esri, HERE, Garmin, &copy; OpenStreetMap', maxZoom: 19 },
    );
    const callejero = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    });
    const topo = L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap &copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
      maxZoom: 17,
    });
    const satelite = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { attribution: 'Imágenes &copy; Esri', maxZoom: 19 },
    );

    const mapa = L.map(this.contenedor().nativeElement, {
      center: [38.2, -1.7],
      zoom: 7,
      layers: [relieve],
      zoomControl: false,
    });
    this.mapa = mapa;

    L.control.zoom({ position: 'bottomright' }).addTo(mapa);
    this.crearControlUbicacion(mapa);
    // Un clic en una zona vacía del mapa cierra lo que haya abierto.
    mapa.on('click', () => this.vaciar.emit());
    L.control
      .layers({ Relieve: relieve, Callejero: callejero, Topográfico: topo, Satélite: satelite }, undefined, {
        position: 'topright',
      })
      .addTo(mapa);
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(mapa);

    // Las zonas de vivac (áreas) van por debajo de los marcadores.
    this.zonas.addTo(mapa);

    this.grupo = new MarkerClusterGroup({
      maxClusterRadius: 28,
      disableClusteringAtZoom: 8,
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      iconCreateFunction: (cluster) => {
        const n = cluster.getChildCount();
        return L.divIcon({
          className: 'grupo',
          html: `<span class="grupo__circulo" title="${n} lugares"><strong>${n}</strong></span>`,
          iconSize: [48, 48],
        });
      },
    });
    // Los tipos del plugin v2 apuntan a Leaflet 2; en ejecución es compatible con Leaflet 1.9.
    mapa.addLayer(this.grupo as unknown as L.Layer);

    const actualizarEtiquetas = () =>
      this.contenedor().nativeElement.classList.toggle('mapa--etiquetas', mapa.getZoom() >= ZOOM_ETIQUETAS);
    mapa.on('zoomend', actualizarEtiquetas);
    actualizarEtiquetas();

    const destinos = untracked(() => this.destinos());
    const seleccionado = untracked(() => this.seleccionado());
    const punto = untracked(() => this.punto());
    this.pintar(destinos, untracked(() => this.capas()), seleccionado, punto);
    this.encuadrar(destinos, seleccionado, punto, false);

    // Si el contenedor cambia de tamaño (carga de fuentes, rotación, diseño móvil),
    // Leaflet debe recalcular sus dimensiones y reencuadrar la vista.
    let ancho = 0;
    let alto = 0;
    this.observador = new ResizeObserver(([entrada]) => {
      const { width, height } = entrada.contentRect;
      if (!width || !height || (width === ancho && height === alto)) return;
      ancho = width;
      alto = height;
      mapa.invalidateSize({ animate: false });
      this.encuadrar(untracked(() => this.destinos()), untracked(() => this.seleccionado()), untracked(() => this.punto()), false);
    });
    this.observador.observe(this.contenedor().nativeElement);
    this.pedirUbicacionAlVerElMapa();
  }

  /* ------------------------------ Ubicación ------------------------------ */

  private crearControlUbicacion(mapa: L.Map): void {
    const Control = L.Control.extend({
      onAdd: () => {
        const boton = L.DomUtil.create('button', 'localizar') as HTMLButtonElement;
        boton.type = 'button';
        boton.title = 'Mostrar mi ubicación';
        boton.setAttribute('aria-label', 'Mostrar mi ubicación');
        boton.innerHTML = ICONO_LOCALIZAR;
        L.DomEvent.disableClickPropagation(boton);
        L.DomEvent.on(boton, 'click', () => this.localizar(true));
        this.botonUbicacion = boton;
        return boton;
      },
    });
    new Control({ position: 'bottomright' }).addTo(mapa);
  }

  /**
   * Pide permiso de ubicación cuando el mapa aparece en pantalla (no al cargar la página,
   * para que el usuario sepa por qué se le pide). Si ya lo bloqueó, no insiste.
   */
  private pedirUbicacionAlVerElMapa(): void {
    if (!('geolocation' in navigator)) {
      this.estadoBoton('no-disponible');
      return;
    }
    const alVerlo = () => {
      this.visibilidad = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          this.visibilidad?.disconnect();
          this.localizar(false);
        },
        { threshold: 0.4 },
      );
      this.visibilidad.observe(this.contenedor().nativeElement);
    };
    if (!navigator.permissions?.query) return alVerlo();
    navigator.permissions
      .query({ name: 'geolocation' })
      .then((p) => (p.state === 'denied' ? this.estadoBoton('bloqueada') : alVerlo()))
      .catch(alVerlo);
  }

  private estadoBoton(estado: 'buscando' | 'activa' | 'bloqueada' | 'error' | 'no-disponible'): void {
    const b = this.botonUbicacion;
    if (!b) return;
    // Se conserva leaflet-control: sin ella el botón no recibe clics.
    b.className = `leaflet-control localizar localizar--${estado}`;
    b.title = {
      buscando: 'Buscando tu ubicación…',
      activa: 'Centrar en mi ubicación',
      bloqueada: 'Has bloqueado la ubicación: actívala en los ajustes del navegador',
      error: 'No se ha podido obtener tu ubicación. Pulsa para reintentar',
      'no-disponible': 'Tu navegador no permite la ubicación',
    }[estado];
    b.setAttribute('aria-label', b.title);
  }

  private localizar(centrar: boolean): void {
    if (!('geolocation' in navigator)) return;
    this.estadoBoton('buscando');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const aqui: [number, number] = [coords.latitude, coords.longitude];
        this.mostrarUbicacion(aqui, coords.accuracy);
        this.estadoBoton('activa');
        this.ubicacion.emit(aqui);
        if (centrar) this.centrarEnUbicacion(aqui);
      },
      (e) => this.estadoBoton(e.code === e.PERMISSION_DENIED ? 'bloqueada' : 'error'),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    );
  }

  private mostrarUbicacion(aqui: [number, number], precisionM: number): void {
    const mapa = this.mapa!;
    const cercano = [...DESTINOS].sort((a, b) => distanciaKm(aqui, a.coords) - distanciaKm(aqui, b.coords))[0];
    const km = distanciaKm(aqui, cercano.coords);
    const tip =
      `<span class="tip__tipo" style="--c:#2f6fd6">Tu ubicación</span><strong>Estás aquí</strong>` +
      `<small>Precisión: ±${precisionM < 1000 ? Math.round(precisionM) + ' m' : (precisionM / 1000).toFixed(1) + ' km'}</small>` +
      `<small class="tip__rutas">Destino más cercano: ${cercano.nombre}, a ${Math.round(km)} km en línea recta</small>`;
    if (!this.yo) {
      this.precision = L.circle(aqui, { radius: precisionM, className: 'yo-precision', interactive: false }).addTo(mapa);
      this.yo = L.marker(aqui, {
        icon: L.divIcon({
          className: 'yo',
          html: '<span class="yo__onda"></span><span class="yo__onda yo__onda--2"></span><span class="yo__punto"></span>',
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        }),
        zIndexOffset: 2000,
        keyboard: false,
      })
        .bindTooltip(tip, { direction: 'right', offset: [14, 0], className: 'tip tip--ancho' })
        .addTo(mapa);
    } else {
      this.yo.setLatLng(aqui).setTooltipContent(tip);
      this.precision!.setLatLng(aqui).setRadius(precisionM);
    }
  }

  /** Encuadra al usuario junto al destino más cercano para que vea dónde queda. */
  private centrarEnUbicacion(aqui: [number, number]): void {
    const visibles = untracked(() => this.destinos());
    const cercano = [...(visibles.length ? visibles : DESTINOS)].sort(
      (a, b) => distanciaKm(aqui, a.coords) - distanciaKm(aqui, b.coords),
    )[0];
    // Arriba a la izquierda queda la leyenda: más margen para que no tape el punto ni su etiqueta.
    this.mapa!.flyToBounds(L.latLngBounds([aqui, cercano.coords]), {
      paddingTopLeft: [210, 80],
      paddingBottomRight: [300, 60],
      maxZoom: 12,
      duration: 0.9,
    });
    this.yo?.openTooltip();
  }

  /** Campings que usan los destinos visibles, con esos destinos (del más cercano al más lejano). */
  private campings(destinos: Destino[]): { camping: Camping; destinos: Destino[] }[] {
    return CAMPINGS.map((camping) => ({ camping, destinos: destinosDePunto({ tipo: 'camping', camping }, destinos) })).filter(
      (c) => c.destinos.length,
    );
  }

  /** Refugios que usan los destinos visibles. */
  private refugios(destinos: Destino[]): { refugio: Refugio; destinos: Destino[] }[] {
    return REFUGIOS.map((refugio) => ({ refugio, destinos: destinosDePunto({ tipo: 'refugio', refugio }, destinos) })).filter(
      (r) => r.destinos.length,
    );
  }

  /** Zonas de vivac propuestas por los destinos visibles. */
  private zonasVivac(destinos: Destino[]): { zona: ZonaVivac; destinos: Destino[] }[] {
    return ZONAS_VIVAC.map((zona) => ({ zona, destinos: destinosDePunto({ tipo: 'vivac', zona }, destinos) })).filter(
      (z) => z.destinos.length,
    );
  }

  /**
   * Pin con su etiqueta. «aLaIzquierda» lo dibuja junto al punto, no encima, para lugares que
   * comparten sitio con un paraje (el refugio en la misma cumbre que el destino).
   */
  private icono(clase: string, color: string, path: string, nombre: string, activo: boolean, aLaIzquierda = false): L.DivIcon {
    return L.divIcon({
      className: `marcador ${clase}${activo ? ' marcador--activo' : ''}${aLaIzquierda ? ' marcador--izquierda' : ''}`,
      html: `
        <span class="marcador__pin" style="--c:${color}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>
        </span>
        <span class="marcador__etiqueta">${nombre}</span>`,
      iconSize: [40, 48],
      iconAnchor: aLaIzquierda ? [62, 44] : [20, 48],
    });
  }

  private pintar(destinos: Destino[], capas: ReadonlySet<Capa>, seleccionado: Destino | null, punto: Punto | null): void {
    const grupo = this.grupo!;
    grupo.clearLayers();
    this.zonas.clearLayers();
    const marcadores: L.Marker[] = [];
    const nombres = (ds: Destino[]) => ds.map((d) => d.nombre).join(', ');

    if (capas.has('vivac')) {
      for (const { zona, destinos: suyos } of this.zonasVivac(destinos)) {
        const activo = punto ? punto.tipo === 'vivac' && punto.zona === zona : !!seleccionado && suyos.includes(seleccionado);
        const tip =
          `<span class="tip__tipo" style="--c:${COLOR_VIVAC}">Zona de vivac · ${zona.comunidad}</span>` +
          `<strong>${zona.nombre}</strong><small>${PERMISOS[zona.permiso].etiqueta} · área aproximada</small>` +
          `<small class="tip__rutas">Cerca de: ${nombres(suyos)}</small>`;
        const abrir = () => this.seleccionarPunto.emit({ tipo: 'vivac', zona });
        L.circle(zona.centro, {
          radius: zona.radioKm * 1000,
          className: `zona-vivac${activo ? ' zona-vivac--activa' : ''}`,
          bubblingMouseEvents: false,
        })
          .bindTooltip(tip, { className: 'tip tip--ancho', sticky: true })
          .on('click', abrir)
          .addTo(this.zonas);
        marcadores.push(
          L.marker(zona.centro, {
            icon: this.icono('marcador--vivac', COLOR_VIVAC, ICONOS_PERNOCTA.vivac, zona.nombre, activo),
            title: zona.nombre,
            zIndexOffset: activo ? 800 : -100,
          })
            .bindTooltip(tip, { direction: 'top', offset: [0, -46], className: 'tip tip--ancho' })
            .on('click', abrir),
        );
      }
    }

    if (capas.has('campings')) {
      for (const { camping, destinos: suyos } of this.campings(destinos)) {
        const activo = punto ? punto.tipo === 'camping' && punto.camping === camping : !!seleccionado && suyos.includes(seleccionado);
        marcadores.push(
          L.marker(camping.coords, {
            icon: this.icono('marcador--camping', COLOR_CAMPING, ICONOS_PERNOCTA.camping, camping.nombre, activo),
            title: camping.nombre,
            riseOnHover: true,
            zIndexOffset: activo ? 900 : 0,
          })
            .bindTooltip(
              `<span class="tip__tipo" style="--c:${COLOR_CAMPING}">Camping · ${camping.municipio}</span>` +
                `<strong>${camping.nombre}</strong><small>${camping.descripcion}</small>` +
                `<small class="tip__rutas">Base para: ${nombres(suyos)}</small>`,
              { direction: 'top', offset: [0, -46], className: 'tip tip--ancho' },
            )
            .on('click', () => this.seleccionarPunto.emit({ tipo: 'camping', camping })),
        );
      }
    }

    if (capas.has('refugios')) {
      for (const { refugio, destinos: suyos } of this.refugios(destinos)) {
        const activo = punto ? punto.tipo === 'refugio' && punto.refugio === refugio : !!seleccionado && suyos.includes(seleccionado);
        marcadores.push(
          L.marker(refugio.coords, {
            icon: this.icono(
              'marcador--refugio',
              COLOR_REFUGIO,
              ICONOS_PERNOCTA.refugio,
              refugio.nombre,
              activo,
              capas.has('parajes') && destinos.some((d) => distanciaKm(d.coords, refugio.coords) < 0.15),
            ),
            title: refugio.nombre,
            riseOnHover: true,
            zIndexOffset: activo ? 950 : 50,
          })
            .bindTooltip(
              `<span class="tip__tipo" style="--c:${COLOR_REFUGIO}">Refugio libre · ${refugio.altitud}</span>` +
                `<strong>${refugio.nombre}</strong><small>${refugio.descripcion}</small>` +
                `<small class="tip__rutas">${PERMISOS[refugio.permiso].etiqueta} · para: ${nombres(suyos)}</small>`,
              { direction: 'top', offset: [0, -46], className: 'tip tip--ancho' },
            )
            .on('click', () => this.seleccionarPunto.emit({ tipo: 'refugio', refugio })),
        );
      }
    }

    if (capas.has('parajes')) {
      for (const d of destinos) {
        const motivo = MOTIVOS[d.motivo];
        const activo = d === seleccionado;
        marcadores.push(
          L.marker(d.coords, {
            icon: this.icono(`marcador--${d.motivo}`, motivo.color, motivo.icono, d.nombre, activo),
            title: d.nombre,
            riseOnHover: true,
            zIndexOffset: activo ? 1000 : 100,
          })
            .bindTooltip(
              `<span class="tip__tipo" style="--c:${motivo.color}">${motivo.etiqueta}</span>` +
                `<strong>${d.nombre}</strong><small>${d.municipio} · ${d.provincia}</small>` +
                `<small class="tip__rutas">${d.rutas.length} rutas · base: ${d.base}</small>`,
              { direction: 'top', offset: [0, -46], className: 'tip' },
            )
            .on('click', () => this.seleccionarDestino.emit(d)),
        );
      }
    }

    grupo.addLayers(marcadores);
  }

  /**
   * Encuadra todos los destinos; con un punto pulsado, ese punto y el destino que se muestra;
   * con un destino abierto, su paraje, sus campings y su zona de vivac si está cerca.
   */
  private encuadrar(destinos: Destino[], seleccionado: Destino | null, punto: Punto | null, animar = true): void {
    const puntos: [number, number][] = [];
    if (punto) {
      puntos.push(coordsDePunto(punto));
      if (seleccionado) puntos.push(seleccionado.coords);
    } else {
      for (const d of seleccionado ? [seleccionado] : destinos) {
        puntos.push(d.coords);
        for (const p of d.dormir) {
          const lugar = buscarCamping(p.camping) ?? buscarRefugio(p.refugio);
          if (lugar) puntos.push(lugar.coords);
        }
      }
      // Con un destino abierto se incluye su zona de vivac si está cerca (no las que quedan a una hora de coche).
      if (seleccionado) {
        for (const p of seleccionado.dormir) {
          const zona = buscarZona(p.zona);
          if (zona && L.latLng(zona.centro).distanceTo(seleccionado.coords) < 40_000) puntos.push(zona.centro);
        }
      }
    }
    if (!puntos.length) return;
    const limites = L.latLngBounds(puntos);
    const opciones = { padding: [60, 60] as L.PointTuple, maxZoom: seleccionado ? 12 : 11 };
    if (animar) this.mapa!.flyToBounds(limites, { ...opciones, duration: 0.8 });
    else this.mapa!.fitBounds(limites, { ...opciones, animate: false });
  }

  ngOnDestroy(): void {
    this.observador?.disconnect();
    this.visibilidad?.disconnect();
    this.mapa?.remove();
  }
}
