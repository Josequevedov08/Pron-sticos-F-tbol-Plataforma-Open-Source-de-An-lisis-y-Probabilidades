export function Manual() {
  return (
    <div className="contenedor" style={{ padding: '28px 20px', maxWidth: 760, lineHeight: 1.6 }}>
      <h1>Manual de Uso</h1>

      <h3>1. Buscar un equipo</h3>
      <p>
        En la pantalla de Inicio, escribe el nombre de cualquier club (ej. "Barcelona" o "Villarreal") en la barra de
        búsqueda. Selecciónalo de la lista para ir directo a su análisis, sin menús ni listados intermedios.
      </p>

      <h3>2. Tarjeta de Probabilidades</h3>
      <p>
        Al abrir un equipo verás su próximo partido con: probabilidades de 1X2 (local/empate/visitante), ambos
        anotan, más/menos de 2.5 goles, los goles esperados según el modelo de Poisson, el rendimiento reciente de
        ambos equipos (goles a favor/en contra, forma) y sus últimos enfrentamientos directos.
      </p>

      <h3>3. Favoritos e Historial Personal</h3>
      <p>
        Marca un equipo como favorito con la estrella (★). Cuando selecciones una jugada con el botón "Jugar esta
        selección", se guarda en tu Historial Personal (solo en este navegador), donde puedes marcarla como Ganada,
        Perdida o Anulada.
      </p>

      <h3>4. Glosario</h3>
      <p>
        Los términos técnicos subrayados con puntos (como <em>ambos anotan</em> o <em>forma reciente</em>) muestran
        una explicación breve al pasar el cursor por encima.
      </p>

      <h2 id="privacidad">Política de Privacidad</h2>
      <p>
        Esta plataforma no requiere cuentas de usuario ni recolecta datos personales tuyos. Tu historial de apuestas
        y tus favoritos se guardan exclusivamente en el almacenamiento local (localStorage) de tu propio navegador y
        nunca se envían a ningún servidor. Los datos de partidos y estadísticas provienen de una API pública de
        fútbol y se almacenan de forma acumulativa en una base de datos propia para evitar consultas repetidas.
      </p>

      <p style={{ marginTop: 32, fontWeight: 600 }}>
        Recuerda siempre: las probabilidades mostradas son estimaciones estadísticas generadas por un modelo propio,
        no cuotas reales de casas de apuestas ni garantía de resultado. Apueste responsablemente.
      </p>
    </div>
  );
}
