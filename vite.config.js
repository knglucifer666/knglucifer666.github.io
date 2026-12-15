import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';

const page = (name) => fileURLToPath(new URL(name, import.meta.url));

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: page('index.html'),
        carte: page('carte.html'),
        evenements: page('evenements.html'),
        galerie: page('galerie.html'),
        avis: page('avis.html'),
        contact: page('contact.html'),
      },
    },
  },
});
