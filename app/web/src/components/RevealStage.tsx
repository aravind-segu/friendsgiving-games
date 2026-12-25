import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { REVEAL, RevealMode, TILE_COLS, TILE_ROWS } from "../content";

// Deterministic shuffle so each image always opens its tiles in the same "random" order.
function shuffled(n: number, seed: number) {
  let s = seed * 9301 + 49297;
  const rand = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Shows an image hidden one of three ways; t goes 0 (hidden) -> 1 (clear). */
export default function RevealStage({ src, t, seed, mode }: { src: string; t: number; seed: number; mode: RevealMode }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const small = useRef(document.createElement("canvas"));
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const im = new Image();
    im.onload = () => setImg(im);
    im.src = src;
  }, [src]);

  useEffect(() => {
    const el = boxRef.current!;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Fit the image inside the stage (like object-fit: contain)
  const fit = useMemo(() => {
    if (!img || !box.w) return null;
    const k = Math.min(box.w / img.naturalWidth, box.h / img.naturalHeight);
    return { w: Math.round(img.naturalWidth * k), h: Math.round(img.naturalHeight * k) };
  }, [img, box]);

  const left = 1 - t; // how much is still hidden
  const block = mode === "pixel" ? Math.max(1, Math.round(REVEAL.pixel.startBlock * Math.pow(left, REVEAL.pixel.curve))) : 1;
  const blurPx = mode === "blur" ? REVEAL.blur.startPx * Math.pow(left, REVEAL.blur.curve) : 0;
  const zoom = mode === "blur" ? 1 + (REVEAL.blur.startZoom - 1) * left : 1;

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !img || !fit) return;
    c.width = fit.w;
    c.height = fit.h;
    const ctx = c.getContext("2d")!;
    if (block <= 1) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(img, 0, 0, fit.w, fit.h);
      return;
    }
    const sw = Math.max(1, Math.ceil(fit.w / block));
    const sh = Math.max(1, Math.ceil(fit.h / block));
    const s = small.current;
    s.width = sw;
    s.height = sh;
    const sctx = s.getContext("2d")!;
    sctx.imageSmoothingEnabled = true;
    sctx.drawImage(img, 0, 0, sw, sh);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(s, 0, 0, sw, sh, 0, 0, fit.w, fit.h);
  }, [img, fit, block]);

  const total = TILE_COLS * TILE_ROWS;
  const order = useMemo(() => shuffled(total, seed + 1), [total, seed]);
  const { openAtStart, goneAt } = REVEAL.tiles;
  const open = mode !== "tiles" || t >= goneAt ? total : openAtStart + Math.floor((total - openAtStart) * (t / goneAt));
  const rank = useMemo(() => {
    const r = Array(total).fill(0);
    order.forEach((tile, i) => (r[tile] = i));
    return r;
  }, [order, total]);

  return (
    <div ref={boxRef} className="center" style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {fit && (
        <div style={{ position: "relative", width: fit.w, height: fit.h }}>
          <canvas ref={canvasRef}
            style={{ display: "block", width: fit.w, height: fit.h, filter: blurPx > 0.1 ? `blur(${blurPx}px)` : undefined, transform: zoom > 1 ? `scale(${zoom})` : undefined }} />
          {mode === "tiles" && (
            <div style={{ position: "absolute", inset: 0, display: "grid", gridTemplateColumns: `repeat(${TILE_COLS}, 1fr)`, gridTemplateRows: `repeat(${TILE_ROWS}, 1fr)` }}>
              {Array.from({ length: total }).map((_, i) => (
                <div key={i} style={{ perspective: "40rem" }}>
                  <AnimatePresence>
                    {rank[i] >= open && (
                      <motion.div exit={{ rotateY: 90, scale: 0.7, opacity: 0 }} transition={{ duration: 0.4, ease: "easeIn" }} className="center display"
                        style={{ width: "100%", height: "100%",
                          background: (i + Math.floor(i / TILE_COLS)) % 2 ? "linear-gradient(160deg, #a3223a, var(--cran-dark))" : "linear-gradient(160deg, #c4572a, #8e3a1a)",
                          border: "0.12rem solid rgba(242,179,61,.75)", color: "rgba(255,217,122,.55)", fontSize: "2.4rem" }}>
                        ?
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
