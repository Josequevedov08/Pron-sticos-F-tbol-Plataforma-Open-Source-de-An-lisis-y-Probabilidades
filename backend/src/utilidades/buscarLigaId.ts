/**
 * Utilidad de línea de comandos para resolver los IDs de API-Football que
 * quedaron en `null` dentro de `config/competiciones.ts`.
 *
 * Uso (desde la carpeta backend/, con tu API_FOOTBALL_KEY ya configurada en .env):
 *   npx tsx src/utilidades/buscarLigaId.ts "nombre de la liga"
 *
 * Ejemplo:
 *   npx tsx src/utilidades/buscarLigaId.ts "Ekstraklasa"
 *
 * Imprime los resultados que devuelve API-Football (id, nombre, país, temporadas)
 * para que puedas confirmar cuál es el correcto y pegarlo en `competiciones.ts`.
 */
import axios from 'axios';
import { entorno } from '../config/env';

async function main() {
  const consulta = process.argv.slice(2).join(' ');
  if (!consulta) {
    console.error('Uso: npx tsx src/utilidades/buscarLigaId.ts "nombre de la liga"');
    process.exit(1);
  }
  if (!entorno.apiFootballKey) {
    console.error('Falta API_FOOTBALL_KEY en tu archivo .env');
    process.exit(1);
  }
  const { data } = await axios.get('https://v3.football.api-sports.io/leagues', {
    headers: { 'x-apisports-key': entorno.apiFootballKey },
    params: { search: consulta },
  });
  for (const item of data.response ?? []) {
    console.log(`ID: ${item.league.id} | ${item.league.name} | País: ${item.country.name} | Tipo: ${item.league.type}`);
  }
  if ((data.response ?? []).length === 0) {
    console.log('Sin resultados. Prueba con otro término de búsqueda.');
  }
}

main().catch((error) => {
  console.error('Error consultando API-Football:', error.message);
  process.exit(1);
});
