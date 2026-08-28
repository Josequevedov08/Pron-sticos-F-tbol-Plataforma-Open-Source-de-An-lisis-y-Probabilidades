interface Props {
  url: string;
  nombre: string;
  tamano?: number;
  /** Insignia flotante opcional en la esquina superior (ej. "4.º" en tabla, o "Cuartos" en fase eliminatoria). */
  insignia?: string | null;
}

/** Escudo de equipo con fallback a iniciales si la imagen no carga (equipo no cubierto por la fuente gratuita). */
export function EscudoEquipo({ url, nombre, tamano = 32, insignia }: Props) {
  const iniciales = nombre
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div style={{ position: 'relative', width: tamano, height: tamano, flexShrink: 0 }}>
      <img
        src={url}
        alt={`Escudo de ${nombre}`}
        width={tamano}
        height={tamano}
        style={{ objectFit: 'contain', borderRadius: 6, display: 'block' }}
        onError={(e) => {
          const objetivo = e.currentTarget;
          objetivo.style.display = 'none';
          const contenedor = objetivo.parentElement;
          if (contenedor && !contenedor.querySelector('.escudo-fallback')) {
            const span = document.createElement('span');
            span.className = 'escudo-fallback';
            span.textContent = iniciales;
            span.style.cssText = `display:inline-flex;align-items:center;justify-content:center;width:${tamano}px;height:${tamano}px;border-radius:6px;background:var(--color-superficie-alterna);font-size:${tamano * 0.4}px;font-weight:600;`;
            contenedor.appendChild(span);
          }
        }}
      />
      {insignia && (
        <span
          title="Posición en tabla / fase del torneo"
          style={{
            position: 'absolute',
            top: -6,
            right: -8,
            background: 'var(--color-primario)',
            color: 'var(--color-primario-texto)',
            fontSize: Math.max(9, tamano * 0.2),
            fontWeight: 800,
            borderRadius: 999,
            padding: '2px 6px',
            lineHeight: 1.3,
            border: '2px solid var(--color-superficie)',
            whiteSpace: 'nowrap',
          }}
        >
          {insignia}
        </span>
      )}
    </div>
  );
}
