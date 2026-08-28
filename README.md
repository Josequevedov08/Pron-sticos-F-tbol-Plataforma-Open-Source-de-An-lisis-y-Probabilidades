# ⚽ Pronósticos Fútbol — Plataforma Open Source de Análisis y Probabilidades

Plataforma web open source, 100% en español, para buscar un equipo de fútbol y analizar su próximo partido con
**probabilidades propias** (no cuotas reales de casas de apuestas), usando exclusivamente una API pública gratuita
de fútbol.

> ⚠️ **Aviso**: las probabilidades mostradas son estimaciones estadísticas generadas por un modelo propio (Poisson +
> forma reciente + historial de enfrentamientos). No son cuotas reales, no son asesoría financiera y no garantizan
> resultados. Apueste responsablemente.

## Arquitectura: Búsqueda y Almacenamiento Acumulativo bajo Demanda

- **Backend**: Node.js + Express + TypeScript. No hay ningún cron ni refresco masivo — cada consulta ocurre solo
  cuando un usuario la pide.
- **Supabase**: caché **permanente y acumulativa**. La primera vez que se busca un equipo o se consulta un cruce,
  cuesta una llamada a la API y el resultado se guarda para siempre. Todas las consultas futuras se resuelven contra
  Supabase primero.
- **Frontend**: React + Vite + TypeScript. Una barra de búsqueda limpia → tarjeta de probabilidades del próximo
  partido. Sin listados masivos de ligas ni carruseles automáticos.
- **Persistencia de Historial/Favoritos del usuario**: 100% en el navegador (`localStorage`), sin backend ni cuentas.

### Por qué football-data.org y no API-Football

Se evaluó API-Football como proveedor, pero **verificado en vivo contra la API real**, su plan gratuito bloquea
justo lo que esta app necesita:

```
GET /fixtures?team=529&next=1        → "Free plans do not have access to the Next parameter."
GET /fixtures?team=529&season=2025   → "Free plans do not have access to this season, try from 2022 to 2024."
GET /teams/statistics?...season=2025 → mismo bloqueo de temporada
GET /fixtures/headtohead?...&last=5  → "Free plans do not have access to the Last parameter."
```

Es decir: con el plan gratuito de API-Football **no se puede obtener el próximo partido, estadísticas ni historial
reciente de la temporada en curso** de ningún equipo — solo datos históricos de 2022-2024. Por eso el único
proveedor de datos en vivo es **football-data.org**, cuyo plan gratuito sí cubre la temporada actual, a cambio de
cubrir menos competiciones (~12, ver abajo). Como tampoco expone un endpoint de "estadísticas de equipo", esta app
calcula las estadísticas ella misma a partir del historial real de partidos finalizados
(`backend/src/analitica/calculoForma.ts`) — más transparente además.

### Cobertura actual

