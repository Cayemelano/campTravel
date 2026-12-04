import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PrevisionTiempo } from './prevision';
import { Prevision, PrevisionService } from './prevision.service';

@Component({
  imports: [PrevisionTiempo],
  template: `<app-prevision [coords]="[38.4277, -1.16402]" lugar="La Madama" />`,
})
class Anfitrion {}

const datos: Prevision = {
  altitud: 1316,
  dias: [
    { fecha: '2026-12-04', codigo: 0, maxima: 9, minima: 2, lluvia: 3, viento: 10 },
    { fecha: '2026-12-05', codigo: 45, maxima: 10, minima: 1, lluvia: 0, viento: 5 },
    { fecha: '2026-12-06', codigo: 80, maxima: 6, minima: -1, lluvia: 70, viento: 23 },
    { fecha: '2026-12-07', codigo: 71, maxima: 6, minima: 1, lluvia: 33, viento: 45 },
    { fecha: '2026-12-08', codigo: 95, maxima: 9, minima: 0, lluvia: 0, viento: 6 },
  ],
};

describe('PrevisionTiempo', () => {
  const montar = async (obtener: () => Promise<Prevision>) => {
    TestBed.configureTestingModule({ imports: [Anfitrion], providers: [{ provide: PrevisionService, useValue: { obtener } }] });
    const fixture = TestBed.createComponent(Anfitrion);
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  };

  it('pinta los 5 días con su estado, temperaturas y avisos para dormir fuera', async () => {
    const el = await montar(() => Promise.resolve(datos));
    const dias = el.querySelectorAll('.prevision__dias li');
    expect(dias.length).toBe(5);
    expect(dias[0].textContent).toContain('Hoy');
    expect(dias[1].textContent).toContain('Mañana');
    expect(dias[2].getAttribute('title')).toBe('Lluvia');
    expect(dias[3].getAttribute('title')).toBe('Nieve');
    expect(el.querySelector('.prevision__cabecera span')?.textContent).toContain('1.316 m');
    expect(el.querySelectorAll('.prevision__min--helada').length).toBe(2);
    const avisos = [...el.querySelectorAll('.prevision__avisos li')].map((a) => a.textContent);
    expect(avisos).toEqual(['Heladas: mínimas de hasta -1°', 'Viento fuerte algún día', 'Lluvia probable algún día', 'Posibles tormentas']);
    expect(el.querySelector('.prevision__pie a')?.getAttribute('href')).toBe('https://www.aemet.es/es/eltiempo/prediccion/municipios/pinos-el-pinoso-id03105');
    expect(el.querySelector('.prevision__pie a')?.textContent).toContain('Previsión de AEMET en Pinoso');
  });

  it('si la previsión falla, lo dice y mantiene el enlace a la previsión detallada', async () => {
    const el = await montar(() => Promise.reject(new Error('sin red')));
    expect(el.querySelector('.prevision__error')).not.toBeNull();
    expect(el.querySelector('.prevision__pie a')).not.toBeNull();
  });
});
