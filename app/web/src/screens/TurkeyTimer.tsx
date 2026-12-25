import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { PRECISION_POINTS, TIMER_MAX, TIMER_MIN } from "../content";
import { AwardButtons, Gobbles, useKeys } from "../components/ui";
import { useStore } from "../store";
import { sfx } from "../sound";

type Attempt = { team: 0 | 1; player: string; target: number; time: number; off: number };
const KEY = "friendsgiving-turkey-timer";
const loadAttempts = (): Attempt[] => {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
};

export default function TurkeyTimer({ onBack }: { onBack: () => void }) {
  const teams = useStore((s) => s.teams);
  const [target, setTarget] = useState<number | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [spinShow, setSpinShow] = useState(TIMER_MIN);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [player, setPlayer] = useState<{ team: 0 | 1; name: string } | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>(loadAttempts);
  const [awarded, setAwarded] = useState(false);
  const startAt = useRef(0);

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(attempts)), [attempts]);

  // clock
  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const step = () => {
      setElapsed((performance.now() - startAt.current) / 1000);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const newContestant = () => {
    if (running || spinning) return;
    setStopped(false);
    setElapsed(0);
    setPlayer(null);
    setSpinning(true);
    const final = TIMER_MIN + Math.floor(Math.random() * (TIMER_MAX - TIMER_MIN + 1));
    let n = 0;
    const total = 18;
    const spin = () => {
      n++;
      setSpinShow(TIMER_MIN + Math.floor(Math.random() * (TIMER_MAX - TIMER_MIN + 1)));
      sfx.tick();
      if (n < total) setTimeout(spin, 40 + n * 9);
      else {
        setSpinShow(final);
        setTarget(final);
        setSpinning(false);
        sfx.ding();
      }
    };
    spin();
  };

  const reset = () => {
    if (running) return;
    setStopped(false);
    setElapsed(0);
  };

  const startStop = () => {
    if (target == null || spinning) return;
    if (running) {
      const t = (performance.now() - startAt.current) / 1000;
      setElapsed(t);
      setRunning(false);
      setStopped(true);
      const off = Math.abs(t - target);
      if (off < 0.5) sfx.fanfare();
      else if (off < 1.5) sfx.ding();
      else sfx.trombone();
    } else if (!stopped) {
      startAt.current = performance.now();
      setElapsed(0);
      setRunning(true);
      sfx.pop();
    }
  };

  const save = (team: 0 | 1) => {
    if (!stopped || target == null) return;
    const name = player && player.team === team ? player.name : "";
    setAttempts((a) => [...a, { team, player: name, target, time: elapsed, off: Math.abs(elapsed - target) }]);
    sfx.ding();
    setStopped(false);
    setElapsed(0);
    setTarget(null);
    setPlayer(null);
  };

  useKeys((e) => {
    if (e.code === "Space") {
      e.preventDefault();
      startStop();
    } else if (e.key === "Enter") newContestant();
  }, [target, running, stopped, spinning, elapsed]);

  const off = target != null ? Math.abs(elapsed - target) : 0;
  const sorted = [...attempts].sort((a, b) => a.off - b.off);
  const best = sorted[0];

  return (
    <div className="screen">
      <div className="game-header">
        <button className="btn ghost small" onClick={onBack}>← Boxes</button>
        <h2>⏱️ The Turkey Timer</h2>
        <span className="sub">Contestant is blindfolded · audience sees the clock</span>
        <div className="grow" />
        <span className="hint"><span className="kbd">Enter</span> new contestant · <span className="kbd">Space</span> start/stop</span>
      </div>

      <div className="row" style={{ flex: 1, minHeight: 0, alignItems: "stretch", gap: "1.6rem" }}>
        <div className="wood" style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem", padding: "1.5rem" }}>
          {/* target */}
          <div className="display" style={{ fontSize: "2rem", opacity: 0.85 }}>STOP AT</div>
          <motion.div key={spinShow + String(spinning)} initial={{ y: spinning ? -20 : 0, opacity: spinning ? 0.4 : 1 }} animate={{ y: 0, opacity: 1 }}
            className="display" style={{ fontSize: "7rem", lineHeight: 1, color: target == null && !spinning ? "rgba(255,244,224,.3)" : "var(--gold-light)", textShadow: "0 0.4rem 0 var(--cran-dark)" }}>
            {target == null && !spinning ? "??" : spinShow} <span style={{ fontSize: "3rem" }}>SECONDS</span>
          </motion.div>

          {/* clock */}
          <div className="display" style={{ fontSize: "16rem", lineHeight: 1, fontVariantNumeric: "tabular-nums", color: running ? "var(--cream)" : stopped ? (off < 0.5 ? "var(--good)" : off < 1.5 ? "var(--gold-light)" : "var(--bad)") : "rgba(255,244,224,.85)",
            textShadow: "0 0.6rem 0 rgba(0,0,0,.4)" }}>
            {elapsed.toFixed(2)}
          </div>

          <AnimatePresence mode="wait">
            {stopped ? (
              <motion.div key="res" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="display" style={{ fontSize: "3rem" }}>
                {off < 0.05 ? "🤯 PERFECT!" : `${off.toFixed(2)} s off ${off < 0.5 ? "🔥" : off < 1.5 ? "👏" : "🦃"}`}
              </motion.div>
            ) : running ? (
              <motion.div key="run" className="row" style={{ fontSize: "2rem" }}><Gobbles size={5} mood="shock" /> counting…</motion.div>
            ) : (
              <motion.div key="idle" style={{ fontSize: "1.8rem", opacity: 0.8 }}>{target == null ? "Spin a target for the next contestant" : "Press Space to start"}</motion.div>
            )}
          </AnimatePresence>

          <div className="row" style={{ gap: "1rem", marginTop: "0.6rem" }}>
            <button className="btn cran big" disabled={running || spinning} onClick={newContestant}>🎰 New contestant</button>
            <button className="btn big" disabled={target == null || spinning || (stopped && !running)} onClick={startStop}>{running ? "⏹ Stop" : "▶ Start"}</button>
            <button className="btn ghost" disabled={running || (!stopped && elapsed === 0)} onClick={reset}>↺ Reset</button>
          </div>

          {/* who was it */}
          {stopped && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.8rem" }}>
              <div className="row" style={{ flexWrap: "wrap", justifyContent: "center", gap: "0.5rem", maxWidth: "70rem" }}>
                {teams.flatMap((t, ti) => t.players.filter(Boolean).map((p) => (
                  <button key={ti + p} className={`btn small ${player?.name === p && player.team === ti ? (ti === 0 ? "t1" : "t2") : "ghost"}`}
                    onClick={() => setPlayer({ team: ti as 0 | 1, name: p })}>{p}</button>
                )))}
              </div>
              <div className="row">
                <button className="btn t1" onClick={() => save(0)}>Add to {teams[0].name}</button>
                <button className="btn t2" onClick={() => save(1)}>Add to {teams[1].name}</button>
              </div>
            </motion.div>
          )}
        </div>

        {/* leaderboard */}
        <div className="panel" style={{ width: "30rem", display: "flex", flexDirection: "column", gap: "0.6rem", minHeight: 0 }}>
          <div className="display" style={{ fontSize: "1.7rem", color: "var(--gold-light)" }}>🏆 Closest so far</div>
          <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {sorted.length === 0 && <div className="hint">No attempts yet</div>}
            {sorted.map((a, i) => (
              <motion.div key={i} layout className="row" style={{ padding: "0.45rem 0.8rem", borderRadius: "0.7rem", fontSize: "1.25rem",
                background: a.team === 0 ? "rgba(232,119,46,.3)" : "rgba(63,167,160,.3)" }}>
                <b style={{ width: "1.8rem" }}>{i + 1}.</b>
                <span className="grow" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.player || teams[a.team].name}</span>
                <span className="muted">{a.target}s → {a.time.toFixed(2)}</span>
                <b style={{ width: "4.6rem", textAlign: "right" }}>±{a.off.toFixed(2)}</b>
              </motion.div>
            ))}
          </div>
          {best && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <div style={{ fontWeight: 700 }}>Leader: {best.player || teams[best.team].name} ({teams[best.team].name})</div>
              {awarded ? <div>✔ Awarded</div> : <AwardButtons vertical points={PRECISION_POINTS} onAward={() => setAwarded(true)} />}
              <button className="btn ghost small" onClick={() => { if (confirm("Clear all Turkey Timer attempts?")) { setAttempts([]); setAwarded(false); } }}>Clear leaderboard</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
