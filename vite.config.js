import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

function copyAssetsPlugin() {
  return {
    name: 'copy-static-assets',
    closeBundle() {
      const src = path.resolve(process.cwd(), 'assets');
      const dest = path.resolve(process.cwd(), 'dist', 'assets');
      if (fs.existsSync(src)) {
        fs.cpSync(src, dest, {
          recursive: true,
          // the uncompressed library GLBs are Blender exports; the pages load the meshopt copies
          filter: (p) => !/assets[\\/]models[\\/]library[\\/][^\\/]+\.glb$/.test(p)
        });
      }
      // Offline fallback for the home-screen app (see sw.js)
      for (const f of ['sw.js', 'offline.html']) {
        const from = path.resolve(process.cwd(), f);
        if (fs.existsSync(from)) fs.copyFileSync(from, path.resolve(process.cwd(), 'dist', f));
      }
    }
  };
}

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [copyAssetsPlugin()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 560, // three 0.128 alone is ~515 kB and is shared by every page
    rollupOptions: {
      input: { main: 'index.html', play: 'play.html', city3d: 'city3d.html', transit: 'transit.html', city: 'city.html' },
      output: {
        manualChunks: {
          three: ['three'],
          motion: ['gsap', 'lenis']
        }
      }
    }
  }
});
