import { EscudoEquipo } from '../comunes/EscudoEquipo';
import { Tooltip } from '../comunes/Tooltip';
import { agregarApuesta } from '../../servicios/historialLocal';
import { alternarFavorito, esFavorito } from '../../servicios/favoritosLocal';
import { useState } from 'react';

interface Props {
  datos: any;
}

export function PerfilEquipo({ datos }: Props) {
  const [favorito, setFavorito] = useState<boolean | null>(null);

  if (!datos?.proximoPartido) {
    return (
      <div className="tarjeta" style={{ padding: 20, color: 'var(--color-texto-secundario)' }}>
        {datos?.mensaje ?? 'No se encontró información próxima para este equipo en las fuentes gratuitas disponibles.'}
      </div>
    );
  }

  const { proximoPartido, competicionNombre, probabilidad, estadisticas } = datos;
  const equipoMostrado = proximoPartido.local;
  const yaFavorito = favorito ?? esFavorito(equipoMostrado.id);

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
          onClick={() => setFavorito(alternarFavorito({ id: equipoMostrado.id, nombre: equipoMostrado.nombre, escudoUrl: equipoMostrado.escudoUrl }))}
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
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 12 }}>
          <Metrica etiqueta="Local" valor={`${probabilidad.probabilidadLocal}%`} />
          <Metrica etiqueta="Empate" valor={`${probabilidad.probabilidadEmpate}%`} />
          <Metrica etiqueta="Visitante" valor={`${probabilidad.probabilidadVisitante}%`} />
          <Metrica etiqueta={<Tooltip termino="ambos anotan">Ambos anotan</Tooltip>} valor={`${probabilidad.probabilidadAmbosAnotan}%`} />
          <Metrica etiqueta={<Tooltip termino="over/under">+2.5 goles</Tooltip>} valor={`${probabilidad.probabilidadMasDe2_5}%`} />
        </div>
      ) : (
        <p style={{ color: 'var(--color-texto-secundario)', fontSize: 13.5 }}>
          Aún no hay suficientes estadísticas en caché para calcular una probabilidad de este partido.
        </p>
      )}

      {estadisticas && (
        <p style={{ fontSize: 13, color: 'var(--color-texto-secundario)' }}>
          Promedio de goles a favor: {estadisticas.promedioGolesFavor} · en contra: {estadisticas.promedioGolesContra} ·
          últimos resultados: {estadisticas.ultimosResultados?.join(' ') || 'sin datos'}
        </p>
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
          marginTop: 8,
        }}
      >
        Jugar esta selección
      </button>
    </div>
  );
}

function Metrica({ etiqueta, valor }: { etiqueta: React.ReactNode; valor: string }) {
  return (
    <div style={{ background: 'var(--color-superficie-alterna)', borderRadius: 8, padding: '8px 14px', textAlign: 'center' }}>
      <div style={{ fontSize: 11, color: 'var(--color-texto-secundario)' }}>{etiqueta}</div>
      <div style={{ fontWeight: 700 }}>{valor}</div>
    </div>
  );
}
