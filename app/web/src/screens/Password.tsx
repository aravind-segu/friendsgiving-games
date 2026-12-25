import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { PASSWORD_ONE_CLUE_BONUS, PASSWORD_POINTS, PASSWORD_SECONDS, PASSWORD_SPARES, PASSWORD_WORDS } from "../content";
import { addScore } from "../store";
import { GameHeader, leafConfetti, useKeys } from "../components/ui";
import { setState, useStore } from "../store";
import { sfx } from "../sound";

const ALL = [...PASSWORD_WORDS, ...PASSWORD_SPARES];

export default function Password() {
  const index = useStore((s) => s.passwordIndex);
  // Fresh round per word: the card mounts face-down, so the next word never flashes, and the timer resets.
  return <PasswordRound key={index} index={index} />;
}

function PasswordRound({ index }: { index: number }) {
  const results = useStore((s) => s.passwordResults);
  const teams = useStore((s) => s.teams);
  const [flipped, setFlipped] = useState(false);
  const isSpare = index >= PASSWORD_WORDS.length;
  const result = results[index];

  // 45s round timer (host starts/stops it)
  const [left, setLeft] = useState(PASSWORD_SECONDS);
  const [running, setRunning] = useState(false);
  const endAt = useRef(0);
  useEffect(() => {
    if (!running) return;
    endAt.current = performance.now() + left * 1000;
    let lastWhole = Math.ceil(left);
    const id = setInterval(() => {
      const rem = Math.max(0, (endAt.current - performance.now()) / 1000);
      setLeft(rem);
      const whole = Math.ceil(rem);
      if (whole !== lastWhole) { lastWhole = whole; if (whole <= 10 && whole > 0) sfx.tick(); }
      if (rem <= 0) { setRunning(false); sfx.buzz(); }
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  const toggleTimer = () => { if (left > 0) { setRunning((r) => !r); sfx.pop(); } };
  const resetTimer = () => { setRunning(false); setLeft(PASSWORD_SECONDS); };
  const secs = Math.ceil(left);

  const reveal = () => {
    if (!flipped) {
      setFlipped(true);
      sfx.drumroll(0.7);
    }
  };
  const bonusGiven = useStore((s) => !!s.passwordBonus?.[index]);
  const giveBonus = () => {
    if (bonusGiven || result === undefined || result === -1) return;
    addScore(result, PASSWORD_ONE_CLUE_BONUS);
    sfx.fanfare();
    leafConfetti(true);
    setState((s) => ({ passwordBonus: { ...s.passwordBonus, [index]: true } }));
  };
  const record = (r: 0 | 1 | -1) => {
    if (result !== undefined) return;
    if (r >= 0) {
      addScore(r as 0 | 1, PASSWORD_POINTS);
      sfx.ding();
      leafConfetti();
    } else sfx.trombone();
    setState((s) => ({ passwordResults: { ...s.passwordResults, [index]: r } }));
    reveal();
  };
  const move = (d: number) => {
    const n = index + d;
    if (n >= 0 && n < ALL.length) {
      setState({ passwordIndex: n });
      sfx.flip();
    }
  };

  useKeys((e) => {
    if (e.code === "Space") { e.preventDefault(); toggleTimer(); }
    else if (e.key === "Enter") reveal();
    else if (e.key === "ArrowRight") move(1);
    else if (e.key === "ArrowLeft") move(-1);
  }, [index, flipped, left]);

  const color = (r: 0 | 1 | -1 | undefined) => (r === 0 ? "var(--team1)" : r === 1 ? "var(--team2)" : r === -1 ? "#777" : "rgba(255,244,224,.2)");

  return (
    <div className="screen" style={{ alignItems: "center" }}>
      <div style={{ width: "100%" }}>
        <GameHeader title="Password" sub="One-word clues only · words are on the host's phone"
          right={
            <div className="row" style={{ gap: "0.8rem" }}>
              <motion.div className="display" animate={running && secs <= 10 ? { scale: [1, 1.12, 1] } : { scale: 1 }} transition={{ repeat: running && secs <= 10 ? Infinity : 0, duration: 1 }}
                style={{ fontSize: "4rem", lineHeight: 1, minWidth: "7.5rem", textAlign: "center", fontVariantNumeric: "tabular-nums",
                  color: secs === 0 ? "var(--bad)" : secs <= 10 ? "#ff8a6b" : "var(--gold-light)" }}>
                {secs === 0 ? "TIME!" : `0:${String(secs).padStart(2, "0")}`}
              </motion.div>
              <button className={`btn ${running ? "cran" : ""}`} disabled={secs === 0} onClick={toggleTimer}>{running ? "⏸ Stop" : left < PASSWORD_SECONDS ? "▶ Resume" : "▶ Start timer"}</button>
              <button className="btn ghost small" disabled={running || left === PASSWORD_SECONDS} onClick={resetTimer}>↺</button>
            </div>
          } />
      </div>

      {/* progress */}
      <div className="row" style={{ gap: "0.6rem", marginBottom: "1rem" }}>
        {PASSWORD_WORDS.map((_, i) => (
          <button key={i} onClick={() => setState({ passwordIndex: i })}
            style={{ width: "2.6rem", height: "2.6rem", borderRadius: "50%", background: color(results[i]), color: "var(--cream)", fontWeight: 700, fontSize: "1.1rem",
              outline: i === index ? "0.25rem solid var(--gold)" : "none", outlineOffset: "0.2rem" }}>{i + 1}</button>
        ))}
      </div>

      <div className="display" style={{ fontSize: "2.6rem", color: "var(--gold-light)" }}>
        {isSpare ? `SPARE WORD ${index - PASSWORD_WORDS.length + 1}` : `WORD ${index + 1} OF ${PASSWORD_WORDS.length}`}
      </div>

      {/* flip card */}
      <div style={{ perspective: "120rem", margin: "1.4rem 0", flex: 1, width: "56rem", maxHeight: "30rem", minHeight: "16rem" }}>
        <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: "spring", stiffness: 70, damping: 14 }}
          style={{ position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d", cursor: "pointer" }} onClick={reveal}>
          <div className="wood center" style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", flexDirection: "column", gap: "1rem" }}>
            <div style={{ fontSize: "8rem" }}>🔐</div>
            <div className="display" style={{ fontSize: "2.4rem", color: "var(--gold-light)" }}>TOP SECRET</div>
          </div>
          <div className="center" style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateY(180deg)",
            background: "linear-gradient(180deg, var(--cream), #f3dcb5)", border: "0.4rem solid var(--gold)", borderRadius: "1.4rem", boxShadow: "0 1rem 2.5rem rgba(0,0,0,.5)" }}>
            <div className="display" style={{ fontSize: "10rem", color: "var(--cran)" }}>{ALL[index].toUpperCase()}</div>
          </div>
        </motion.div>
      </div>

      {result !== undefined ? (
        <div className="row" style={{ gap: "1.4rem", marginBottom: "1rem" }}>
          <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="display" style={{ fontSize: "2.2rem", color: color(result) }}>
            {result === -1 ? "Nobody got it 😬" : `✔ ${teams[result].name} +${PASSWORD_POINTS}${bonusGiven ? ` +${PASSWORD_ONE_CLUE_BONUS} ⚡ ONE CLUE!` : ""}`}
          </motion.div>
          {result !== -1 && !bonusGiven && (
            <motion.button initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 }}
              className={`btn ${result === 0 ? "t1" : "t2"}`} onClick={giveBonus}>⚡ Got it in ONE clue! +{PASSWORD_ONE_CLUE_BONUS}</motion.button>
          )}
        </div>
      ) : (
        <div className="row" style={{ gap: "1.2rem", marginBottom: "1rem" }}>
          <button className="btn big t1" onClick={() => record(0)}>Guessed by {teams[0].name}</button>
          <button className="btn big t2" onClick={() => record(1)}>Guessed by {teams[1].name}</button>
          <button className="btn ghost" onClick={() => record(-1)}>Nobody</button>
        </div>
      )}

      <div className="row" style={{ gap: "1.2rem" }}>
        <button className="btn ghost" disabled={index === 0} onClick={() => move(-1)}>← Prev</button>
        <button className="btn cran" disabled={flipped} onClick={reveal}>Reveal</button>
        <button className="btn big" disabled={index === ALL.length - 1} onClick={() => move(1)}>
          {index === PASSWORD_WORDS.length - 1 ? "Spare words →" : "Next →"}
        </button>
      </div>
    </div>
  );
}
