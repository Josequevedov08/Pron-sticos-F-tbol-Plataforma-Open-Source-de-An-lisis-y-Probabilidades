import dotenv from 'dotenv';

dotenv.config();

/**
 * Configuración centralizada leída de variables de entorno.
 * Todas las claves son opcionales: si faltan, los proveedores correspondientes
 * se desactivan solos y el sistema sigue funcionando con las fuentes disponibles.
 */
export const entorno = {
  puerto: Number(process.env.PUERTO ?? 4000),
  origenFrontend: process.env.ORIGEN_FRONTEND ?? 'http://localhost:5173',
  apiFootballKey: process.env.API_FOOTBALL_KEY ?? '',
  footballDataKey: process.env.FOOTBALL_DATA_KEY ?? '',
  horasEntreRefrescos: Number(process.env.HORAS_ENTRE_REFRESCOS ?? 6),
};

export const tieneApiFootball = () => entorno.apiFootballKey.trim().length > 0;
export const tieneFootballData = () => entorno.footballDataKey.trim().length > 0;
