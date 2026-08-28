import type { Partido } from '../../servicios/api';
import { EscudoEquipo } from '../comunes/EscudoEquipo';

interface Props {
  cuadro: { ronda: string; partidos: Partido[] }[];
}

export function CuadroEliminatoria({ cuadro }: Props) {
  if (cuadro.length === 0) {
    return <p style={{ color: 'var(--color-texto-secundario)', fontSize: 13.5 }}>Sin cuadro de eliminatoria en caché todavía.</p>;
  }
  return (
    <div style={{ display: 'flex', gap: 16, overflowX: 'auto', paddingBottom: 8 }}>
      {cuadro.map((llave) => (
        <div key={llave.ronda} className="tarjeta" style={{ padding: 12, minWidth: 220 }}>
          <h5 style={{ marginTop: 0, marginBottom: 10 }}>{llave.ronda}</h5>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {llave.partidos.map((p) => (
              <div key={p.id} style={{ fontSize: 13, borderBottom: '1px solid var(--color-borde)', paddingBottom: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <EscudoEquipo url={p.local.escudoUrl} nombre={p.local.nombre} tamano={18} />
                  <span>{p.local.nombre}</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 700 }}>{p.golesLocal ?? '-'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <EscudoEquipo url={p.visitante.escudoUrl} nombre={p.visitante.nombre} tamano={18} />
                  <span>{p.visitante.nombre}</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 700 }}>{p.golesVisitante ?? '-'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
