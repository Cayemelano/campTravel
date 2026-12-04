import { Component, computed, inject, input, model } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Video } from '../../data/destinos';

/**
 * Vídeo de YouTube con carga diferida: muestra la miniatura y solo inserta el
 * reproductor (youtube-nocookie) cuando el usuario pulsa «reproducir».
 *
 * La página comparte un único `activo` entre todos los vídeos, de modo que al
 * reproducir uno se detienen los demás, y al cambiar de vídeo vuelve la portada.
 */
@Component({
  selector: 'app-video-corto',
  template: `
    <figure class="video">
      <div class="video__marco">
        @if (reproduciendo()) {
          <iframe
            [src]="urlEmbed()"
            [title]="video().titulo"
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
            referrerpolicy="strict-origin-when-cross-origin"
          ></iframe>
        } @else {
          <button type="button" class="video__portada" (click)="reproducir()" [attr.aria-label]="'Reproducir: ' + video().titulo">
            <img [src]="miniatura()" [alt]="video().titulo" loading="lazy" />
            <span class="video__play" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5-11-6.5Z" /></svg>
            </span>
            <span class="video__sello" [class.video__sello--entorno]="video().relacion === 'entorno'">
              {{ video().relacion === 'lugar' ? 'Vídeo del lugar' : 'Vídeo del entorno' }}
            </span>
          </button>
        }
      </div>
      <figcaption>
        <span class="video__titulo">{{ video().titulo }}</span>
        <span class="video__canal">
          {{ video().canal }} ·
          <a [href]="'https://www.youtube.com/watch?v=' + video().id" target="_blank" rel="noopener">Ver en YouTube</a>
        </span>
        @if (video().relacion === 'entorno') {
          <span class="video__aviso">No hay un vídeo fiable del lugar exacto: este muestra el paraje o atractivo cercano.</span>
        }
      </figcaption>
    </figure>
  `,
})
export class VideoCorto {
  readonly video = input.required<Video>();
  /** Identifica la posición del vídeo en la página (p. ej. «ficha» o «estrellas»). */
  readonly clave = input.required<string>();
  /** Vídeo en reproducción en toda la página (compartido entre instancias). */
  readonly activo = model<string | null>(null);

  private readonly sanitizer = inject(DomSanitizer);
  private readonly identificador = computed(() => `${this.clave()}:${this.video().id}`);

  protected readonly reproduciendo = computed(() => this.activo() === this.identificador());
  protected readonly miniatura = computed(() => `https://i.ytimg.com/vi/${this.video().id}/hqdefault.jpg`);
  protected readonly urlEmbed = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${this.video().id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`,
    ),
  );

  protected reproducir(): void {
    this.activo.set(this.identificador());
  }
}
