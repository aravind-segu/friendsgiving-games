import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { BLUR_IMAGES, BLUR_MAX_POINTS, BLUR_SECONDS } from "../content";
import RevealStage from "../components/RevealStage";
import { AwardButtons, GameHeader, useKeys } from "../components/ui";
import GameIntro from "../components/GameIntro";
import { setState, useStore } from "../store";
import { sfx } from "../sound";

const MODE_LABEL = { pixel: "👾 Pixelated", tiles: "🧩 Tile reveal", blur: "🌫️ Blurred" } as const;

const BLUR_RULES: [string, string][] = [
  ["🕵️", "A mystery picture is hidden: pixelated 👾 or blurred 🌫️"],
  ["⏱️", `It slowly gets clearer over ${BLUR_SECONDS} seconds`],
  ["📣", "Shout your guess! The host freezes the clock"],
  ["🏆", "Guess early for more points: 3 → 2 → 1"],
  ["🖼️", `${BLUR_IMAGES.length} pictures: memes, celebs and current events`],
];

export default function Blur() {
  const index = useStore((s) => s.blurIndex);
  const [intro, setIntro] = useState(true);
  const [autoStart, setAutoStart] = useState(false);
  if (intro)
    return <GameIntro title="Blurry Reveal" noun="picture" index={index} rules={BLUR_RULES}
      onStart={(fromTop) => { if (fromTop) setState({ blurIndex: 0 }); setIntro(false); setAutoStart(true); }} />;
  // Fresh component per image so the next one never renders (even for a frame) with the last one's revealed state.
  return <BlurRound key={index} index={index} autoStart={autoStart} onAutoStarted={() => setAutoStart(false)} />;
}

