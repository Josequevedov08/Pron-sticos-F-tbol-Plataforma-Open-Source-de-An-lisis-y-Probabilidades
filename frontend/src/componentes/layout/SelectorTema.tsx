import type { Tema } from '../../servicios/temaLocal';

interface Props {
  tema: Tema;
  onCambiar: (tema: Tema) => void;
}

export function SelectorTema({ tema, onCambiar }: Props) {
  return (
    <button
      onClick={() => onCambiar(tema === 'claro' ? 'oscuro' : 'claro')}
      aria-label="Cambiar tema claro/oscuro"
      title="Cambiar tema claro/oscuro"
      style={{
        border: '1px solid var(--color-borde)',
        background: 'var(--color-superficie-alterna)',
        color: 'var(--color-texto)',
        borderRadius: 8,
        padding: '8px 12px',
        cursor: 'pointer',
        fontSize: 14,
      }}
    >
      {tema === 'claro' ? '🌙 Oscuro' : '☀️ Claro'}
    </button>
  );
}
