// The first version of the site registered a service worker at the root. The 3D pages now register
// their own under /3d/, so this one only removes itself from browsers that still have it.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.registration.unregister()));
