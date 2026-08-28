import { useEffect, useState } from 'react';
import { api, type CompeticionResumen, type Partido } from '../servicios/api';
import { FiltroLigas } from '../componentes/ligas/FiltroLigas';
import { TablaPosiciones } from '../componentes/ligas/TablaPosiciones';
import { CuadroEliminatoria } from '../componentes/ligas/CuadroEliminatoria';
import { Paginacion } from '../componentes/comunes/Paginacion';
import { EscudoEquipo } from '../componentes/comunes/EscudoEquipo';

export function Ligas() {
  const [competiciones, setCompeticiones] = useState<CompeticionResumen[]>([]);
  const [seleccionId, setSeleccionId] = useState<string | null>(null);
  const [partidos, setPartidos] = useState<Partido[]>([]);
  const [tabla, setTabla] = useState<any[]>([]);
  const [cuadro, setCuadro] = useState<any[]>([]);
  const [pagina, setPagina] = useState(1);
  const [total, setTotal] = useState(0);
  const porPagina = 10;

  useEffect(() => {
    api.ligas().then((r) => {
      setCompeticiones(r.competiciones);
      const primeraDisponible = r.competiciones.find((c) => c.disponible);
      if (primeraDisponible) setSeleccionId(primeraDisponible.id);
    });
  }, []);

  useEffect(() => {
    if (!seleccionId) return;
    setPagina(1);
    api.tablaDeLiga(seleccionId).then((r) => setTabla(r.tabla)).catch(() => setTabla([]));
    api.cuadroDeLiga(seleccionId).then((r) => setCuadro(r.cuadro)).catch(() => setCuadro([]));
  }, [seleccionId]);

  useEffect(() => {
    if (!seleccionId) return;
    api
      .partidosDeLiga(seleccionId, pagina)
      .then((r) => {
        setPartidos(r.partidos);
        setTotal(r.total);
      })
      .catch(() => {
        setPartidos([]);
        setTotal(0);
      });
  }, [seleccionId, pagina]);

  const competicionSeleccionada = competiciones.find((c) => c.id === seleccionId);
  const esFormatoEliminatoria = competicionSeleccionada?.formato !== 'liga';

  return (
    <div className="contenedor" style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 280px) 1fr', gap: 20, padding: '28px 20px' }}>
      <FiltroLigas competiciones={competiciones} seleccionId={seleccionId} onSeleccionar={setSeleccionId} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {competicionSeleccionada && <h2 style={{ margin: 0 }}>{competicionSeleccionada.nombre}</h2>}

        <div style={{ display: 'grid', gridTemplateColumns: esFormatoEliminatoria ? '1fr' : '2fr 1fr', gap: 20 }}>
          <div>
            <h4>Próximos partidos (hoy y mañana)</h4>
            {partidos.length === 0 && (
              <p style={{ color: 'var(--color-texto-secundario)', fontSize: 13.5 }}>
                Sin partidos en caché para esta ventana de tiempo.
              </p>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {partidos.map((p) => (
                <div key={p.id} className="tarjeta" style={{ padding: 12, display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5 }}>
                  <EscudoEquipo url={p.local.escudoUrl} nombre={p.local.nombre} tamano={22} />
                  <span>{p.local.nombre}</span>
                  <span style={{ color: 'var(--color-texto-secundario)' }}>vs</span>
                  <span>{p.visitante.nombre}</span>
                  <EscudoEquipo url={p.visitante.escudoUrl} nombre={p.visitante.nombre} tamano={22} />
                  <span style={{ marginLeft: 'auto', color: 'var(--color-texto-secundario)' }}>
                    {new Date(p.fechaHoraIso).toLocaleString('es-ES')}
                  </span>
                </div>
              ))}
            </div>
            <Paginacion paginaActual={pagina} totalPaginas={Math.max(1, Math.ceil(total / porPagina))} onCambiar={setPagina} />
          </div>

          {!esFormatoEliminatoria && (
            <div>
              <h4>Tabla de posiciones</h4>
              <TablaPosiciones filas={tabla} />
            </div>
          )}
        </div>

        {esFormatoEliminatoria && (
          <div>
            <h4>Cuadro de eliminatoria</h4>
            <CuadroEliminatoria cuadro={cuadro} />
          </div>
        )}
      </div>
    </div>
  );
}
