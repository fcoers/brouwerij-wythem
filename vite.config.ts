import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { realpathSync } from 'node:fs';

export default defineConfig({
  plugins: [react()],
  // Zelfde browsers als onder Vite 6 (Vite 8 gaat anders uit van Safari 16.4 en Chrome 111).
  build: { target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'], assetsInlineLimit: 0 },
  // node_modules kan een koppeling zijn (wekelijkse library-update, klus 1354); anders weigert dev de fonts.
  server: { fs: { allow: ['.', realpathSync('node_modules')] } },
});
