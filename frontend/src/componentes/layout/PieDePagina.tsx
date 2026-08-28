const CORREO_PAYPAL = 'joseramonquevedovillalobos@gmail.com';
const ENLACE_DONACION = `https://www.paypal.com/donate/?business=${encodeURIComponent(CORREO_PAYPAL)}&currency_code=USD`;

/**
 * Aviso legal fijo, visible en todas las páginas, tal como lo exige el alcance del proyecto.
 * No se debe quitar ni condensar el texto del disclaimer.
 */
export function PieDePagina() {
  return (
    <footer style={{ borderTop: '1px solid var(--color-borde)', background: 'var(--color-fondo)' }}>
      <div className="contenedor" style={{ padding: '28px 20px 20px' }}>
        {/* Bloque de apoyo / donaciones */}
        <div
          className="tarjeta"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'wrap',
            padding: '16px 20px',
            marginBottom: 20,
          }}
        >
          <div>
            <p style={{ margin: 0, fontWeight: 700, fontSize: 14 }}>💚 Apoya este proyecto open source</p>
            <p style={{ margin: '2px 0 0', fontSize: 12.5, color: 'var(--color-texto-secundario)' }}>
              Si te resulta útil, una donación voluntaria vía PayPal ayuda a mantenerlo gratis para todos.
            </p>
          </div>
          <a
            href={ENLACE_DONACION}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: 'var(--color-primario)',
              color: 'var(--color-primario-texto)',
              textDecoration: 'none',
              fontWeight: 700,
              fontSize: 13.5,
              borderRadius: 8,
              padding: '9px 18px',
              whiteSpace: 'nowrap',
            }}
          >
            Donar vía PayPal
          </a>
        </div>

        {/* Disclaimer legal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', textAlign: 'center', fontSize: 12.5, color: 'var(--color-texto-secundario)' }}>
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
          </div>
        </div>
      </div>
    </footer>
  );
}