Se pueden buscar equipos de las competiciones del plan gratuito (TIER_ONE) de football-data.org: Premier League,
Championship, LaLiga, Bundesliga, Serie A, Ligue 1, Eredivisie, Primeira Liga, Brasileirão, Champions League,
Eurocopa y Mundial (Barcelona, Real Madrid, Villarreal, Bayern, PSG, Juventus, etc.), **más la Liga FUTVE
(Venezuela)** vía [TheSportsDB](https://www.thesportsdb.com/) (`backend/src/proveedores/theSportsDb.ts`), el único
proveedor gratuito verificado que cubre esa liga. Fuera de estas competiciones no hay datos de temporada actual
disponibles gratis en ningún proveedor conocido.

Ningún proveedor gratuito (football-data.org, TheSportsDB, ni el descartado API-Football) expone remates a puerta,
corners, tarjetas, faltas, fuera de juego, convocatorias o lesiones — la tarjeta de equipo muestra estas secciones
marcadas honestamente como "No disponible" en vez de inventar números. Integrar esto requeriría una fuente de pago
(ej. el plan pago de API-Football) o una fuente abierta que aún no se ha identificado.

### Muestra robusta para las estadísticas (y por qué importa)

Las estadísticas de un equipo se calculan sobre sus últimos ~12 partidos finalizados. A inicio de temporada eso
puede no alcanzar (un equipo con 1-2 partidos jugados); en ese caso football-data.org completa la muestra con la
temporada anterior. Aun así, el motor de probabilidad (`motorProbabilidad.ts`) "suaviza" (shrinkage bayesiano) los
promedios calculados sobre muestras muy chicas hacia un promedio típico de liga, y pondera el historial H2H dando
más peso a los enfrentamientos más recientes — así un solo resultado atípico de inicio de temporada no distorsiona
la probabilidad final.

## Requisitos previos

- Node.js 18 o superior
- Una clave **gratuita** de [football-data.org](https://www.football-data.org/client/register)
- Un proyecto **gratuito** de [Supabase](https://supabase.com)

## Configurar Supabase

1. Crea un proyecto gratuito en <https://supabase.com/dashboard>.
2. Aplica los esquemas ejecutando, en orden, el contenido de `backend/supabase/migrations/*.sql` en el **SQL
   Editor** de tu proyecto.
3. En *Project Settings → API* copia:
   - **Project URL** → va en `SUPABASE_URL`.
   - **service_role** (clave secreta) → va en `SUPABASE_KEY`.

   ⚠️ Usa siempre la clave **service_role**, nunca la `anon`/pública, y nunca la subas a un repositorio público ni
   la pongas en código de frontend: el esquema no tiene políticas de RLS para otros roles, así que solo la service
   role puede leer/escribir.

## Instalación

```bash
npm install
cp backend/.env.example backend/.env
# Edita backend/.env: pega FOOTBALL_DATA_KEY, SUPABASE_URL y SUPABASE_KEY
```

## Ejecutar en desarrollo

En dos terminales separadas:

```bash
npm run dev:backend
```

```bash
npm run dev:frontend
```

Abre `http://localhost:5173`. La primera búsqueda de equipo sincroniza el catálogo (~12 requests a
football-data.org, throttled a 9/minuto por su límite de plan gratuito) y puede tardar cerca de un minuto; todas las
búsquedas siguientes son instantáneas porque se resuelven contra Supabase.

## Cómo funciona el ahorro de cuota

1. **Buscar equipo** (`GET /api/equipos/buscar?q=`): consulta directa a Supabase (`catalogo_equipos`), sin costo de
   API salvo la sincronización única inicial.
2. **Ver equipo** (`GET /api/equipos/:id`): reutiliza el próximo partido, las estadísticas de ambos equipos y el
   historial de enfrentamientos directos ya guardados en Supabase, siempre que no estén vencidos
   (`TTL_PROXIMO_PARTIDO_HORAS`, `TTL_ESTADISTICAS_HORAS` en tu `.env`). El historial de enfrentamientos directos es
   **acumulativo**: una vez se descubre un cruce, se reutiliza para siempre.

## Estructura del proyecto

- `backend/src/proveedores/footballData.ts` — proveedor principal (ligas europeas + Champions/Eurocopa/Mundial).
- `backend/src/proveedores/theSportsDb.ts` — proveedor adicional, solo para la Liga FUTVE.
- `backend/src/analitica/calculoForma.ts` — calcula promedios de goles y forma reciente desde el historial real.
- `backend/src/analitica/motorProbabilidad.ts` — modelo de Poisson + forma + H2H, con suavizado por tamaño de muestra.
- `backend/src/repositorios/equiposRepo.ts` — toda la lectura/escritura de Supabase.
- `backend/src/rutas/equipos.ts` — orquesta: Supabase primero, API si falta o está vencido.
- `frontend/src/paginas/Inicio.tsx` — buscador.
- `frontend/src/componentes/equipo/PerfilEquipo.tsx` — tarjeta de probabilidades individual.

## Contribuir

Este es un proyecto open source (licencia MIT). Ver [CONTRIBUTING.md](CONTRIBUTING.md).
