import { useEffect, useState, type RefObject } from "react";

type Set = "wide" | "tall";
type Options = {
  /** Folder under /img holding wide-000.webp and tall-000.webp */
  dir: string;
  counts: Record<Set, number>;
  /** Where a frame sits on the canvas. */
  place: (im: HTMLImageElement, cv: HTMLCanvasElement, set: Set) => { k: number; x: number; y: number };
  /** Wait until the section is close before downloading. */
  lazy?: boolean;
};

export const frameSrc = (dir: string, set: Set, i: number) => `/img/${dir}/${set}-${String(i).padStart(3, "0")}.webp`;

/** Plays a folder of frames on a sticky canvas as `root` scrolls past. Returns progress, 0 to 1. Pass a module-level `options`. */
export function useFrames(root: RefObject<HTMLElement | null>, canvas: RefObject<HTMLCanvasElement | null>, options: Options) {
  const [at, setAt] = useState(0);

  useEffect(() => {
    const { dir, counts, place, lazy } = options;
    const el = root.current!;
    const cv = canvas.current!;
    const cx = cv.getContext("2d")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let set: Set = "wide";
    let frames: (HTMLImageElement | undefined)[] = [];
    let run = 0;
    let drawn = -1;
    let raf = 0;
    let near = !lazy;

    const progress = () => {
      const r = el.getBoundingClientRect();
      return Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
    };
    const draw = (force = false) => {
      raf = 0;
      const p = progress();
      setAt(Math.round(p * 200) / 200);
      const want = Math.round(p * (counts[set] - 1));
      let best = -1;
      for (let d = 0; d < counts[set] && best < 0; d++) best = frames[want - d] ? want - d : frames[want + d] ? want + d : -1;
      if (best < 0 || (best === drawn && !force)) return;
      const im = frames[best]!;
      const { k, x, y } = place(im, cv, set);
      cx.clearRect(0, 0, cv.width, cv.height);
      cx.drawImage(im, x, y, im.width * k, im.height * k);
      cv.dataset.ready = "";
      drawn = best;
    };
    const ask = () => (raf ||= requestAnimationFrame(() => draw()));

    // Coarse frames first, so a fast scroll always has something close to show.
    const load = async () => {
      const mine = ++run;
      const n = counts[set];
      const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
      const order = [...new Set([12, 6, 3, ...(saver ? [] : [1])].flatMap((s) => Array.from({ length: n }, (_, i) => i).filter((i) => i % s === 0 || i === n - 1)))];
      const worker = async () => {
        for (let i = order.shift(); i !== undefined && mine === run; i = order.shift()) {
          const im = new Image();
          im.src = frameSrc(dir, set, i);
          try {
            await im.decode();
          } catch {
            continue;
          }
          if (mine !== run) return;
          frames[i] = im;
          if (Math.abs(i - progress() * (n - 1)) < 13) ask();
        }
      };
      await Promise.all(Array.from({ length: 5 }, worker));
    };
    const size = () => {
      const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(devicePixelRatio, 2);
      cv.width = w * dpr;
      cv.height = h * dpr;
      const next = w > h ? "wide" : "tall";
      if (near && (next !== set || !run)) {
        set = next;
        frames = [];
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
        size();
      },
      { rootMargin: "150% 0px" },
    );
    if (lazy) io.observe(el);
    addEventListener("scroll", ask, { passive: true });
    return () => {
      run = -1;
      ro.disconnect();
      io.disconnect();
      removeEventListener("scroll", ask);
      cancelAnimationFrame(raf);
    };
  }, [root, canvas, options]);

  return at;
}
