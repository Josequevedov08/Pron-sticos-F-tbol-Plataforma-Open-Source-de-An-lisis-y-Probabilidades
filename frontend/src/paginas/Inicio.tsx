import { useEffect, useState } from 'react';
import { api, type PartidoDestacado, type Equipo } from '../servicios/api';
import { CarruselDestacados } from '../componentes/inicio/CarruselDestacados';
import { TarjetaCombinadaAlta } from '../componentes/inicio/TarjetaCombinadaAlta';
import { Buscador } from '../componentes/comunes/Buscador';
import { agregarApuesta } from '../servicios/historialLocal';
import { useNavigate } from 'react-router-dom';

export function Inicio() {
  const [destacados, setDestacados] = useState<PartidoDestacado[] | null>(null);
  const [combinada, setCombinada] = useState<{ selecciones: any[]; cuotaEstimada: number; probabilidadConjunta: number } | null>(null);
  const navegar = useNavigate();

  useEffect(() => {
    api.destacados().then((r) => setDestacados(r.destacados)).catch(() => setDestacados([]));
    api.combinadaAlta().then(setCombinada).catch(() => setCombinada(null));
  }, []);

  const jugarDestacado = (destacado: PartidoDestacado) => {
    agregarApuesta({
      descripcion: `${destacado.partido.local.nombre} vs ${destacado.partido.visitante.nombre}`,
      competicionNombre: destacado.competicionNombre,
      probabilidadEstimada: Math.max(destacado.probabilidad.probabilidadLocal, destacado.probabilidad.probabilidadVisitante),
    });
  };

  const irAEquipo = (equipo: Equipo) => navegar(`/equipo/${equipo.id}`);

  return (
    <div className="contenedor" style={{ display: 'flex', flexDirection: 'column', gap: 28, padding: '28px 20px' }}>
      <section style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center', textAlign: 'center' }}>
        <h1 style={{ margin: 0 }}>Análisis y probabilidades de fútbol, en español</h1>
        <p style={{ margin: 0, color: 'var(--color-texto-secundario)', maxWidth: 560 }}>
          Estimaciones estadísticas propias basadas en forma reciente, historial y rendimiento — nunca cuotas reales de
          casas de apuestas.
        </p>
        <Buscador onSeleccionarEquipo={irAEquipo} />
      </section>

      <section>
        <h2>Partidos destacados de hoy y mañana</h2>
        {destacados === null ? (
          <p>Cargando destacados…</p>
        ) : (
          <CarruselDestacados destacados={destacados} onJugar={jugarDestacado} />
        )}
      </section>

      {combinada && combinada.selecciones.length > 0 && (
        <section>
          <TarjetaCombinadaAlta
            selecciones={combinada.selecciones}
            cuotaEstimada={combinada.cuotaEstimada}
            probabilidadConjunta={combinada.probabilidadConjunta}
          />
        </section>
      )}
    </div>
  );
}
