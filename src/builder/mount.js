import { BUILDER_HTML } from './markup.js';
import { startBuilder } from '../play.js';

/**
 * Mount the Street Builder into any container.
 *   const b = mountBuilder(el, { preset: 'federal'|'widen'|'charter', onScore(score, ev), syncUrl: false });
 * It injects its own markup, sizes to the container, pauses when offscreen, leaves the page's
 * scroll, header and URL alone (zoom needs a click on the canvas first), and cleans up on destroy().
 */
export function mountBuilder(container, opts = {}) {
  if (!container) return null;
  container.classList.add('builder-root');
  container.dataset.mobileTab = 'build';
  container.innerHTML = BUILDER_HTML;
  const inst = startBuilder(container, {
    syncUrl: false,
    captureWheel: false,
    hash: 'build-your-own',
    ...opts
  });
  let io = null;
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver((ents) => inst.setActive(ents[ents.length - 1].isIntersecting), { threshold: 0.05 });
    io.observe(container);
  }
  return {
    el: container,
    setActive: (on) => inst.setActive(on),
    destroy() {
      if (io) io.disconnect();
      inst.destroy();
      container.innerHTML = '';
      container.classList.remove('builder-root');
      delete container.dataset.mobileTab;
    }
  };
}
