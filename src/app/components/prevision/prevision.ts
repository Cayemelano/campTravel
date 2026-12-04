import { Component, computed, inject, input, resource } from '@angular/core';
import { localidadTiempo, urlPrevision } from '../../data/destinos';
import { DiaPrevision, PrevisionService } from './prevision.service';

type Cielo = 'despejado' | 'intervalos' | 'nublado' | 'niebla' | 'llovizna' | 'lluvia' | 'nieve' | 'tormenta';

/** Agrupa los códigos WMO de Open-Meteo en los estados que se dibujan. */
function cielo(codigo: number): Cielo {
  if (codigo === 0) return 'despejado';
  if (codigo <= 2) return 'intervalos';
  if (codigo === 3) return 'nublado';
  if (codigo === 45 || codigo === 48) return 'niebla';
  if (codigo >= 51 && codigo <= 57) return 'llovizna';
  if ((codigo >= 71 && codigo <= 77) || codigo === 85 || codigo === 86) return 'nieve';
  if (codigo >= 95) return 'tormenta';
  return 'lluvia';
}

const TEXTO_CIELO: Record<Cielo, string> = {
  despejado: 'Despejado',
  intervalos: 'Intervalos de nubes',
  nublado: 'Nublado',
  niebla: 'Niebla',
  llovizna: 'Llovizna',
  lluvia: 'Lluvia',
  nieve: 'Nieve',
  tormenta: 'Tormenta',
};

