/**
 * Aviso legal fijo, visible en todas las páginas, tal como lo exige el alcance del proyecto.
 * No se debe quitar ni condensar el texto del disclaimer.
 */
export function PieDePagina() {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--color-borde)',
        background: 'var(--color-superficie-alterna)',
        padding: '14px 20px',
        fontSize: 12.5,
        color: 'var(--color-texto-secundario)',
      }}
    >
      <div className="contenedor" style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', textAlign: 'center' }}>
        <p style={{ margin: 0, fontWeight: 600, color: 'var(--color-texto)' }}>
          No nos hacemos responsables por las apuestas, apueste responsablemente, la IA puede cometer errores.
        </p>
        <p style={{ margin: 0 }}>
          Todas las probabilidades mostradas son estimaciones estadísticas propias, no cuotas reales de casas de apuestas ni garantía de resultado.
        </p>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
          <a href="/manual#privacidad">Política de privacidad</a>
          <span>·</span>
          <a href="/manual">Manual de uso</a>
          <span>·</span>
          <span title="Apoyo voluntario opcional">
            Apoya el proyecto: <a href="#" onClick={(e) => e.preventDefault()}>PayPal</a> ·{' '}
            <a href="#" onClick={(e) => e.preventDefault()}>Cripto</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
