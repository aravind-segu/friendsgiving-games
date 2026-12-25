import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import confetti from "canvas-confetti";
import { ReactNode, useEffect, useState } from "react";
import { addScore, go, useStore } from "../store";
import { sfx } from "../sound";

/* ---------- Marquee title with chasing bulbs ---------- */
export function Marquee({ children, size = 5 }: { children: ReactNode; size?: number }) {
  const bulbs: { left: string; top: string; delay: number }[] = [];
  const nx = 22, ny = 5;
  let k = 0;
  for (let i = 0; i <= nx; i++) bulbs.push({ left: `${(i / nx) * 100}%`, top: "0%", delay: k++ % 2 });
  for (let i = 1; i < ny; i++) bulbs.push({ left: "100%", top: `${(i / ny) * 100}%`, delay: k++ % 2 });
  for (let i = nx; i >= 0; i--) bulbs.push({ left: `${(i / nx) * 100}%`, top: "100%", delay: k++ % 2 });
  for (let i = ny - 1; i > 0; i--) bulbs.push({ left: "0%", top: `${(i / ny) * 100}%`, delay: k++ % 2 });
  return (
    <div className="marquee">
      <div className="bulbs">
        {bulbs.map((b, i) => (
          <span key={i} className="bulb" style={{ left: b.left, top: b.top, animationDelay: `${b.delay * 0.6}s` }} />
        ))}
      </div>
      <h1 style={{ fontSize: `${size}rem`, lineHeight: 1.05 }}>{children}</h1>
    </div>
  );
}

