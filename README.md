# campTravel

Guía para dormir en camping, refugio o al raso en la Región de Murcia y alrededores (Cazorla, Albacete y Alicante), con un mapa interactivo, rutas y vídeos cortos de cada lugar.

## Qué incluye

- **Once destinos** (cumbres, ríos, costa y cielo nocturno), cada uno con sus rutas, dónde dormir, recomendaciones y fuentes.
- **Campings, el refugio libre del Alto del Carche y zonas de vivac**, con el permiso que exige cada sitio según la normativa de su comunidad.
- **Previsión del tiempo** de 5 días en el punto exacto (Open-Meteo) y enlace a la previsión de AEMET del pueblo más cercano.
- **Cómo llegar** con Google Maps y tu ubicación en el mapa (si das permiso).

## Desarrollo

Necesita Node.js 20 o superior.

```bash
npm install
npm start          # servidor de desarrollo en http://localhost:4200
npm test           # pruebas unitarias (Vitest)
npm run build      # compilación de producción en dist/
```

## Datos y créditos

Mapas: Leaflet con teselas de Esri y OpenStreetMap. Tiempo: [Open-Meteo](https://open-meteo.com) y [AEMET](https://www.aemet.es). Los vídeos pertenecen a sus autores y se muestran desde YouTube. Distancias, tiempos y permisos son orientativos: consulta la normativa y las condiciones antes de salir.
