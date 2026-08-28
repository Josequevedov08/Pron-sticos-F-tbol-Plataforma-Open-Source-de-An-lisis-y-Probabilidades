import { NavLink } from 'react-router-dom';
import type { Tema } from '../../servicios/temaLocal';
import { SelectorTema } from './SelectorTema';

interface Props {
  tema: Tema;
  onCambiarTema: (tema: Tema) => void;
}

const enlaces = [
  { a: '/', texto: 'Buscar' },
  { a: '/historial', texto: 'Mi Historial' },
  { a: '/manual', texto: 'Manual de Uso' },
];

export function CabeceraApp({ tema, onCambiarTema }: Props) {
  return (
    <header
      style={{
        borderBottom: '1px solid var(--color-borde)',
        background: 'var(--color-fondo)',
        position: 'sticky',
        top: 0,
        zIndex: 40,
        backdropFilter: 'blur(8px)',
      }}
    >
      <div
        className="contenedor"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '16px 20px' }}
      >
        <NavLink
          to="/"
          style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 17, textDecoration: 'none', color: 'var(--color-texto)' }}
        >
          <span
            style={{
              display: 'inline-flex',
              width: 26,
              height: 26,
              borderRadius: 7,
              background: 'var(--color-primario)',
              color: 'var(--color-primario-texto)',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
            }}
          >
            ⚽
          </span>
          Pronósticos Fútbol
        </NavLink>
        <nav style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
          {enlaces.map((enlace) => (
            <NavLink
              key={enlace.a}
              to={enlace.a}
              style={({ isActive }) => ({
                textDecoration: 'none',
                fontSize: 14,
                fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--color-primario)' : 'var(--color-texto-secundario)',
              })}
            >
              {enlace.texto}
            </NavLink>
          ))}
        </nav>
        <SelectorTema tema={tema} onCambiar={onCambiarTema} />
      </div>
    </header>
  );
}
