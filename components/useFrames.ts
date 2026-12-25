import { useEffect, useState, type RefObject } from "react";

type Set = "wide" | "tall";
export type FilmOptions = {
  /** Folder under /img holding wide-000.webp and tall-000.webp */
  dir: string;
  counts: Record<Set, number>;
  /** Where a frame sits on the canvas. */
  place: (im: { width: number; height: number }, cv: HTMLCanvasElement, set: Set) => { k: number; x: number; y: number };
  /** Progress values where the words change. React only renders when one is passed. */
  marks: number[];
  /** Wait until the section is close before downloading. */
  lazy?: boolean;
  /** Called as the picture moves, with progress from 0 to 1. */
  onMove?: (p: number, canvas: HTMLCanvasElement) => void;
};

export const frameSrc = (dir: string, set: Set, i: number) => `/img/${dir}/${set}-${String(i).padStart(3, "0")}.webp`;

const AHEAD = 7; // frames kept ready on each side of the one on screen

/**
 * Plays a folder of frames on a sticky canvas as `root` scrolls past. Returns progress at the last mark. Pass a module-level `options`.
 * Files are kept compressed. Only the frames around the current one are unpacked, off the main thread, so scrolling never waits for them.
 */
export function useFrames(root: RefObject<HTMLElement | null>, canvas: RefObject<HTMLCanvasElement | null>, options: FilmOptions) {
  const [at, setAt] = useState(0);

  useEffect(() => {
    const { dir, counts, place, marks, lazy, onMove } = options;
    const el = root.current!;
    const cv = canvas.current!;
    const cx = cv.getContext("2d")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const phone = matchMedia("(pointer: coarse)").matches;
    let set: Set = "wide";
    let files: (Blob | undefined)[] = [];
    let ready = new Map<number, ImageBitmap | null>(); // null while it unpacks
    let run = 0;
    let drawn = -1;
    let raf = 0;
    let near = !lazy;
    let seen = -1;
    let p = 0;
    let last = 0;

    const progress = () => {
      const r = el.getBoundingClientRect();
      return Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    };
    const empty = () => {
      ready.forEach((b) => b?.close());
      ready = new Map();
    };
    // Unpack what's around frame i, and let go of the rest. Every twelfth frame stays, so a fast fling always has something to show.
    const prepare = (i: number) => {
      ready.forEach((b, k) => {
        if (b && k !== drawn && k % 12 && Math.abs(k - i) > AHEAD + 3) {
          b.close();
          ready.delete(k);
        }
      });
      const mine = run;
      const unpack = (k: number) => {
        const f = files[k];
        if (!f || ready.has(k)) return;
        const into = ready;
        into.set(k, null);
        createImageBitmap(f).then(
          (b) => {
            if (mine !== run) return b.close();
            into.set(k, b);
            ask();
          },
          () => into.delete(k),
        );
      };
      for (let d = 0; d <= AHEAD; d++) {
        unpack(i + d);
        unpack(i - d);
      }
    };
    const draw = (force = false) => {
      const n = counts[set];
      const want = Math.round(p * (n - 1));
      prepare(want);
      let best = -1;
      for (let d = 0; d < n && best < 0; d++) best = ready.get(want - d) ? want - d : ready.get(want + d) ? want + d : -1;
      if (best < 0 || (best === drawn && !force)) return;
      const im = ready.get(best)!;
      const { k, x, y } = place(im, cv, set);
      cx.clearRect(0, 0, cv.width, cv.height);
      cx.drawImage(im, x, y, im.width * k, im.height * k);
      cv.dataset.ready = "";
      drawn = best;
    };
    // The picture glides to where the page is, instead of jumping with every flick of a finger.
    const step = (now: number) => {
      raf = 0;
      const to = progress();
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      p = Math.abs(to - p) > 0.4 ? to : p + (to - p) * (1 - Math.exp(-dt * 11));
      if (Math.abs(to - p) < 0.0004) p = to;
      const mark = marks.filter((m) => m <= p).length;
      if (mark !== seen) {
        seen = mark;
        setAt(p);
      }
      draw();
      onMove?.(p, cv);
      if (p !== to) ask();
      else last = 0;
    };
    const ask = () => {
      raf ||= requestAnimationFrame(step);
    };

    // Coarse frames first, then the ones between.
    const load = async () => {
      const mine = ++run;
      const n = counts[set];
      const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
      const order = [...new Set([12, 4, 2, ...(saver ? [] : [1])].flatMap((s) => Array.from({ length: n }, (_, i) => i).filter((i) => i % s === 0 || i === n - 1)))];
      const worker = async () => {
        for (let i = order.shift(); i !== undefined && mine === run; i = order.shift()) {
          try {
            const r = await fetch(frameSrc(dir, set, i));
            if (!r.ok) continue;
            const b = await r.blob();
            if (mine !== run) return;
            files[i] = b;
            if (Math.abs(i - p * (n - 1)) < 13) ask();
          } catch {
            // Offline or cancelled: the frames either side fill in.
          }
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
    };
    const size = () => {
      const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio, phone ? 1.5 : 2);
      const cw = Math.round(w * dpr), ch = Math.round(h * dpr);
      if (cv.width !== cw || cv.height !== ch) {
        cv.width = cw;
        cv.height = ch;
      }
      const next = w > h ? "wide" : "tall";
      if (near && (next !== set || !run)) {
        set = next;
        files = [];
        empty();
        drawn = -1;
        load();
      }
      draw(true);
    };
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        near = true;
        p = progress();
        size();
      },
      { rootMargin: "150% 0px" },
    );
    if (lazy) io.observe(el);
    const scrolled = () => near && ask();
    addEventListener("scroll", scrolled, { passive: true });
    return () => {
      run = -1;
      ro.disconnect();
      io.disconnect();
      removeEventListener("scroll", scrolled);
      cancelAnimationFrame(raf);
      empty();
    };
  }, [root, canvas, options]);

  return at;
}