/* ---------- Gobbles, the turkey host (original SVG) ---------- */
export function Gobbles({ size = 10, mood = "happy", bob = true }: { size?: number; mood?: "happy" | "shock" | "party"; bob?: boolean }) {
  const feathers = ["#8e1b2e", "#e8772e", "#f2b33d", "#e8772e", "#8e1b2e", "#c4572a", "#f2b33d"];
  return (
    <motion.svg
      viewBox="0 0 200 200"
      style={{ width: `${size}rem`, height: `${size}rem`, overflow: "visible" }}
      animate={bob ? { y: [0, -6, 0], rotate: mood === "party" ? [-4, 4, -4] : 0 } : undefined}
      transition={{ repeat: Infinity, duration: mood === "party" ? 0.6 : 2, ease: "easeInOut" }}
    >
      {/* tail feathers */}
      {feathers.map((c, i) => {
        const angle = -75 + i * 25;
        return (
          <ellipse key={i} cx="100" cy="60" rx="22" ry="62" fill={c} stroke="#4a1c10" strokeWidth="3"
            transform={`rotate(${angle} 100 120)`} />
        );
      })}
      {/* body */}
      <ellipse cx="100" cy="130" rx="58" ry="52" fill="#7a4a2a" stroke="#4a1c10" strokeWidth="4" />
      <ellipse cx="100" cy="142" rx="36" ry="30" fill="#9b6338" />
      {/* feet */}
      <path d="M80 178 l-8 16 M80 178 l0 17 M80 178 l8 16 M120 178 l-8 16 M120 178 l0 17 M120 178 l8 16" stroke="#f2b33d" strokeWidth="5" strokeLinecap="round" />
      {/* head */}
      <circle cx="100" cy="82" r="28" fill="#9b6338" stroke="#4a1c10" strokeWidth="4" />
      {/* eyes */}
      {mood === "shock" ? (
        <>
          <circle cx="89" cy="76" r="8" fill="#fff" stroke="#222" strokeWidth="2" /><circle cx="89" cy="76" r="3" fill="#222" />
          <circle cx="111" cy="76" r="8" fill="#fff" stroke="#222" strokeWidth="2" /><circle cx="111" cy="76" r="3" fill="#222" />
        </>
      ) : (
        <>
          <path d="M82 77 q7 -9 14 0" stroke="#222" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M104 77 q7 -9 14 0" stroke="#222" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      )}
      {/* beak + wattle */}
      <path d="M93 86 L107 86 L100 98 Z" fill="#f2b33d" stroke="#a87516" strokeWidth="2" />
      <path d="M103 94 q8 10 2 22 q-8 -4 -5 -20" fill="#d6283f" />
      {/* bow tie */}
      <path d="M100 116 L80 106 L80 126 Z M100 116 L120 106 L120 126 Z" fill="#f2b33d" stroke="#a87516" strokeWidth="2" />
      <circle cx="100" cy="116" r="5" fill="#8e1b2e" />
      {mood === "party" && <path d="M86 56 L100 20 L114 56 Z" fill="#3fa7a0" stroke="#20635e" strokeWidth="3" />}
    </motion.svg>
  );
}

/* ---------- Animated count-up number ---------- */
export function CountUp({ value, from, duration = 1.2, onDone }: { value: number; from?: number; duration?: number; onDone?: () => void }) {
  const mv = useMotionValue(from ?? value);
  const rounded = useTransform(mv, (v) => Math.round(v));
  const [text, setText] = useState(String(from ?? value));
  useEffect(() => rounded.on("change", (v) => setText(String(v))), [rounded]);
  useEffect(() => {
    const c = animate(mv, value, { duration, ease: "easeOut", onComplete: onDone });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{text}</>;
}

/* ---------- Confetti (autumn leaves + gold) ---------- */
export function leafConfetti(big = false) {
  const colors = ["#8e1b2e", "#e8772e", "#f2b33d", "#c4572a", "#ffd97a"];
  const fire = (x: number) =>
    confetti({ particleCount: big ? 160 : 70, spread: big ? 110 : 70, startVelocity: big ? 55 : 40, origin: { x, y: 0.7 }, colors, scalar: 1.4, shapes: ["square", "circle"] });
  fire(0.2);
  fire(0.8);
  if (big) {
    const end = Date.now() + 2500;
    const tick = () => {
      confetti({ particleCount: 6, angle: 60, spread: 60, origin: { x: 0, y: 0.6 }, colors, scalar: 1.3 });
      confetti({ particleCount: 6, angle: 120, spread: 60, origin: { x: 1, y: 0.6 }, colors, scalar: 1.3 });
      if (Date.now() < end) requestAnimationFrame(tick);
    };
    tick();
  }
}

/* ---------- Game header ---------- */
export function GameHeader({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="game-header">
      <button className="btn ghost small" onClick={() => go("home")}>← Home</button>
      <h2>{title}</h2>
      {sub && <span className="sub">{sub}</span>}
      <div className="grow" />
      {right}
    </div>
  );
}

/* ---------- Award buttons (one per team) ---------- */
export function AwardButtons({ points, onAward, label = "+", disabled, nobody, vertical }: { points: number; onAward?: (team: 0 | 1 | -1) => void; label?: string; disabled?: boolean; nobody?: boolean; vertical?: boolean }) {
  const teams = useStore((s) => s.teams);
  const award = (t: 0 | 1) => {
    addScore(t, points);
    sfx.ding();
    leafConfetti();
    onAward?.(t);
  };
  return (
    <div className="row" style={vertical ? { flexDirection: "column", alignItems: "stretch", width: "100%" } : undefined}>
      <button className="btn t1" disabled={disabled} onClick={() => award(0)}>{label}{points} {teams[0].name}</button>
      <button className="btn t2" disabled={disabled} onClick={() => award(1)}>{label}{points} {teams[1].name}</button>
      {nobody && <button className="btn ghost" disabled={disabled} onClick={() => { sfx.trombone(); onAward?.(-1); }}>Nobody</button>}
    </div>
  );
}

/* ---------- Persistent scoreboard bar ---------- */
export function ScoreBar() {
  const teams = useStore((s) => s.teams);
  return (
    <div className="scorebar">
      {teams.map((t, i) => (
        <div key={i} className={`team t${i + 1}`}>
          <div className="name">{t.name}</div>
          <motion.div key={t.score} className="pts" initial={{ scale: 1.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 12 }}>
            {t.score}
          </motion.div>
          <div className="row" style={{ gap: "0.4rem" }}>
            <button className="btn small ghost" onClick={() => addScore(i as 0 | 1, -1)}>−1</button>
            <button className="btn small" onClick={() => { addScore(i as 0 | 1, 1); sfx.tick(); }}>+1</button>
            <button className="btn small" onClick={() => { addScore(i as 0 | 1, 5); sfx.ding(); }}>+5</button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Keyboard help overlay ---------- */
export function HelpOverlay({ onClose }: { onClose: () => void }) {
  const rows: [string, string][] = [
    ["H", "Home"],
    ["Space", "Pause blur · start/stop Turkey Timer"],
    ["Enter", "Reveal"],
    ["→ / ←", "Next / previous"],
    ["1–6 · X", "Feud: reveal answer · strike"],
    ["Q / W", "Team 1 +1 / −1"],
    ["O / P", "Team 2 +1 / −1"],
    ["M", "Mute"],
    ["F", "Fullscreen"],
    ["?", "This help"],
  ];
  return (
    <div className="overlay" onClick={onClose}>
      <div className="panel wood" style={{ padding: "2rem 3rem", minWidth: "40rem" }}>
        <h2 style={{ fontSize: "2.4rem", color: "var(--gold-light)", marginBottom: "1rem" }}>Host Controls</h2>
        {rows.map(([k, v]) => (
          <div key={k} className="row" style={{ fontSize: "1.5rem", padding: "0.3rem 0" }}>
            <span className="kbd" style={{ minWidth: "8rem", textAlign: "center" }}>{k}</span>
            <span>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Confirm dialog ---------- */
export function Confirm({ text, yes, onYes, onNo }: { text: string; yes: string; onYes: () => void; onNo: () => void }) {
  return (
    <div className="overlay" onClick={onNo}>
      <motion.div className="panel wood" style={{ padding: "2.4rem 3.4rem", textAlign: "center" }} initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} onClick={(e) => e.stopPropagation()}>
        <h2 style={{ fontSize: "3rem", color: "var(--gold-light)", marginBottom: "1.6rem" }}>{text}</h2>
        <div className="row center" style={{ gap: "1.4rem" }}>
          <button className="btn ghost big" onClick={onNo}>Not yet</button>
          <button className="btn cran big" onClick={onYes}>{yes}</button>
        </div>
      </motion.div>
    </div>
  );
}

/* keyboard helper: ignores keys while typing in inputs */
export function useKeys(handler: (e: KeyboardEvent) => void, deps: unknown[]) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      handler(e);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
