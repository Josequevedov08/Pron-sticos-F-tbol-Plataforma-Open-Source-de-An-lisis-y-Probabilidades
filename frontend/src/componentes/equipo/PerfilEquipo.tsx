import { useRef, useState } from 'react';
import { EscudoEquipo } from '../comunes/EscudoEquipo';
import { Tooltip } from '../comunes/Tooltip';
import { agregarApuesta } from '../../servicios/historialLocal';
import { alternarFavorito, esFavorito } from '../../servicios/favoritosLocal';
import { formatearFechaHoraUtc4 } from '../../servicios/formatoFecha';
import { etiquetaFase, etiquetaPosicion } from '../../servicios/etiquetasFase';

interface Props {
  datos: any;
}

/** Filas de métricas que ningún proveedor gratuito conocido expone todavía (ver README). */
const METRICAS_NO_DISPONIBLES = ['Remates a puerta', 'Tiros de esquina', 'Tarjetas amarillas', 'Faltas', 'Fuera de juego'];

/** Tarjeta de probabilidades individual: modelo de Poisson, 1X2, rendimiento pasado de ambos equipos e historial H2H. */
export function PerfilEquipo({ datos }: Props) {
  const [favorito, setFavorito] = useState<boolean | null>(null);
  const [yaJugada, setYaJugada] = useState(false);
  // `useRef`, no `useState`: el guard tiene que ser síncrono e inmediato. Con estado de React,
  // dos clics disparados en el mismo tick (antes de que React vuelva a renderizar) ven el mismo
  // valor "viejo" a través del closure y ambos pasan la validación — justo el bug de duplicados
  // que se pedía evitar. Una ref se muta al instante, sin esperar un re-render.
  const enviadoRef = useRef(false);

  if (!datos?.proximoPartido) {
    return (
      <div className="tarjeta" style={{ padding: 24, color: 'var(--color-texto-secundario)', fontSize: 14 }}>
        {datos?.mensaje ?? 'No se encontró un próximo partido para este equipo en las fuentes disponibles.'}
      </div>
    );
  }

  const {
    proximoPartido,
    competicionNombre,
    probabilidad,
    estadisticasLocal,
    estadisticasVisitante,
    historialEnfrentamientos,
    posicionLocal,
    posicionVisitante,
  } = datos;
  const yaFavorito = favorito ?? esFavorito(proximoPartido.local.id);
  const insigniaLocal = etiquetaPosicion(posicionLocal) ?? etiquetaFase(proximoPartido.etapa);
  const insigniaVisitante = etiquetaPosicion(posicionVisitante) ?? etiquetaFase(proximoPartido.etapa);

  // Evita que hacer clic varias veces seguidas (incluso en el mismo tick, antes de un re-render)
  // cree registros duplicados en el Historial Personal.
  const jugar = () => {
    if (enviadoRef.current) return;
    enviadoRef.current = true;
    agregarApuesta({
      descripcion: `${proximoPartido.local.nombre} vs ${proximoPartido.visitante.nombre}`,
      competicionNombre,
      probabilidadEstimada: probabilidad ? Math.max(probabilidad.probabilidadLocal, probabilidad.probabilidadVisitante) : 0,
    });
    setYaJugada(true); // solo para reflejarlo visualmente en el botón
  };

  return (
    <div className="tarjeta" style={{ overflow: 'hidden' }}>
      {/* Cabecera */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '22px 24px' }}>
        <div>
          <span
            style={{
              fontSize: 11.5,
              fontWeight: 600,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: 'var(--color-texto-secundario)',
            }}
          >
            {competicionNombre}
          </span>
          <h3 style={{ margin: '6px 0 4px', fontSize: 19 }}>
            {proximoPartido.local.nombre} vs {proximoPartido.visitante.nombre}
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--color-texto-secundario)' }}>
            {formatearFechaHoraUtc4(proximoPartido.fechaHoraIso)}
          </p>
        </div>
        <BotonFavorito
          activo={yaFavorito}
          onClick={() =>
            setFavorito(
              alternarFavorito({
                id: proximoPartido.local.id,
                nombre: proximoPartido.local.nombre,
                escudoUrl: proximoPartido.local.escudoUrl,
              }),
            )
          }
        />
      </div>

      {/* Escudos, con localía explícita e insignia de posición/fase */}
      <div
        style={{
          display: 'flex',
          gap: 28,
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '8px 24px 26px',
        }}
      >
        <EquipoConNombre equipo={proximoPartido.local} etiqueta="Local" insignia={insigniaLocal} />
        <span
          style={{
            fontSize: 12,
            fontWeight: 700,
            color: 'var(--color-texto-secundario)',
            background: 'var(--color-superficie-alterna)',
            border: '1px solid var(--color-borde)',
            borderRadius: 999,
            padding: '5px 11px',
            marginTop: 14,
          }}
        >
          VS
        </span>
        <EquipoConNombre equipo={proximoPartido.visitante} etiqueta="Visitante" insignia={insigniaVisitante} />
      </div>

      {probabilidad ? (
        <>
          {/* Métricas principales 1X2 */}
          <SeccionDivisoria titulo="Probabilidades del resultado">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              <TarjetaMetrica etiqueta={proximoPartido.local.nombre} valor={probabilidad.probabilidadLocal} destacada={probabilidad.probabilidadLocal >= probabilidad.probabilidadVisitante} />
              <TarjetaMetrica etiqueta="Empate" valor={probabilidad.probabilidadEmpate} />
              <TarjetaMetrica etiqueta={proximoPartido.visitante.nombre} valor={probabilidad.probabilidadVisitante} destacada={probabilidad.probabilidadVisitante > probabilidad.probabilidadLocal} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginTop: 12 }}>
              <TarjetaMetrica etiqueta={<Tooltip termino="ambos anotan">Ambos anotan</Tooltip>} valor={probabilidad.probabilidadAmbosAnotan} />
              <TarjetaMetrica etiqueta={<Tooltip termino="over/under">Más de 2.5 goles</Tooltip>} valor={probabilidad.probabilidadMasDe2_5} />
            </div>
            <p style={{ fontSize: 13, color: 'var(--color-texto-secundario)', margin: '14px 0 0', lineHeight: 1.5 }}>
              {probabilidad.justificacion}
            </p>
          </SeccionDivisoria>

          {/* Modelo de Poisson */}
          <SeccionDivisoria titulo={<Tooltip termino="goles esperados">Modelo de Poisson — goles esperados</Tooltip>}>
            <div style={{ display: 'flex', gap: 12 }}>
              <FilaGolEsperado nombre={proximoPartido.local.nombre} valor={probabilidad.golesEsperadosLocal} />
              <FilaGolEsperado nombre={proximoPartido.visitante.nombre} valor={probabilidad.golesEsperadosVisitante} />
            </div>
          </SeccionDivisoria>
        </>
      ) : (
        <SeccionDivisoria titulo="Probabilidades">
          <p style={{ color: 'var(--color-texto-secundario)', fontSize: 13.5, margin: 0 }}>
            Aún no hay suficientes estadísticas para calcular una probabilidad de este partido.
          </p>
        </SeccionDivisoria>
      )}

      {/* Rendimiento pasado */}
      <SeccionDivisoria titulo="Rendimiento pasado">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <RendimientoEquipo nombre={proximoPartido.local.nombre} estadisticas={estadisticasLocal} />
          <RendimientoEquipo nombre={proximoPartido.visitante.nombre} estadisticas={estadisticasVisitante} />
        </div>
        <p style={{ fontSize: 11.5, color: 'var(--color-texto-secundario)', margin: '10px 0 0' }}>
          Remates a puerta, corners, tarjetas, faltas y fuera de juego: no disponibles en la fuente gratuita actual
          (ningún proveedor libre que usamos expone estas métricas para la temporada en curso).
        </p>
      </SeccionDivisoria>

      {/* Bajas y ausencias */}
      <SeccionDivisoria titulo="Bajas y ausencias">
        <p style={{ margin: 0, fontSize: 13, color: 'var(--color-texto-secundario)' }}>
          No disponible con la fuente gratuita actual. Ningún proveedor libre que usamos expone convocatorias,
          lesiones o sanciones — esta sección quedará lista para poblarse en cuanto se integre una fuente que sí las
          cubra.
        </p>
      </SeccionDivisoria>

      {/* H2H */}
      {historialEnfrentamientos?.length > 0 && (
        <SeccionDivisoria titulo={<Tooltip termino="h2h">Enfrentamientos directos recientes</Tooltip>}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {historialEnfrentamientos.slice(0, 5).map((p: any, i: number) => (
              <div
                key={p.id}
                style={{
                  fontSize: 13.5,
                  color: 'var(--color-texto-secundario)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '9px 0',
                  borderTop: i === 0 ? 'none' : '1px solid var(--color-borde)',
                }}
              >
                <span style={{ color: 'var(--color-texto)' }}>
                  {p.local.nombre} <strong>{p.golesLocal ?? '-'}</strong> — <strong>{p.golesVisitante ?? '-'}</strong> {p.visitante.nombre}
                </span>
                <span>{formatearFechaHoraUtc4(p.fechaHoraIso).split(',')[0]}</span>
              </div>
            ))}
          </div>
        </SeccionDivisoria>
      )}

      {/* CTA */}
      <div style={{ padding: '20px 24px 24px' }}>
        <button
          onClick={jugar}
          disabled={yaJugada}
          style={{
            width: '100%',
            background: yaJugada ? 'var(--color-superficie-alterna)' : 'var(--color-primario)',
            color: yaJugada ? 'var(--color-texto-secundario)' : 'var(--color-primario-texto)',
            border: yaJugada ? '1px solid var(--color-borde)' : 'none',
            borderRadius: 10,
            padding: '13px 22px',
            fontWeight: 700,
            fontSize: 14.5,
            cursor: yaJugada ? 'default' : 'pointer',
          }}
        >
          {yaJugada ? '✓ Guardada en tu historial' : 'Jugar este partido'}
        </button>
      </div>
    </div>
  );
}

