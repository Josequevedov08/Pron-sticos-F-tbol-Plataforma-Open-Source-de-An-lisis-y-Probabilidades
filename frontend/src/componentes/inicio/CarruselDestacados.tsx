import { useEffect, useRef, useState } from 'react';
import type { PartidoDestacado } from '../../servicios/api';
import { EscudoEquipo } from '../comunes/EscudoEquipo';
import { Tooltip } from '../comunes/Tooltip';

interface Props {
  destacados: PartidoDestacado[];
  onJugar: (destacado: PartidoDestacado) => void;
}

/** Carrusel de 3-5 partidos destacados; se detiene automáticamente al pasar el cursor por encima. */
export function CarruselDestacados({ destacados, onJugar }: Props) {
  const [indice, setIndice] = useState(0);
  const [enPausa, setEnPausa] = useState(false);
  const referenciaCronometro = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (enPausa || destacados.length <= 1) return;
    referenciaCronometro.current = setInterval(() => {
      setIndice((i) => (i + 1) % destacados.length);
    }, 5000);
    return () => {
      if (referenciaCronometro.current) clearInterval(referenciaCronometro.current);
    };
  }, [enPausa, destacados.length]);

  if (destacados.length === 0) {
    return (
      <div className="tarjeta" style={{ padding: 24, textAlign: 'center', color: 'var(--color-texto-secundario)' }}>
        Todavía no hay suficientes datos en caché para calcular destacados. Vuelve en un rato, o revisa que el backend
        tenga configurada al menos una clave de API en su archivo <code>.env</code>.
      </div>
    );
  }

  const actual = destacados[indice];
  const favoritoEsLocal = actual.probabilidad.probabilidadLocal >= actual.probabilidad.probabilidadVisitante;
  const porcentajeFavorito = Math.max(actual.probabilidad.probabilidadLocal, actual.probabilidad.probabilidadVisitante);

  return (
    <div
      className="tarjeta"
      onMouseEnter={() => setEnPausa(true)}
      onMouseLeave={() => setEnPausa(false)}
      style={{ padding: 24, position: 'relative' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <span style={{ fontSize: 13, color: 'var(--color-texto-secundario)' }}>{actual.competicionNombre}</span>
        <span
          style={{
            background: 'var(--color-primario)',
            color: 'var(--color-primario-texto)',
            borderRadius: 999,
            padding: '4px 12px',
            fontWeight: 700,
            fontSize: 13,
          }}
        >
          <Tooltip termino="goles esperados">{porcentajeFavorito}% estimado</Tooltip>
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <EscudoEquipo url={actual.partido.local.escudoUrl} nombre={actual.partido.local.nombre} tamano={48} />
          <p style={{ margin: '6px 0 0', fontWeight: favoritoEsLocal ? 700 : 400 }}>{actual.partido.local.nombre}</p>
        </div>
        <span style={{ color: 'var(--color-texto-secundario)', fontWeight: 700 }}>VS</span>
        <div style={{ textAlign: 'center', flex: 1 }}>
          <EscudoEquipo url={actual.partido.visitante.escudoUrl} nombre={actual.partido.visitante.nombre} tamano={48} />
          <p style={{ margin: '6px 0 0', fontWeight: !favoritoEsLocal ? 700 : 400 }}>{actual.partido.visitante.nombre}</p>
        </div>
      </div>

      <p style={{ textAlign: 'center', color: 'var(--color-texto-secundario)', fontSize: 13.5, marginTop: 16 }}>
        {actual.probabilidad.justificacion}
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 12 }}>
        <button
          onClick={() => onJugar(actual)}
          style={{
            background: 'var(--color-primario)',
            color: 'var(--color-primario-texto)',
            border: 'none',
            borderRadius: 8,
            padding: '10px 22px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Seleccionar jugada
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 16 }}>
        {destacados.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndice(i)}
            aria-label={`Ir al destacado ${i + 1}`}
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              border: 'none',
              background: i === indice ? 'var(--color-primario)' : 'var(--color-borde)',
              cursor: 'pointer',
            }}
          />
        ))}
      </div>
    </div>
  );
}
