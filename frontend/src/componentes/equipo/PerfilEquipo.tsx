import { useState } from 'react';
import { EscudoEquipo } from '../comunes/EscudoEquipo';
import { Tooltip } from '../comunes/Tooltip';
import { agregarApuesta } from '../../servicios/historialLocal';
import { alternarFavorito, esFavorito } from '../../servicios/favoritosLocal';

interface Props {
  datos: any;
}

/** Tarjeta de probabilidades individual: modelo de Poisson, 1X2, rendimiento pasado de ambos equipos e historial H2H. */
export function PerfilEquipo({ datos }: Props) {
  const [favorito, setFavorito] = useState<boolean | null>(null);

  if (!datos?.proximoPartido) {
    return (
      <div className="tarjeta" style={{ padding: 20, color: 'var(--color-texto-secundario)' }}>
        {datos?.mensaje ?? 'No se encontró un próximo partido para este equipo en las fuentes disponibles.'}
      </div>
    );
  }

  const { proximoPartido, competicionNombre, probabilidad, estadisticasLocal, estadisticasVisitante, historialEnfrentamientos } = datos;
  const yaFavorito = favorito ?? esFavorito(proximoPartido.local.id);

  const jugar = () => {
    agregarApuesta({
      descripcion: `${proximoPartido.local.nombre} vs ${proximoPartido.visitante.nombre}`,
      competicionNombre,
      probabilidadEstimada: probabilidad ? Math.max(probabilidad.probabilidadLocal, probabilidad.probabilidadVisitante) : 0,
    });
  };

  return (
    <div className="tarjeta" style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <span style={{ fontSize: 13, color: 'var(--color-texto-secundario)' }}>{competicionNombre}</span>
          <h3 style={{ margin: '4px 0' }}>
            {proximoPartido.local.nombre} vs {proximoPartido.visitante.nombre}
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--color-texto-secundario)' }}>
            {new Date(proximoPartido.fechaHoraIso).toLocaleString('es-ES')}
          </p>
        </div>
        <button
          onClick={() =>
            setFavorito(
              alternarFavorito({
                id: proximoPartido.local.id,
                nombre: proximoPartido.local.nombre,
                escudoUrl: proximoPartido.local.escudoUrl,
              }),
            )
          }
          title="Marcar como favorito"
          style={{ background: 'transparent', border: 'none', fontSize: 22, cursor: 'pointer' }}
        >
          {yaFavorito ? '★' : '☆'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 24, alignItems: 'center', margin: '16px 0' }}>
        <EscudoEquipo url={proximoPartido.local.escudoUrl} nombre={proximoPartido.local.nombre} tamano={56} />
        <span style={{ fontWeight: 700, color: 'var(--color-texto-secundario)' }}>VS</span>
        <EscudoEquipo url={proximoPartido.visitante.escudoUrl} nombre={proximoPartido.visitante.nombre} tamano={56} />
      </div>

      {probabilidad ? (
        <>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
            <Metrica etiqueta="Local" valor={`${probabilidad.probabilidadLocal}%`} destacada={probabilidad.probabilidadLocal >= probabilidad.probabilidadVisitante} />
            <Metrica etiqueta="Empate" valor={`${probabilidad.probabilidadEmpate}%`} />
            <Metrica etiqueta="Visitante" valor={`${probabilidad.probabilidadVisitante}%`} destacada={probabilidad.probabilidadVisitante > probabilidad.probabilidadLocal} />
            <Metrica etiqueta={<Tooltip termino="ambos anotan">Ambos anotan</Tooltip>} valor={`${probabilidad.probabilidadAmbosAnotan}%`} />
            <Metrica etiqueta={<Tooltip termino="over/under">+2.5 goles</Tooltip>} valor={`${probabilidad.probabilidadMasDe2_5}%`} />
          </div>

          <p style={{ fontSize: 13.5, color: 'var(--color-texto-secundario)', margin: '0 0 16px' }}>{probabilidad.justificacion}</p>

          <div className="tarjeta" style={{ padding: 14, marginBottom: 16, background: 'var(--color-superficie-alterna)' }}>
            <p style={{ margin: '0 0 8px', fontSize: 12.5, fontWeight: 700, color: 'var(--color-texto-secundario)', textTransform: 'uppercase' }}>
              <Tooltip termino="goles esperados">Modelo de Poisson — goles esperados</Tooltip>
            </p>
            <div style={{ display: 'flex', gap: 24 }}>
              <span>
                {proximoPartido.local.nombre}: <strong>{probabilidad.golesEsperadosLocal}</strong>
              </span>
              <span>
                {proximoPartido.visitante.nombre}: <strong>{probabilidad.golesEsperadosVisitante}</strong>
              </span>
            </div>
          </div>
        </>
      ) : (
        <p style={{ color: 'var(--color-texto-secundario)', fontSize: 13.5, marginBottom: 16 }}>
          Aún no hay suficientes estadísticas para calcular una probabilidad de este partido.
        </p>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <RendimientoEquipo nombre={proximoPartido.local.nombre} estadisticas={estadisticasLocal} />
        <RendimientoEquipo nombre={proximoPartido.visitante.nombre} estadisticas={estadisticasVisitante} />
      </div>

      {historialEnfrentamientos?.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <p style={{ margin: '0 0 8px', fontSize: 12.5, fontWeight: 700, color: 'var(--color-texto-secundario)', textTransform: 'uppercase' }}>
            <Tooltip termino="h2h">Enfrentamientos directos recientes</Tooltip>
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {historialEnfrentamientos.slice(0, 5).map((p: any) => (
              <div key={p.id} style={{ fontSize: 13, color: 'var(--color-texto-secundario)', display: 'flex', justifyContent: 'space-between' }}>
                <span>
                  {p.local.nombre} {p.golesLocal ?? '-'} — {p.golesVisitante ?? '-'} {p.visitante.nombre}
                </span>
                <span>{new Date(p.fechaHoraIso).toLocaleDateString('es-ES')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={jugar}
        style={{
          background: 'var(--color-primario)',
          color: 'var(--color-primario-texto)',
          border: 'none',
          borderRadius: 8,
          padding: '10px 22px',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        Jugar esta selección
      </button>
    </div>
  );
}

function Metrica({ etiqueta, valor, destacada }: { etiqueta: React.ReactNode; valor: string; destacada?: boolean }) {
  return (
    <div
      style={{
        background: destacada ? 'var(--color-primario)' : 'var(--color-superficie-alterna)',
        color: destacada ? 'var(--color-primario-texto)' : 'var(--color-texto)',
        borderRadius: 8,
        padding: '8px 14px',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 11, opacity: 0.8 }}>{etiqueta}</div>
      <div style={{ fontWeight: 700 }}>{valor}</div>
    </div>
  );
}

/** "Variables clave" de rendimiento pasado de un equipo: promedios de goles y forma reciente. */
function RendimientoEquipo({ nombre, estadisticas }: { nombre: string; estadisticas: any }) {
  return (
    <div className="tarjeta" style={{ padding: 12 }}>
      <p style={{ margin: '0 0 6px', fontWeight: 700, fontSize: 13.5 }}>{nombre}</p>
      {estadisticas ? (
        <div style={{ fontSize: 12.5, color: 'var(--color-texto-secundario)', display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span>Partidos analizados: {estadisticas.partidosAnalizados}</span>
          <span>
            Goles a favor: {estadisticas.promedioGolesFavor} · en contra: {estadisticas.promedioGolesContra}
          </span>
          <span>
            <Tooltip termino="forma reciente">Forma reciente</Tooltip>:{' '}
            {estadisticas.ultimosResultados?.length ? estadisticas.ultimosResultados.join(' ') : 'sin datos'}
          </span>
        </div>
      ) : (
        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--color-texto-secundario)' }}>Sin estadísticas disponibles todavía.</p>
      )}
    </div>
  );
}
