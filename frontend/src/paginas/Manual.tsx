export function Manual() {
  return (
    <div className="contenedor" style={{ padding: '28px 20px', maxWidth: 760, lineHeight: 1.6 }}>
      <h1>Manual de Uso</h1>

      <h3>1. Pantalla de Inicio</h3>
      <p>
        Al entrar verás un carrusel con los 3 a 5 partidos que nuestro modelo estadístico considera con mayor probabilidad
        de acierto, junto a una breve justificación. También encontrarás una sugerencia de <strong>Combinada Alta</strong>,
        que agrupa varias selecciones con alta probabilidad individual para alcanzar una cuota estimada de 6.0 o más.
      </p>

      <h3>2. Buscador Global</h3>
      <p>
        Escribe el nombre de cualquier equipo en la barra de búsqueda para ver directamente su próximo partido y su
        analítica, sin necesidad de navegar por menús.
      </p>

      <h3>3. Ligas y Copas</h3>
      <p>
        Filtra por competición para ver sus próximos partidos (ventana de hoy y mañana), su tabla de posiciones (si es una
        liga) o su cuadro de eliminatoria (si es una copa o torneo de fase final).
      </p>

      <h3>4. Perfil de Equipo y Favoritos</h3>
      <p>
        Haz clic en un equipo para ver su historial, métricas de rendimiento y probabilidad de su próximo partido. Marca
        equipos como favoritos con la estrella (★) para encontrarlos más rápido.
      </p>

      <h3>5. Historial Personal</h3>
      <p>
        Cuando selecciones una jugada con el botón "Jugar" o "Seleccionar", se guarda en tu Historial Personal (solo en
        este navegador). Desde ahí puedes marcarla como Ganada, Perdida o Anulada para llevar tu propio seguimiento.
      </p>

      <h3>6. Glosario</h3>
      <p>
        Los términos técnicos subrayados con puntos (como <em>hándicap asiático</em> o <em>doble oportunidad</em>) muestran
        una explicación breve al pasar el cursor por encima.
      </p>

      <h2 id="privacidad">Política de Privacidad</h2>
      <p>
        Esta plataforma no requiere cuentas de usuario ni recolecta datos personales. Tu historial de apuestas y tus
        favoritos se guardan exclusivamente en el almacenamiento local (localStorage) de tu propio navegador y nunca se
        envían a ningún servidor. Los datos de partidos y estadísticas provienen de APIs públicas y gratuitas de terceros.
      </p>

      <p style={{ marginTop: 32, fontWeight: 600 }}>
        Recuerda siempre: las probabilidades mostradas son estimaciones estadísticas generadas por un modelo propio, no
        cuotas reales de casas de apuestas ni garantía de resultado. Apueste responsablemente.
      </p>
    </div>
  );
}
