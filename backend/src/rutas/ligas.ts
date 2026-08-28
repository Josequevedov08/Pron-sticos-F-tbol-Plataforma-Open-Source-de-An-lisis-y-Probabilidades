import { Router } from 'express';
import { competiciones, obtenerCompeticionPorId } from '../config/competiciones';
import { leerDeCache } from '../cache/cacheService';
import type { FilaTabla, LlaveEliminatoria, Partido } from '../modelos/tipos';

export const rutaLigas = Router();

/** Lista todas las competiciones soportadas, agrupadas por país, para poblar los filtros del frontend. */
rutaLigas.get('/', (_req, res) => {
  res.json({
    competiciones: competiciones.map((c) => ({
      id: c.id,
      nombre: c.nombre,
      pais: c.pais,
      confederacion: c.confederacion ?? null,
      tipo: c.tipo,
      formato: c.formato,
      disponible: c.idApiFootball !== null || c.idFootballDataOrg != null,
    })),
  });
});

rutaLigas.get('/:id/tabla', (req, res) => {
  const competicion = obtenerCompeticionPorId(req.params.id);
  if (!competicion) return res.status(404).json({ error: 'Competición no encontrada.' });
  const tabla = leerDeCache<FilaTabla[]>(`tabla:${competicion.id}`) ?? [];
  res.json({ competicionId: competicion.id, tabla });
});

rutaLigas.get('/:id/cuadro', (req, res) => {
  const competicion = obtenerCompeticionPorId(req.params.id);
  if (!competicion) return res.status(404).json({ error: 'Competición no encontrada.' });
  const cuadro = leerDeCache<LlaveEliminatoria[]>(`cuadro:${competicion.id}`) ?? [];
  res.json({ competicionId: competicion.id, cuadro });
});

rutaLigas.get('/:id/partidos', (req, res) => {
  const competicion = obtenerCompeticionPorId(req.params.id);
  if (!competicion) return res.status(404).json({ error: 'Competición no encontrada.' });
  const pagina = Math.max(1, Number(req.query.pagina ?? 1));
  const porPagina = Math.min(50, Math.max(1, Number(req.query.porPagina ?? 10)));
  const todos = leerDeCache<Partido[]>(`partidos:${competicion.id}`) ?? [];
  const inicio = (pagina - 1) * porPagina;
  res.json({
    competicionId: competicion.id,
    total: todos.length,
    pagina,
    porPagina,
    partidos: todos.slice(inicio, inicio + porPagina),
  });
});