function SeccionDivisoria({ titulo, children }: { titulo: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{ borderTop: '1px solid var(--color-borde)', padding: '20px 24px' }}>
      <p
        style={{
          margin: '0 0 14px',
          fontSize: 11.5,
          fontWeight: 700,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          color: 'var(--color-texto-secundario)',
        }}
      >
        {titulo}
      </p>
      {children}
    </div>
  );
}

function TarjetaMetrica({ etiqueta, valor, destacada }: { etiqueta: React.ReactNode; valor: number; destacada?: boolean }) {
  return (
    <div
      style={{
        background: 'var(--color-superficie-alterna)',
        border: `1px solid ${destacada ? 'var(--color-primario)' : 'var(--color-borde)'}`,
        borderRadius: 10,
        padding: '12px 14px',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 11.5, color: 'var(--color-texto-secundario)', marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {etiqueta}
      </div>
      <div style={{ fontSize: 22, fontWeight: 800, color: destacada ? 'var(--color-primario)' : 'var(--color-texto)' }}>{valor}%</div>
    </div>
  );
}

function FilaGolEsperado({ nombre, valor }: { nombre: string; valor: number }) {
  return (
    <div style={{ flex: 1, background: 'var(--color-superficie-alterna)', border: '1px solid var(--color-borde)', borderRadius: 10, padding: '12px 14px' }}>
      <div style={{ fontSize: 12.5, color: 'var(--color-texto-secundario)', marginBottom: 4 }}>{nombre}</div>
      <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--color-primario)' }}>{valor}</div>
    </div>
  );
}

function BotonFavorito({ activo, onClick }: { activo: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title="Marcar como favorito"
      style={{
        background: 'var(--color-superficie-alterna)',
        border: '1px solid var(--color-borde)',
        borderRadius: 10,
        width: 38,
        height: 38,
        fontSize: 17,
        color: activo ? 'var(--color-primario)' : 'var(--color-texto-secundario)',
        flexShrink: 0,
      }}
    >
      {activo ? '★' : '☆'}
    </button>
  );
}

function EquipoConNombre({
  equipo,
  etiqueta,
  insignia,
}: {
  equipo: { nombre: string; escudoUrl: string };
  etiqueta: 'Local' | 'Visitante';
  insignia?: string | null;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: 1, maxWidth: 150 }}>
      <span
        style={{
          fontSize: 10.5,
          fontWeight: 700,
          letterSpacing: '0.05em',
          textTransform: 'uppercase',
          color: 'var(--color-texto-secundario)',
        }}
      >
        {etiqueta}
      </span>
      <EscudoEquipo url={equipo.escudoUrl} nombre={equipo.nombre} tamano={52} insignia={insignia} />
      <span style={{ fontSize: 13, fontWeight: 600, textAlign: 'center' }}>{equipo.nombre}</span>
    </div>
  );
}

