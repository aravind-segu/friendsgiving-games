import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { FEUD_ROUNDS } from "../content";
import { GameHeader, leafConfetti, useKeys } from "../components/ui";
import { addScore, setState, useStore } from "../store";
import { sfx } from "../sound";

export default function Feud() {
  const done = useStore((s) => s.feudDone);
  const [round, setRound] = useState<number | null>(null);

  if (round != null) return <Board key={round} r={round} onBack={() => setRound(null)} />;

  return (
    <div className="screen">
      <GameHeader title="Feud" sub="Pick a board · 📊 = real data, 😂 = survey says" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1.2rem", flex: 1, padding: "0.6rem 1rem 1.4rem" }}>
        {FEUD_ROUNDS.map((r, i) => (
          <motion.button key={i} className="wood" onClick={() => { sfx.pop(); setRound(i); }}
            initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: done.includes(i) ? 0.55 : 1 }} transition={{ delay: i * 0.04 }}
            whileHover={{ scale: 1.04 }}
            style={{ color: "var(--cream)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.4rem", padding: "1rem", position: "relative" }}>
            <div style={{ fontSize: "2.4rem" }}>{r.real ? "📊" : "😂"}</div>
            <div className="display" style={{ fontSize: "2.6rem", color: "var(--gold-light)" }}>{i + 1}</div>
            <div style={{ fontSize: "1.05rem", opacity: 0.85 }}>{done.includes(i) ? r.question : r.real ? "Real data" : "Survey says"}</div>
            {done.includes(i) && <div style={{ position: "absolute", top: "0.6rem", right: "0.8rem", fontWeight: 700 }}>✔</div>}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function Board({ r, onBack }: { r: number; onBack: () => void }) {
  const round = FEUD_ROUNDS[r];
  const teams = useStore((s) => s.teams);
  const [shown, setShown] = useState<boolean[]>(round.answers.map(() => false));
  const [scored, setScored] = useState<boolean[]>(round.answers.map(() => false)); // revealed during play (counts toward pot)
  const [strikes, setStrikes] = useState(0);
  const [bigX, setBigX] = useState(0);
  const [over, setOver] = useState(false);
  const [winner, setWinner] = useState<0 | 1 | null>(null);

  const pot = round.answers.reduce((sum, [, pts], i) => sum + (scored[i] ? pts : 0), 0);

  const markDone = () => setState((s) => (s.feudDone.includes(r) ? {} : { feudDone: [...s.feudDone, r] }));

  const reveal = (i: number) => {
    if (i >= round.answers.length || shown[i]) return;
    setShown((s) => s.map((v, k) => (k === i ? true : v)));
    if (!over) setScored((s) => s.map((v, k) => (k === i ? true : v)));
    sfx.ding();
  };
  const strike = () => {
    if (over) return;
    const n = Math.min(3, strikes + 1);
    setStrikes(n);
    setBigX(n);
    sfx.buzz();
    setTimeout(() => setBigX(0), 1100);
  };
  const award = (t: 0 | 1) => {
    if (winner != null) return;
    addScore(t, pot);
    setWinner(t);
    setOver(true);
    markDone();
    sfx.fanfare();
    leafConfetti(true);
  };
  const revealAll = () => {
    setOver(true);
    markDone();
    setShown(round.answers.map(() => true));
    sfx.drumroll(0.6);
  };

  useKeys((e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= 6) reveal(n - 1);
    else if (e.key.toLowerCase() === "x") strike();
  }, [shown, over, strikes]);

  return (
    <div className="screen">
      <div className="game-header">
        <button className="btn ghost small" onClick={onBack}>← Boards</button>
        <h2>Feud</h2>
        <span className="sub">{round.real ? "📊 Real data" : "😂 Survey says"}</span>
        <div className="grow" />
        <span className="hint"><span className="kbd">1–6</span> reveal · <span className="kbd">X</span> strike</span>
      </div>

      <div className="center" style={{ fontSize: "3rem", fontWeight: 700, textAlign: "center", marginBottom: "1rem" }}>{round.question}</div>

      <div className="row" style={{ gap: "1.6rem", flex: 1, minHeight: 0, alignItems: "stretch" }}>
        <div className="wood" style={{ flex: 1, padding: "1.4rem", display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "repeat(3, 1fr)", gridAutoFlow: "column", gap: "1rem" }}>
          {round.answers.map(([ans, pts], i) => (
            <div key={i} style={{ perspective: "80rem" }} onClick={() => reveal(i)}>
              <motion.div animate={{ rotateX: shown[i] ? 180 : 0 }} transition={{ duration: 0.55 }} style={{ position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d", cursor: "pointer" }}>
                <div className="center" style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", borderRadius: "1rem", background: "linear-gradient(180deg, #2c4f8a, #1b3260)",
                  border: "0.25rem solid var(--gold)", boxShadow: "inset 0 0 1.5rem rgba(0,0,0,.5)" }}>
                  <div className="display center" style={{ width: "4.4rem", height: "4.4rem", borderRadius: "50%", background: "#13254a", border: "0.2rem solid var(--gold)", fontSize: "2.4rem", color: "var(--gold-light)" }}>{i + 1}</div>
                </div>
                <div className="row" style={{ position: "absolute", inset: 0, backfaceVisibility: "hidden", transform: "rotateX(180deg)", borderRadius: "1rem",
                  background: scored[i] ? "linear-gradient(180deg, var(--gold-light), var(--gold))" : "linear-gradient(180deg, #ddd, #aaa)", border: "0.25rem solid var(--gold)", color: "var(--stage)", padding: "0 1.4rem" }}>
                  <div className="grow" style={{ fontSize: "2rem", fontWeight: 700, lineHeight: 1.1 }}>{ans}</div>
                  <div className="display" style={{ fontSize: "2.6rem", background: "var(--cran)", color: "var(--cream)", borderRadius: "0.6rem", padding: "0.1rem 0.8rem" }}>{pts}</div>
                </div>
              </motion.div>
            </div>
          ))}
        </div>

        <div className="panel" style={{ width: "26rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
          <div className="display" style={{ fontSize: "1.5rem", opacity: 0.85 }}>ROUND POT</div>
          <motion.div key={pot} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="display" style={{ fontSize: "7rem", color: "var(--gold-light)", lineHeight: 1 }}>{pot}</motion.div>
          <div className="row" style={{ gap: "0.6rem" }}>
            {[1, 2, 3].map((k) => (
              <div key={k} className="display center" style={{ width: "4rem", height: "4rem", borderRadius: "0.6rem", fontSize: "3rem",
                background: k <= strikes ? "var(--bad)" : "rgba(0,0,0,.35)", color: k <= strikes ? "#fff" : "rgba(255,255,255,.2)", border: "0.2rem solid rgba(255,255,255,.3)" }}>✖</div>
            ))}
          </div>
          <button className="btn cran" style={{ width: "100%" }} disabled={over} onClick={strike}>✖ Strike</button>
          <div className="grow" />
          {winner != null ? (
            <div className="display" style={{ fontSize: "1.8rem", textAlign: "center", color: winner === 0 ? "#ffb27a" : "#8be0d9" }}>🏆 {teams[winner].name} +{pot}</div>
          ) : (
            <>
              <button className="btn t1" style={{ width: "100%" }} disabled={pot === 0} onClick={() => award(0)}>Award {pot} → {teams[0].name}</button>
              <button className="btn t2" style={{ width: "100%" }} disabled={pot === 0} onClick={() => award(1)}>Award {pot} → {teams[1].name}</button>
            </>
          )}
          <button className="btn ghost" style={{ width: "100%" }} disabled={shown.every(Boolean)} onClick={revealAll}>Reveal remaining</button>
          {over && round.source && <div className="hint" style={{ textAlign: "center" }}>Source: {round.source}</div>}
        </div>
      </div>

      <AnimatePresence>
        {bigX > 0 && (
          <motion.div className="overlay" style={{ background: "transparent", pointerEvents: "none" }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div initial={{ scale: 3, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} className="row" style={{ gap: "2rem" }}>
              {Array.from({ length: bigX }).map((_, k) => (
                <div key={k} className="display" style={{ fontSize: "22rem", color: "var(--bad)", textShadow: "0 0 3rem #000, 0 0 0.4rem #fff", lineHeight: 1 }}>✖</div>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
