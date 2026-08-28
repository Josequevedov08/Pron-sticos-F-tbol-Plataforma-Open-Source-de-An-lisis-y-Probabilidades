import { useEffect, useRef, useState } from 'react';
import { api, type Equipo } from '../../servicios/api';
import { EscudoEquipo } from './EscudoEquipo';

interface Props {
  onSeleccionarEquipo: (equipo: Equipo) => void;
}

/** Barra de búsqueda global: escribir un equipo despliega instantáneamente sus coincidencias. */
export function Buscador({ onSeleccionarEquipo }: Props) {
  const [consulta, setConsulta] = useState('');
  const [resultados, setResultados] = useState<Equipo[]>([]);
  const [cargando, setCargando] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const referenciaCronometro = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (referenciaCronometro.current) clearTimeout(referenciaCronometro.current);
    if (consulta.trim().length < 2) {
      setResultados([]);
      return;
    }
    setCargando(true);
    referenciaCronometro.current = setTimeout(async () => {
      try {
        const { equipos } = await api.buscarEquipos(consulta.trim());
        setResultados(equipos);
        setAbierto(true);
      } catch {
        setResultados([]);
      } finally {
        setCargando(false);
      }
    }, 350);
    return () => {
      if (referenciaCronometro.current) clearTimeout(referenciaCronometro.current);
    };
  }, [consulta]);

  return (
    <div style={{ position: 'relative', width: '100%', maxWidth: 560 }}>
      <div style={{ position: 'relative' }}>
        <span
          aria-hidden
          style={{
            position: 'absolute',
            left: 16,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--color-texto-secundario)',
            fontSize: 15,
            pointerEvents: 'none',
          }}
        >
          ⌕
        </span>
        <input
          type="search"
          placeholder="Buscar un equipo (ej. Barcelona)…"
          value={consulta}
          onChange={(e) => setConsulta(e.target.value)}
          onFocus={() => resultados.length > 0 && setAbierto(true)}
          style={{
            width: '100%',
            padding: '14px 16px 14px 40px',
            borderRadius: 12,
            fontSize: 15,
          }}
        />
      </div>
      {abierto && consulta.trim().length >= 2 && (
        <div
          className="tarjeta"
          style={{ position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0, zIndex: 30, maxHeight: 320, overflowY: 'auto', textAlign: 'left' }}
        >
          {cargando && <div style={{ padding: 14, color: 'var(--color-texto-secundario)', fontSize: 13.5 }}>Buscando…</div>}
          {!cargando && resultados.length === 0 && (
            <div style={{ padding: 14, color: 'var(--color-texto-secundario)', fontSize: 13.5 }}>
              Sin coincidencias. Por ahora solo cubrimos equipos de las principales ligas europeas, Champions League,
              Eurocopa y Mundial.
            </div>
          )}
          {!cargando &&
            resultados.map((equipo, i) => (
              <button
                key={equipo.id}
                onClick={() => {
                  onSeleccionarEquipo(equipo);
                  setAbierto(false);
                  setConsulta(equipo.nombre);
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--color-superficie-alterna)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  padding: '11px 14px',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: i === resultados.length - 1 ? 'none' : '1px solid var(--color-borde)',
                  color: 'var(--color-texto)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontSize: 14,
                  transition: 'background-color 0.1s ease',
                }}
              >
                <EscudoEquipo url={equipo.escudoUrl} nombre={equipo.nombre} tamano={24} />
                <span>{equipo.nombre}</span>
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
