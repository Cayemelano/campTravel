import { Injectable } from '@angular/core';

/** Previsión de un día en un punto concreto. */
export interface DiaPrevision {
  fecha: string;
  codigo: number;
  maxima: number;
  minima: number;
  /** Probabilidad máxima de precipitación del día (%). */
  lluvia: number;
  /** Racha media máxima del viento a 10 m (km/h). */
  viento: number;
}

export interface Prevision {
  /** Altitud que usa el modelo para el punto (m). */
  altitud: number;
  dias: DiaPrevision[];
}

interface RespuestaOpenMeteo {
  elevation: number;
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
    wind_speed_10m_max: number[];
  };
}

/**
 * Previsión de 5 días de Open-Meteo (gratuita, sin clave). Se guarda en memoria
 * durante 30 minutos para no repetir peticiones al abrir y cerrar fichas.
 */
@Injectable({ providedIn: 'root' })
export class PrevisionService {
  private readonly cache = new Map<string, { hasta: number; datos: Promise<Prevision> }>();

  obtener([lat, lon]: [number, number]): Promise<Prevision> {
    const clave = `${lat.toFixed(3)},${lon.toFixed(3)}`;
    const guardada = this.cache.get(clave);
    if (guardada && guardada.hasta > Date.now()) return guardada.datos;

    const url =
      'https://api.open-meteo.com/v1/forecast' +
      `?latitude=${lat}&longitude=${lon}` +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max' +
      '&timezone=Europe%2FMadrid&forecast_days=5';
    const datos = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`Open-Meteo respondió ${r.status}`);
        return r.json() as Promise<RespuestaOpenMeteo>;
      })
      .then(({ elevation, daily }) => ({
        altitud: Math.round(elevation),
        dias: daily.time.map((fecha, i) => ({
          fecha,
          codigo: daily.weather_code[i],
          maxima: Math.round(daily.temperature_2m_max[i]),
          minima: Math.round(daily.temperature_2m_min[i]),
          lluvia: daily.precipitation_probability_max[i] ?? 0,
          viento: Math.round(daily.wind_speed_10m_max[i]),
        })),
      }));
    // Si falla, no se guarda: el siguiente intento vuelve a pedirla.
    datos.catch(() => this.cache.delete(clave));
    this.cache.set(clave, { hasta: Date.now() + 30 * 60_000, datos });
    return datos;
  }
}