/** "Variables clave" de rendimiento pasado de un equipo: promedios de goles y forma reciente. */
function RendimientoEquipo({ nombre, estadisticas }: { nombre: string; estadisticas: any }) {
  return (
    <div style={{ background: 'var(--color-superficie-alterna)', border: '1px solid var(--color-borde)', borderRadius: 10, padding: 14 }}>
      <p style={{ margin: '0 0 10px', fontWeight: 700, fontSize: 13.5 }}>{nombre}</p>
      {estadisticas ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12.5 }}>
          <FilaDato etiqueta="Partidos analizados" valor={String(estadisticas.partidosAnalizados)} />
          <FilaDato etiqueta="Goles a favor" valor={String(estadisticas.promedioGolesFavor)} />
          <FilaDato etiqueta="Goles en contra" valor={String(estadisticas.promedioGolesContra)} />
          <FilaDato
            etiqueta={<Tooltip termino="forma reciente">Forma reciente</Tooltip>}
            valor={estadisticas.ultimosResultados?.length ? estadisticas.ultimosResultados.join(' ') : 'sin datos'}
          />
          {METRICAS_NO_DISPONIBLES.map((m) => (
            <FilaDato key={m} etiqueta={m} valor="No disponible" atenuado />
          ))}
        </div>
      ) : (
        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--color-texto-secundario)' }}>Sin estadísticas disponibles todavía.</p>
      )}
    </div>
  );
}

function FilaDato({ etiqueta, valor, atenuado }: { etiqueta: React.ReactNode; valor: string; atenuado?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
      <span style={{ color: 'var(--color-texto-secundario)' }}>{etiqueta}</span>
      <span style={{ fontWeight: atenuado ? 400 : 600, color: atenuado ? 'var(--color-texto-secundario)' : 'var(--color-texto)', fontStyle: atenuado ? 'italic' : 'normal' }}>
        {valor}
      </span>
    </div>
  );
}
