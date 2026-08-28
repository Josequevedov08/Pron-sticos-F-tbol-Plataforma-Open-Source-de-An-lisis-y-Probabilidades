import type { CompeticionResumen } from '../../servicios/api';

interface Props {
  competiciones: CompeticionResumen[];
  seleccionId: string | null;
  onSeleccionar: (id: string) => void;
}

/** Agrupa competiciones por país/confederación para un filtro más navegable. */
export function FiltroLigas({ competiciones, seleccionId, onSeleccionar }: Props) {
  const grupos = new Map<string, CompeticionResumen[]>();
  for (const c of competiciones) {
    const clave = c.confederacion ?? c.pais;
    grupos.set(clave, [...(grupos.get(clave) ?? []), c]);
  }

  return (
    <div className="tarjeta" style={{ padding: 16, maxHeight: 560, overflowY: 'auto' }}>
      <h4 style={{ marginTop: 0 }}>Competiciones</h4>
      {Array.from(grupos.entries()).map(([grupo, lista]) => (
        <div key={grupo} style={{ marginBottom: 14 }}>
          <p style={{ fontSize: 12, textTransform: 'uppercase', color: 'var(--color-texto-secundario)', margin: '0 0 6px' }}>
            {grupo}
          </p>
          {lista.map((c) => (
            <button
              key={c.id}
              onClick={() => onSeleccionar(c.id)}
              disabled={!c.disponible}
              title={!c.disponible ? 'Aún sin ID de proveedor configurado' : undefined}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                padding: '6px 8px',
                borderRadius: 6,
                border: 'none',
                background: seleccionId === c.id ? 'var(--color-primario)' : 'transparent',
                color: seleccionId === c.id ? 'var(--color-primario-texto)' : c.disponible ? 'var(--color-texto)' : 'var(--color-texto-secundario)',
                cursor: c.disponible ? 'pointer' : 'not-allowed',
                fontSize: 13.5,
                opacity: c.disponible ? 1 : 0.5,
              }}
            >
              {c.nombre}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
