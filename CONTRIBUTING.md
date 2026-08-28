# Cómo contribuir

¡Gracias por tu interés en mejorar esta plataforma! Algunas pautas rápidas:

1. **Idioma**: todo el código, comentarios, mensajes de commit y documentación deben estar en español.
2. **Fuentes de datos**: solo APIs públicas y gratuitas. No se aceptan integraciones con APIs de pago o casas de
   apuestas privadas.
3. **Deporte**: exclusivamente fútbol.
4. **Estilo de código**: sigue los nombres en español ya usados en el repo (`Equipo`, `Partido`, etc.) y el patrón
   Supabase-primero-API-después de `backend/src/repositorios/equiposRepo.ts` y `backend/src/rutas/equipos.ts`.
5. **Probabilidades**: cualquier cambio al motor de probabilidad (`backend/src/analitica/motorProbabilidad.ts`) debe
   mantener claro que se trata de estimaciones estadísticas propias, nunca cuotas reales.
6. Antes de un cambio grande de arquitectura, abre un issue para discutirlo.

## Flujo sugerido

```bash
git checkout -b mi-mejora
# ...haz tus cambios...
npm run build:backend
npm run build:frontend
git commit -m "Agrega: descripción breve"
git push origin mi-mejora
```

Luego abre un Pull Request describiendo el cambio.
