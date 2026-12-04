import { Component, computed, input } from '@angular/core';

const TESELA = 256;
const ZOOM = 16;
/** Teselas a cada lado de la central: cubre marcos de hasta ~1.200 × 700 px. */
const RADIO_X = 2;
const RADIO_Y = 1;

/**
 * Vista aérea estática de un punto, compuesta con teselas de Esri World Imagery
 * y centrada en las coordenadas indicadas. Se usa cuando no hay un vídeo fiable.
 */
@Component({
  selector: 'app-vista-aerea',
  template: `
    <figure class="aerea">
      <div class="aerea__marco" role="img" [attr.aria-label]="'Vista aérea de ' + nombre()">
        @for (t of teselas(); track t.url) {
          <img class="aerea__tesela" [src]="t.url" alt="" loading="lazy" [style.left]="t.izquierda" [style.top]="t.arriba" />
        }
        <span class="aerea__pin" aria-hidden="true"></span>
        <span class="aerea__sello">Vista aérea</span>
      </div>
      <figcaption>
        <span class="aerea__titulo">{{ nombre() }} desde el aire</span>
        <span class="aerea__credito">Imágenes &copy; Esri, Maxar, Earthstar Geographics</span>
      </figcaption>
    </figure>
  `,
})
export class VistaAerea {
  readonly coords = input.required<[number, number]>();
  readonly nombre = input.required<string>();

  protected readonly teselas = computed(() => {
    const [lat, lon] = this.coords();
    const n = 2 ** ZOOM;
    // Posición del punto en píxeles del mapa mundial (proyección Web Mercator).
    const x = ((lon + 180) / 360) * n * TESELA;
    const rad = (lat * Math.PI) / 180;
    const y = ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n * TESELA;
    const tx = Math.floor(x / TESELA);
    const ty = Math.floor(y / TESELA);
    const teselas: { url: string; izquierda: string; arriba: string }[] = [];
    for (let dy = -RADIO_Y; dy <= RADIO_Y; dy++) {
      for (let dx = -RADIO_X; dx <= RADIO_X; dx++) {
        const cx = tx + dx;
        const cy = ty + dy;
        teselas.push({
          url: `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${ZOOM}/${cy}/${cx}`,
          // La esquina de cada tesela, relativa al centro del marco.
          izquierda: `calc(50% + ${Math.round(cx * TESELA - x)}px)`,
          arriba: `calc(50% + ${Math.round(cy * TESELA - y)}px)`,
        });
      }
    }
    return teselas;
  });
}
