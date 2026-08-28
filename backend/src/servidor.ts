import express from 'express';
import cors from 'cors';
import { entorno, tieneFootballData, tieneSupabase } from './config/env';
import { rutaEquipos } from './rutas/equipos';

const app = express();

app.use(cors({ origin: entorno.origenFrontend }));
app.use(express.json());

app.get('/api/salud', (_req, res) => {
  res.json({
    estado: 'ok',
    footballData: tieneFootballData(),
    supabase: tieneSupabase(),
  });
});

app.use('/api/equipos', rutaEquipos);

app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada.' });
});

app.listen(entorno.puerto, () => {
  console.log(`Servidor de Pronósticos Fútbol escuchando en http://localhost:${entorno.puerto}`);
  if (!tieneFootballData()) {
    console.warn('[configuración] Falta FOOTBALL_DATA_KEY en .env: las búsquedas no encontrarán nada nuevo.');
  }
  if (!tieneSupabase()) {
    console.warn(
      '[configuración] Faltan SUPABASE_URL/SUPABASE_KEY en .env: no habrá caché permanente, cada consulta irá directo a la API.',
    );
  }
});