function BlurRound({ index, autoStart, onAutoStarted }: { index: number; autoStart: boolean; onAutoStarted: () => void }) {
  const img = BLUR_IMAGES[index];
  const [progress, setProgress] = useState(0); // 0 = fully blurred, 1 = clear
  const [paused, setPaused] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const [awarded, setAwarded] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const last = useRef<number | null>(null);
  const notStarted = paused && progress === 0 && !revealed;

  // 3-2-1 before each picture starts, with the picture covered so nobody gets a head start
  const begin = () => { if (countdown == null) { setCountdown(3); sfx.tick(); } };
  useEffect(() => {
    if (autoStart) { begin(); onAutoStarted(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (countdown == null) return;
    if (countdown === 0) { setCountdown(null); setPaused(false); sfx.pop(); return; }
    const id = setTimeout(() => { setCountdown((c) => (c == null ? null : c - 1)); if (countdown > 1) sfx.tick(); }, 850);
    return () => clearTimeout(id);
  }, [countdown]);
  const toggle = () => {
    if (revealed || countdown != null) return;
    if (notStarted) begin();
    else setPaused((p) => !p);
  };

  useEffect(() => {
    if (paused || revealed) {
      last.current = null;
      return;
    }
    let raf = 0;
    const step = (t: number) => {
      if (last.current != null) {
        const dt = (t - last.current) / 1000;
        setProgress((p) => Math.min(1, p + dt / BLUR_SECONDS));
      }
      last.current = t;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [paused, revealed]);

  // On reveal, sweep quickly from the current state to fully clear.
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!revealed) {
      setShown(progress);
      return;
    }
    let raf = 0;
    const from = progress, start = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 900);
      setShown(from + (1 - from) * k);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealed, progress]);
  const pointsAvailable = Math.max(1, Math.ceil(BLUR_MAX_POINTS * (1 - progress)));

  const reveal = () => {
    if (revealed) return;
    setRevealed(true);
    sfx.drumroll(0.8);
  };
  const go = (d: number) => {
    const n = index + d;
    if (n >= 0 && n < BLUR_IMAGES.length) {
      setState({ blurIndex: n });
      sfx.flip();
    }
  };

  useKeys((e) => {
    if (e.code === "Space") {
      e.preventDefault();
      toggle();
    } else if (e.key === "Enter") reveal();
    else if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
  }, [index, revealed, countdown, notStarted]);

  return (
    <div className="screen">
      <GameHeader title="Blurry Reveal" sub={`Image ${index + 1} of ${BLUR_IMAGES.length} · ${MODE_LABEL[img.mode]}`}
        right={<span className="hint"><span className="kbd">Space</span> pause · <span className="kbd">Enter</span> reveal · <span className="kbd">→</span> next</span>} />

      <div className="row" style={{ flex: 1, minHeight: 0, gap: "1.6rem", alignItems: "stretch" }}>
        {/* Image stage */}
        <div className="wood" style={{ flex: 1, position: "relative", overflow: "hidden", padding: 0 }}>
          <div style={{ position: "absolute", inset: "0.6rem", overflow: "hidden", borderRadius: "1rem", background: "#000" }}>
            <RevealStage src={`images/blur/${img.file}`} t={shown} seed={index} mode={img.mode} />
          </div>
          <AnimatePresence>
            {(notStarted || countdown != null) && (
              <motion.div key="cover" initial={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                className="center" style={{ position: "absolute", inset: "0.6rem", borderRadius: "1rem", flexDirection: "column", gap: "1rem",
                  background: "radial-gradient(circle at 50% 40%, #a3223a, var(--cran-dark))" }}>
                {countdown != null ? (
                  <motion.div key={countdown} initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="display"
                    style={{ fontSize: "16rem", color: "var(--gold-light)", textShadow: "0 0.6rem 0 rgba(0,0,0,.4)", lineHeight: 1 }}>
                    {countdown === 0 ? "GO!" : countdown}
                  </motion.div>
                ) : (
                  <>
                    <div className="display" style={{ fontSize: "5rem", color: "var(--gold-light)" }}>Picture {index + 1}</div>
                    <div style={{ fontSize: "2rem" }}>{MODE_LABEL[img.mode]} · get ready…</div>
                    <button className="btn big" style={{ marginTop: "1rem" }} onClick={begin}>▶ Start</button>
                  </>
                )}
              </motion.div>
            )}
            {paused && !revealed && progress > 0 && (
              <motion.div initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }}
                className="display center" style={{ position: "absolute", inset: 0, fontSize: "7rem", color: "var(--gold-light)", textShadow: "0 0.4rem 1rem #000" }}>
                ✋ FREEZE!
              </motion.div>
            )}
            {revealed && (
              <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6, type: "spring" }}
                className="center" style={{ position: "absolute", left: 0, right: 0, bottom: "1.6rem" }}>
              <div className="display" style={{ fontSize: "3rem",
                  background: "var(--cran)", border: "0.3rem solid var(--gold)", borderRadius: "1.2rem", padding: "0.6rem 2rem", whiteSpace: "nowrap",
                  boxShadow: "0 1rem 2rem rgba(0,0,0,.5)" }}>
                {img.answer}
              </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Side panel */}
        <div className="panel" style={{ width: "24rem", display: "flex", flexDirection: "column", gap: "1.2rem", alignItems: "center" }}>
          <div className="display" style={{ fontSize: "1.4rem", opacity: 0.8 }}>POINTS ON THE TABLE</div>
          <motion.div key={pointsAvailable} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="display" style={{ fontSize: "8rem", color: "var(--gold-light)", lineHeight: 1 }}>
            {revealed && !awarded ? pointsAvailable : awarded ? "✔" : pointsAvailable}
          </motion.div>
          <div style={{ width: "100%", height: "1.2rem", borderRadius: "999px", background: "rgba(0,0,0,.4)", overflow: "hidden" }}>
            <div style={{ width: `${progress * 100}%`, height: "100%", background: "linear-gradient(90deg, var(--gold), var(--pumpkin))" }} />
          </div>
          <button className="btn big" style={{ width: "100%" }} disabled={revealed || countdown != null} onClick={toggle}>
            {paused ? (progress === 0 ? "▶ Start" : "▶ Resume") : "⏸ Freeze"}
          </button>
          <button className="btn cran" style={{ width: "100%" }} disabled={revealed} onClick={reveal}>Reveal answer</button>
          <div className="grow" />
          <div style={{ textAlign: "center", fontWeight: 700, fontSize: "1.2rem" }}>Who got it?</div>
          <AwardButtons vertical points={pointsAvailable} disabled={awarded} onAward={() => { setAwarded(true); reveal(); }} />
          <div className="row" style={{ width: "100%" }}>
            <button className="btn ghost grow" disabled={index === 0} onClick={() => go(-1)}>← Prev</button>
            <button className="btn grow" disabled={index === BLUR_IMAGES.length - 1} onClick={() => go(1)}>Next →</button>
          </div>
        </div>
      </div>
    </div>
  );
}
