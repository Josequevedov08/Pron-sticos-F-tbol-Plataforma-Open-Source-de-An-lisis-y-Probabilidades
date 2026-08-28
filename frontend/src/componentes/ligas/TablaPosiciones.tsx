import { EscudoEquipo } from '../comunes/EscudoEquipo';

interface FilaTabla {
  posicion: number;
  equipo: { id: number; nombre: string; escudoUrl: string };
  jugados: number;
  ganados: number;
  empatados: number;
  perdidos: number;
  diferenciaGoles: number;
  puntos: number;
}

interface Props {
  filas: FilaTabla[];
}

export function TablaPosiciones({ filas }: Props) {
  if (filas.length === 0) {
    return <p style={{ color: 'var(--color-texto-secundario)', fontSize: 13.5 }}>Sin tabla de posiciones en caché todavía.</p>;
  }
  return (
    <div className="tarjeta" style={{ padding: 12, overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ textAlign: 'left', color: 'var(--color-texto-secundario)' }}>
            <th style={{ padding: 6 }}>#</th>
            <th style={{ padding: 6 }}>Equipo</th>
            <th style={{ padding: 6 }}>PJ</th>
            <th style={{ padding: 6 }}>G</th>
            <th style={{ padding: 6 }}>E</th>
            <th style={{ padding: 6 }}>P</th>
            <th style={{ padding: 6 }}>DG</th>
            <th style={{ padding: 6 }}>Pts</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => (
            <tr key={fila.equipo.id} style={{ borderTop: '1px solid var(--color-borde)' }}>
              <td style={{ padding: 6 }}>{fila.posicion}</td>
              <td style={{ padding: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
                <EscudoEquipo url={fila.equipo.escudoUrl} nombre={fila.equipo.nombre} tamano={20} />
                {fila.equipo.nombre}
              </td>
              <td style={{ padding: 6 }}>{fila.jugados}</td>
              <td style={{ padding: 6 }}>{fila.ganados}</td>
              <td style={{ padding: 6 }}>{fila.empatados}</td>
              <td style={{ padding: 6 }}>{fila.perdidos}</td>
              <td style={{ padding: 6 }}>{fila.diferenciaGoles}</td>
              <td style={{ padding: 6, fontWeight: 700 }}>{fila.puntos}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
