import { agregarApuesta } from '../../servicios/historialLocal';
import { Tooltip } from '../comunes/Tooltip';

interface Seleccion {
  partidoId: number;
  descripcion: string;
  probabilidad: number;
  competicionNombre: string;
}

interface Props {
  selecciones: Seleccion[];
  cuotaEstimada: number;
  probabilidadConjunta: number;
}

export function TarjetaCombinadaAlta({ selecciones, cuotaEstimada, probabilidadConjunta }: Props) {
  if (selecciones.length === 0) {
    return null;
  }

  const jugarCombinada = () => {
    agregarApuesta({
      descripcion: `Combinada alta: ${selecciones.map((s) => s.descripcion).join(' + ')}`,
      competicionNombre: 'Combinada (varias competiciones)',
      probabilidadEstimada: probabilidadConjunta,
    });
  };

  return (
    <div className="tarjeta" style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <h3 style={{ margin: 0 }}>🔥 Apuesta Combinada Alta</h3>
        <span
          style={{
            background: 'var(--color-exito)',
            color: '#fff',
            borderRadius: 999,
            padding: '4px 12px',
            fontWeight: 700,
            fontSize: 13,
          }}
        >
          <Tooltip termino="cuota">Cuota est. {cuotaEstimada.toFixed(2)}</Tooltip>
        </span>
      </div>
      <ul style={{ paddingLeft: 18, margin: '0 0 12px', display: 'flex', flexDirection: 'column', gap: 6 }}>
        {selecciones.map((s) => (
          <li key={s.partidoId} style={{ fontSize: 14 }}>
            {s.descripcion} <span style={{ color: 'var(--color-texto-secundario)' }}>({s.probabilidad}%)</span>
          </li>
        ))}
      </ul>
      <p style={{ fontSize: 12.5, color: 'var(--color-texto-secundario)', marginBottom: 14 }}>
        Probabilidad conjunta estimada: {probabilidadConjunta}%. Recuerda: es un cálculo estadístico propio, no una garantía.
      </p>
      <button
        onClick={jugarCombinada}
        style={{
          background: 'var(--color-exito)',
          color: '#fff',
          border: 'none',
          borderRadius: 8,
          padding: '10px 22px',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        Jugar combinada
      </button>
    </div>
  );
}
