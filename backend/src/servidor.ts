import express from 'express';
import cors from 'cors';
import { entorno, tieneApiFootball, tieneFootballData } from './config/env';
import { rutaLigas } from './rutas/ligas';
import { rutaPartidos } from './rutas/partidos';
import { rutaEquipos } from './rutas/equipos';
import { iniciarTrabajoDeRefresco } from './trabajos/refrescoProgramado';

const app = express();

app.use(cors({ origin: entorno.origenFrontend }));
app.use(express.json());

app.get('/api/salud', (_req, res) => {
  res.json({
    estado: 'ok',
    proveedores: {
      apiFootball: tieneApiFootball(),
      footballData: tieneFootballData(),
    },
  });
});

app.use('/api/ligas', rutaLigas);
app.use('/api/partidos', rutaPartidos);
app.use('/api/equipos', rutaEquipos);

app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada.' });
});

app.listen(entorno.puerto, () => {
  console.log(`Servidor de Pronósticos Fútbol escuchando en http://localhost:${entorno.puerto}`);
  if (!tieneApiFootball() && !tieneFootballData()) {
    console.warn(
      '[configuración] No hay ninguna clave de API configurada (.env). El sistema arrancará pero no tendrá datos hasta que agregues API_FOOTBALL_KEY o FOOTBALL_DATA_KEY.',
    );
  }
  iniciarTrabajoDeRefresco();
});
