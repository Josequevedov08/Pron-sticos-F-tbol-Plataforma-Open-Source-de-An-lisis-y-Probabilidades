import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { CabeceraApp } from './componentes/layout/CabeceraApp';
import { PieDePagina } from './componentes/layout/PieDePagina';
import { Inicio } from './paginas/Inicio';
import { Ligas } from './paginas/Ligas';
import { DetalleEquipo } from './paginas/DetalleEquipo';
import { Historial } from './paginas/Historial';
import { Manual } from './paginas/Manual';
import { obtenerTemaGuardado, guardarTema, type Tema } from './servicios/temaLocal';

export function App() {
  const [tema, setTema] = useState<Tema>(obtenerTemaGuardado());

  useEffect(() => {
    document.documentElement.setAttribute('data-tema', tema);
    guardarTema(tema);
  }, [tema]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
      <CabeceraApp tema={tema} onCambiarTema={setTema} />
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/ligas" element={<Ligas />} />
          <Route path="/equipo/:id" element={<DetalleEquipo />} />
          <Route path="/historial" element={<Historial />} />
          <Route path="/manual" element={<Manual />} />
        </Routes>
      </main>
      <PieDePagina />
    </div>
  );
}
