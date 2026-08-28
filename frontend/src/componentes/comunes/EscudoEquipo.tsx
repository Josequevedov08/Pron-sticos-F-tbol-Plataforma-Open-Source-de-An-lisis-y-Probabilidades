interface Props {
  url: string;
  nombre: string;
  tamano?: number;
}

/** Escudo de equipo con fallback a iniciales si la imagen no carga (equipo no cubierto por la fuente gratuita). */
export function EscudoEquipo({ url, nombre, tamano = 32 }: Props) {
  const iniciales = nombre
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <img
      src={url}
      alt={`Escudo de ${nombre}`}
      width={tamano}
      height={tamano}
      style={{ objectFit: 'contain', borderRadius: 6 }}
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
  );
}
