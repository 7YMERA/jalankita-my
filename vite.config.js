import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

// The 3D pages are built into public/3d, and Next.js serves them from there under /3d/.
const OUT = path.resolve(process.cwd(), 'public', '3d');

function copyAssetsPlugin() {
  return {
    name: 'copy-static-assets',
    closeBundle() {
      const src = path.resolve(process.cwd(), 'assets');
      const dest = path.resolve(OUT, 'assets');
      if (fs.existsSync(src)) {
        fs.cpSync(src, dest, {
          recursive: true,
          // the uncompressed library GLBs are Blender exports; the pages load the meshopt copies.
          // Anything a page never requests is left out of dist (source files stay in the repo).
          filter: (p) => !/assets[\\/]models[\\/]library[\\/][^\\/]+\.glb$/.test(p)
            // decimated drop-in copies kept in the repo for reference; no page loads them
            && !/assets[\\/]models[\\/]lite([\\/]|$)/.test(p)
            // city-only packs are read through loadCute (the meshopt/ copy), so the plain twins stay in the repo only
            && !/assets[\\/]models[\\/]cute[\\/](festive|weekend|transit|station|school)[\\/][^\\/]+\.glb$/.test(p)
            // unused half-resolution copies
            && !/[\\/]meshopt_half([\\/]|$)/.test(p)
        });
      }
      // Offline fallback for the home-screen app (see sw.js)
      for (const f of ['sw.js', 'offline.html']) {
        const from = path.resolve(process.cwd(), f);
        if (fs.existsSync(from)) fs.copyFileSync(from, path.resolve(OUT, f));
      }
    }
  };
}

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [copyAssetsPlugin()],
  build: {
    outDir: OUT,
    emptyOutDir: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 560, // three 0.128 alone is ~515 kB and is shared by every page
    rollupOptions: {
      input: { map: 'map.html', drive: 'drive.html', klang: 'klang-valley.html', play: 'play.html', city3d: 'city3d.html', city: 'city.html', buses: 'buses.html' },
      output: {
        manualChunks: {
          three: ['three'],
          motion: ['gsap', 'lenis']
        }
      }
    }
  }
});
