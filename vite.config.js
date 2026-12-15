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
        introuvable: page('404.html'),
        enIndex: page('en/index.html'),
        enCarte: page('en/carte.html'),
        enEvenements: page('en/evenements.html'),
        enGalerie: page('en/galerie.html'),
        enAvis: page('en/avis.html'),
        enContact: page('en/contact.html'),
        en404: page('en/404.html'),
      },
    },
  },
});
