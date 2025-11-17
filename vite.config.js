import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        inlineDynamicImports: true, // Esta opción hace que todos los imports de JS se incluyan como scripts inline en el HTML
      },
    },
  },
});