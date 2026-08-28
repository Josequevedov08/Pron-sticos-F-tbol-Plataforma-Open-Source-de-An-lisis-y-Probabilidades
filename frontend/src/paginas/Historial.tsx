import { useEffect, useState } from 'react';
import {
  obtenerHistorial,
  actualizarEstadoApuesta,
  eliminarApuesta,
  type ApuestaGuardada,
  type EstadoApuesta,
} from '../servicios/historialLocal';

const colorPorEstado: Record<EstadoApuesta, string> = {
  pendiente: 'var(--color-advertencia)',
  ganada: 'var(--color-exito)',
  perdida: 'var(--color-peligro)',
  anulada: 'var(--color-texto-secundario)',
};

export function Historial() {
  const [apuestas, setApuestas] = useState<ApuestaGuardada[]>([]);

  useEffect(() => {
    setApuestas(obtenerHistorial());
  }, []);

  const cambiarEstado = (id: string, estado: EstadoApuesta) => {
    actualizarEstadoApuesta(id, estado);
    setApuestas(obtenerHistorial());
  };

  const eliminar = (id: string) => {
    eliminarApuesta(id);
    setApuestas(obtenerHistorial());
  };

  return (
    <div className="contenedor" style={{ padding: '28px 20px' }}>
      <h1>Mi Historial de Apuestas</h1>
      <p style={{ color: 'var(--color-texto-secundario)' }}>
        Guardado únicamente en este navegador (localStorage). Si limpias los datos del sitio o cambias de dispositivo, se
        perderá.
      </p>

      {apuestas.length === 0 && <p>Todavía no has seleccionado ninguna jugada.</p>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {apuestas.map((a) => (
          <div key={a.id} className="tarjeta" style={{ padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <p style={{ margin: 0, fontWeight: 600 }}>{a.descripcion}</p>
                <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--color-texto-secundario)' }}>
                  {a.competicionNombre} · {a.probabilidadEstimada}% estimado ·{' '}
                  {new Date(a.fechaCreacionIso).toLocaleString('es-ES')}
                </p>
              </div>
              <span style={{ color: colorPorEstado[a.estado], fontWeight: 700, fontSize: 12.5, textTransform: 'uppercase' }}>
                {a.estado}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <button onClick={() => cambiarEstado(a.id, 'ganada')}>Marcar ganada</button>
              <button onClick={() => cambiarEstado(a.id, 'perdida')}>Marcar perdida</button>
              <button onClick={() => cambiarEstado(a.id, 'anulada')}>Marcar anulada</button>
              <button onClick={() => eliminar(a.id)} style={{ marginLeft: 'auto', color: 'var(--color-peligro)' }}>
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
