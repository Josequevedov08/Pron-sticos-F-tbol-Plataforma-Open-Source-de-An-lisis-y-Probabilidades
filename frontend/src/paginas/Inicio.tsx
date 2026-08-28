import { useNavigate } from 'react-router-dom';
import { Buscador } from '../componentes/comunes/Buscador';
import type { Equipo } from '../servicios/api';

export function Inicio() {
  const navegar = useNavigate();
  const irAEquipo = (equipo: Equipo) => navegar(`/equipo/${equipo.id}`);

  return (
    <div
      className="contenedor"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 22,
        alignItems: 'center',
        textAlign: 'center',
        padding: '100px 20px 120px',
        minHeight: '60vh',
        justifyContent: 'center',
      }}
    >
      <span
        style={{
          fontSize: 12.5,
          fontWeight: 600,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          color: 'var(--color-primario)',
          background: 'var(--color-superficie-alterna)',
          border: '1px solid var(--color-borde)',
          borderRadius: 999,
          padding: '5px 14px',
        }}
      >
        Modelo estadístico propio · Poisson + forma reciente
      </span>

      <h1 style={{ margin: 0, fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: 800, lineHeight: 1.1, maxWidth: 760 }}>
        Analiza, predice y acierta con{' '}
        <span style={{ color: 'var(--color-primario)' }}>precisión matemática</span>
      </h1>

      <p style={{ margin: 0, color: 'var(--color-texto-secundario)', maxWidth: 560, fontSize: 15.5 }}>
        Estimaciones estadísticas propias — nunca cuotas reales de casas de apuestas. Escribe el nombre de un club de
        las principales ligas y competiciones cubiertas para ver su próximo partido al instante.
      </p>

      <div style={{ marginTop: 8 }}>
        <Buscador onSeleccionarEquipo={irAEquipo} />
      </div>
    </div>
  );
}
