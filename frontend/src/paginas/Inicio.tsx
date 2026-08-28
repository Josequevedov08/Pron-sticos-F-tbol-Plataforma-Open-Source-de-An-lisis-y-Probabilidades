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
        gap: 16,
        alignItems: 'center',
        textAlign: 'center',
        padding: '80px 20px',
        minHeight: '60vh',
        justifyContent: 'center',
      }}
    >
      <h1 style={{ margin: 0 }}>Busca un equipo y analiza su próximo partido</h1>
      <p style={{ margin: 0, color: 'var(--color-texto-secundario)', maxWidth: 560 }}>
        Estimaciones estadísticas propias (modelo de Poisson + forma reciente + historial de enfrentamientos) — nunca
        cuotas reales de casas de apuestas. Escribe el nombre de un club, cualquiera, de cualquier liga o país.
      </p>
      <Buscador onSeleccionarEquipo={irAEquipo} />
    </div>
  );
}
