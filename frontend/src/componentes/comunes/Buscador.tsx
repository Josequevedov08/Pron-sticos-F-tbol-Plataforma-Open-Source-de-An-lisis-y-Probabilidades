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
    <div style={{ position: 'relative', width: '100%', maxWidth: 420 }}>
      <input
        type="search"
        placeholder="Buscar un equipo (ej. Barcelona)…"
        value={consulta}
        onChange={(e) => setConsulta(e.target.value)}
        onFocus={() => resultados.length > 0 && setAbierto(true)}
        style={{
          width: '100%',
          padding: '10px 14px',
          borderRadius: 10,
          border: '1px solid var(--color-borde)',
          background: 'var(--color-superficie)',
          color: 'var(--color-texto)',
          fontSize: 14,
        }}
      />
      {abierto && (consulta.trim().length >= 2) && (
        <div
          className="tarjeta"
          style={{ position: 'absolute', top: '110%', left: 0, right: 0, zIndex: 30, maxHeight: 320, overflowY: 'auto' }}
        >
          {cargando && <div style={{ padding: 12, color: 'var(--color-texto-secundario)' }}>Buscando…</div>}
          {!cargando && resultados.length === 0 && (
            <div style={{ padding: 12, color: 'var(--color-texto-secundario)' }}>
              Sin coincidencias en las fuentes disponibles.
            </div>
          )}
          {!cargando &&
            resultados.map((equipo) => (
              <button
                key={equipo.id}
                onClick={() => {
                  onSeleccionarEquipo(equipo);
                  setAbierto(false);
                  setConsulta(equipo.nombre);
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  width: '100%',
                  padding: '10px 14px',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid var(--color-borde)',
                  color: 'var(--color-texto)',
                  cursor: 'pointer',
                  textAlign: 'left',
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
