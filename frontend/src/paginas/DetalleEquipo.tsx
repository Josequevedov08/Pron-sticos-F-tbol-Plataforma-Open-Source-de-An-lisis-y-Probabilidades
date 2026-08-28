import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../servicios/api';
import { PerfilEquipo } from '../componentes/equipo/PerfilEquipo';

export function DetalleEquipo() {
  const { id } = useParams();
  const [datos, setDatos] = useState<any>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!id) return;
    setCargando(true);
    api
      .perfilEquipo(Number(id))
      .then(setDatos)
      .catch(() => setDatos(null))
      .finally(() => setCargando(false));
  }, [id]);

  return (
    <div className="contenedor" style={{ padding: '28px 20px', maxWidth: 720 }}>
      {cargando ? <p>Cargando perfil del equipo…</p> : <PerfilEquipo datos={datos} />}
    </div>
  );
}
