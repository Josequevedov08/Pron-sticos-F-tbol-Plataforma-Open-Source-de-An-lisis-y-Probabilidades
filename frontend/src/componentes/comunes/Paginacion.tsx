interface Props {
  paginaActual: number;
  totalPaginas: number;
  onCambiar: (pagina: number) => void;
}

export function Paginacion({ paginaActual, totalPaginas, onCambiar }: Props) {
  if (totalPaginas <= 1) return null;
  return (
    <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16 }}>
      <button disabled={paginaActual <= 1} onClick={() => onCambiar(paginaActual - 1)}>
        ← Anterior
      </button>
      <span style={{ color: 'var(--color-texto-secundario)', alignSelf: 'center' }}>
        Página {paginaActual} de {totalPaginas}
      </span>
      <button disabled={paginaActual >= totalPaginas} onClick={() => onCambiar(paginaActual + 1)}>
        Siguiente →
      </button>
    </div>
  );
}