const METROS = new Intl.NumberFormat('es-ES', { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions);
const DIA = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric' });

/**
 * Previsión de los próximos 5 días en las coordenadas exactas del lugar
 * (a la altitud del modelo, útil en cumbres), con un enlace a la previsión detallada.
 */
@Component({
  selector: 'app-prevision',
  template: `
    <section class="prevision" [attr.aria-label]="'Previsión del tiempo en ' + lugar()">
      <header class="prevision__cabecera">
        <h3>El tiempo estos días</h3>
        @if (datos.hasValue()) {
          <span>Para {{ altitud() }} m de altitud</span>
        }
      </header>

      @if (datos.isLoading()) {
        <ol class="prevision__dias prevision__dias--cargando" aria-busy="true">
          @for (i of [0, 1, 2, 3, 4]; track i) {
            <li><span class="prevision__hueco"></span></li>
          }
        </ol>
      } @else if (datos.hasValue()) {
        <ol class="prevision__dias">
          @for (d of dias(); track d.fecha; let i = $index) {
            <li [attr.title]="d.texto" [class.prevision__dia--hoy]="i === 0">
              <span class="prevision__fecha">{{ d.etiqueta }}</span>
              <svg class="prevision__icono prevision__icono--{{ d.cielo }}" viewBox="0 0 32 32" role="img" [attr.aria-label]="d.texto">
                @switch (d.cielo) {
                  @case ('despejado') {
                    <circle class="sol" cx="16" cy="16" r="6" />
                    <path class="rayos" d="M16 3v4M16 25v4M3 16h4M25 16h4M6.8 6.8l2.8 2.8M22.4 22.4l2.8 2.8M6.8 25.2l2.8-2.8M22.4 9.6l2.8-2.8" />
                  }
                  @case ('intervalos') {
                    <circle class="sol" cx="12" cy="12" r="5" />
                    <path class="rayos" d="M12 2.5v2.5M2.5 12H5M5.3 5.3l1.8 1.8M18.7 5.3l-1.8 1.8" />
                    <path class="nube" d="M11 26h13a5 5 0 0 0 0-10 7 7 0 0 0-13.4 1.6A4.2 4.2 0 0 0 11 26Z" />
                  }
                  @case ('niebla') {
                    <path class="nube" d="M9 18h14a5 5 0 0 0 0-10 7 7 0 0 0-13.4 1.6A4.2 4.2 0 0 0 9 18Z" />
                    <path class="niebla" d="M5 22h22M8 26h16" />
                  }
                  @default {
                    <path class="nube" d="M9 20h15a5.5 5.5 0 0 0 0-11 7.5 7.5 0 0 0-14.5 1.8A4.6 4.6 0 0 0 9 20Z" />
                    @switch (d.cielo) {
                      @case ('llovizna') {
                        <path class="gotas" d="M12 24v2M18 24v2M24 24v2" />
                      }
                      @case ('lluvia') {
                        <path class="gotas" d="M11 23l-1.5 5M17 23l-1.5 5M23 23l-1.5 5" />
                      }
                      @case ('nieve') {
                        <path class="copos" d="M11 25h.01M17 27h.01M23 25h.01M14 29h.01M20 29h.01" />
                      }
                      @case ('tormenta') {
                        <path class="rayo" d="M17 21l-4 6h4l-2 4 6-7h-4l2-3Z" />
                      }
                    }
                  }
                }
              </svg>
              <span class="prevision__temp">
                <b>{{ d.maxima }}°</b><span class="prevision__min" [class.prevision__min--helada]="d.minima <= 0">{{ d.minima }}°</span>
              </span>
              <span class="prevision__dato" [class.prevision__dato--alto]="d.lluvia >= 60" title="Probabilidad de precipitación">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11Z" /></svg>
                {{ d.lluvia }}%
              </span>
              <span class="prevision__dato" [class.prevision__dato--alto]="d.viento >= 40" title="Viento máximo">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h11a3 3 0 1 0-3-3M3 15h15a3 3 0 1 1-3 3M3 12h8" /></svg>
                {{ d.viento }}
              </span>
            </li>
          }
        </ol>
        @if (avisos().length) {
          <ul class="prevision__avisos">
            @for (a of avisos(); track a) {
              <li>{{ a }}</li>
            }
          </ul>
        }
      } @else {
        <p class="prevision__error">No se ha podido cargar la previsión ahora mismo.</p>
      }

      <footer class="prevision__pie">
        <span>Datos: Open-Meteo · viento en km/h</span>
        <a [href]="enlace()" target="_blank" rel="noopener" [title]="'Previsión oficial de AEMET para ' + localidad() + ', el pueblo más cercano'">
          Previsión de AEMET en {{ localidad() }} →
        </a>
      </footer>
    </section>
  `,
})
export class PrevisionTiempo {
  readonly coords = input.required<[number, number]>();
  readonly lugar = input.required<string>();

  private readonly servicio = inject(PrevisionService);

  protected readonly datos = resource({
    params: () => this.coords(),
    loader: ({ params }) => this.servicio.obtener(params),
  });

  /** Con separador de miles, como el resto de altitudes de la guía (1.371 m). */
  protected readonly altitud = computed(() => (this.datos.hasValue() ? METROS.format(this.datos.value().altitud) : ''));

  protected readonly enlace = computed(() => urlPrevision(this.coords()));
  protected readonly localidad = computed(() => localidadTiempo(this.coords()).nombre);

  protected readonly dias = computed(() => {
    if (!this.datos.hasValue()) return [];
    return this.datos.value().dias.map((d, i) => {
      const c = cielo(d.codigo);
      return { ...d, cielo: c, texto: TEXTO_CIELO[c], etiqueta: this.etiquetaDia(d, i) };
    });
  });

  /** Avisos útiles para dormir fuera: heladas, viento fuerte o lluvia probable. */
  protected readonly avisos = computed(() => {
    const dias = this.dias();
    const avisos: string[] = [];
    const minima = Math.min(...dias.map((d) => d.minima));
    if (minima <= 0) avisos.push(`Heladas: mínimas de hasta ${minima}°`);
    if (dias.some((d) => d.viento >= 40)) avisos.push('Viento fuerte algún día');
    if (dias.some((d) => d.lluvia >= 60)) avisos.push('Lluvia probable algún día');
    if (dias.some((d) => d.cielo === 'tormenta')) avisos.push('Posibles tormentas');
    return avisos;
  });

  private etiquetaDia({ fecha }: DiaPrevision, indice: number): string {
    if (indice === 0) return 'Hoy';
    if (indice === 1) return 'Mañana';
    const [a, m, d] = fecha.split('-').map(Number);
    return DIA.format(new Date(a, m - 1, d)).replace('.', '');
  }
}
