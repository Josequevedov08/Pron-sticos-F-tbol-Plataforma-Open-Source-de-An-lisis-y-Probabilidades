import { useState, type ReactNode } from 'react';
import { glosario } from '../../datos/glosario';

interface Props {
  termino: keyof typeof glosario | string;
  children: ReactNode;
}

/** Envuelve un término técnico y muestra su explicación breve al pasar el cursor (o al tocar en móvil). */
export function Tooltip({ termino, children }: Props) {
  const [visible, setVisible] = useState(false);
  const explicacion = glosario[termino.toLowerCase()];

  if (!explicacion) return <>{children}</>;

  return (
    <span
      style={{ position: 'relative', borderBottom: '1px dotted var(--color-texto-secundario)', cursor: 'help' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onClick={() => setVisible((v) => !v)}
      role="button"
      tabIndex={0}
      aria-label={`Definición: ${explicacion}`}
    >
      {children}
      {visible && (
        <span
          style={{
            position: 'absolute',
            bottom: '125%',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--color-texto)',
            color: 'var(--color-fondo)',
            padding: '6px 10px',
            borderRadius: 8,
            fontSize: 12,
            lineHeight: 1.4,
            width: 220,
            zIndex: 20,
            boxShadow: 'var(--sombra-tarjeta)',
          }}
        >
          {explicacion}
        </span>
      )}
    </span>
  );
}
