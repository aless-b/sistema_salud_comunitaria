import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 3000,
    proxy: {
      '/auth': 'http://localhost:5000',
      '/api': 'http://localhost:5000',
      '/submit-form': 'http://localhost:5000',
      '/guardar_hogar': 'http://localhost:5000',
      '/guardar_servicios': 'http://localhost:5000',
      '/guardar_animales': 'http://localhost:5000',
      '/guardar_mortalidad': 'http://localhost:5000',
      '/guardar_morbilidad': 'http://localhost:5000',
      '/guardar_habitos': 'http://localhost:5000',
      '/guardarFamiliares': 'http://localhost:5000',
      '/guardarVacunas': 'http://localhost:5000',
      '/obtener_id': 'http://localhost:5000',
      '/obtener_id_pf': 'http://localhost:5000',
      '/obtener-mortalidad': 'http://localhost:5000',
      '/datos-mortalidad': 'http://localhost:5000',
      '/edad-promedio-por-estado': 'http://localhost:5000',
      '/promedio-comidas': 'http://localhost:5000',
      '/imc_promedio': 'http://localhost:5000',
      '/porcentaje-vacunados': 'http://localhost:5000',
      '/animales-vacunados': 'http://localhost:5000',
      '/porcentaje_adultos_vacunados': 'http://localhost:5000',
      '/enfermedades': 'http://localhost:5000',
      '/necesidades': 'http://localhost:5000',
      '/pobreza_servicios': 'http://localhost:5000',
      '/pobreza_enfermedad': 'http://localhost:5000',
    }
  }
});
