# ⚽ Pronósticos Fútbol — Plataforma Open Source de Análisis y Probabilidades

Plataforma web open source, 100% en español, para analizar estadísticas de fútbol y generar **probabilidades propias**
(no cuotas reales de casas de apuestas) usando exclusivamente APIs públicas y gratuitas.

> ⚠️ **Aviso**: las probabilidades mostradas son estimaciones estadísticas generadas por un modelo propio (Poisson +
> forma reciente + historial de enfrentamientos). No son cuotas reales, no son asesoría financiera y no garantizan
> resultados. Apueste responsablemente.

## Arquitectura

- **Backend**: Node.js + Express + TypeScript. Se encarga de consultar las APIs externas, cachear los resultados en
  disco (para respetar los límites de los planes gratuitos), calcular las probabilidades y exponer una API REST propia.
- **Frontend**: React + Vite + TypeScript. Dashboard responsivo con modo claro/oscuro, sin llamar nunca directamente a
  las APIs externas (así nunca se exponen las claves).
- **Persistencia de Historial/Favoritos**: 100% en el navegador (`localStorage`), sin backend ni cuentas de usuario.

## Requisitos previos

- Node.js 18 o superior
- Dos claves de API **gratuitas** (ninguna requiere tarjeta de crédito para el plan free):
  1. **API-Football** (fuente principal, vía RapidAPI): <https://rapidapi.com/api-sports/api/api-football>
  2. **football-data.org** (fuente de respaldo para ligas top europeas): <https://www.football-data.org/client/register>

Puedes arrancar el proyecto con una sola de las dos claves; el sistema omite limpiamente lo que no pueda obtener.

## Instalación

```bash
npm install
cp backend/.env.example backend/.env
# Edita backend/.env y pega tus claves API_FOOTBALL_KEY / FOOTBALL_DATA_KEY
```

## Ejecutar en desarrollo

En dos terminales separadas:

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

Abre `http://localhost:5173`. El frontend redirige las llamadas `/api/*` al backend (`http://localhost:4000`).

## Límite de requests y caché

El plan gratuito de API-Football permite ~100 requests/día. El backend nunca llama a las APIs externas por cada visita:
un trabajo programado (`backend/src/trabajos/refrescoProgramado.ts`) refresca la caché en disco por lotes, priorizando
las competiciones con datos más viejos, y se detiene antes de agotar la cuota configurada. Ajusta
`HORAS_ENTRE_REFRESCOS` en tu `.env` según tu plan.

## Completar los IDs de competiciones pendientes

`backend/src/config/competiciones.ts` contiene el listado completo de ligas/copas/selecciones soportadas. Las que
tienen `idApiFootball: null` todavía no tienen su ID numérico confirmado. Para resolverlos:

```bash
cd backend
npx tsx src/utilidades/buscarLigaId.ts "nombre de la liga"
```

Copia el ID que te interese en `competiciones.ts`. Mientras el ID sea `null`, esa competición se omite limpiamente sin
romper el resto del sistema.

## Estructura del proyecto

Ver el árbol de carpetas comentado dentro de cada `src/` — `backend/src` sigue el flujo
proveedor → caché → motor de probabilidad → rutas, y `frontend/src` sigue páginas → componentes → servicios.

## Contribuir

Este es un proyecto open source (licencia MIT). Ver [CONTRIBUTING.md](CONTRIBUTING.md).

## Roadmap / próximos pasos sugeridos

- Completar los IDs de competiciones marcados como `null`.
- Añadir más fuentes gratuitas para mejorar cobertura de ligas menores.
- Tests automatizados del motor de probabilidad (`backend/src/analitica`).
- Soporte multi-idioma (fuera de alcance de la v1, que es 100% español).
