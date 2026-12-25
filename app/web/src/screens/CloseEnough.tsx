import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { PRECISION_CHALLENGES, PRECISION_POINTS, PrecisionChallenge } from "../content";
import { AwardButtons, GameHeader } from "../components/ui";
import { setState, useStore } from "../store";
import { sfx } from "../sound";
import TurkeyTimer from "./TurkeyTimer";

export default function CloseEnough() {
  const done = useStore((s) => s.precisionDone);
  const [open, setOpen] = useState<PrecisionChallenge | null>(null);
  const [opening, setOpening] = useState<number | null>(null);

  const pick = (c: PrecisionChallenge) => {
    setOpening(c.id);
    sfx.drumroll(0.9);
    setTimeout(() => {
      setOpening(null);
      setOpen(c);
      if (!done.includes(c.id)) setState((s) => ({ precisionDone: [...s.precisionDone, c.id] }));
    }, 1100);
  };

  if (open?.kind === "timer") return <TurkeyTimer onBack={() => setOpen(null)} />;
  if (open) return <Challenge c={open} onBack={() => setOpen(null)} />;

  return (
    <div className="screen">
      <GameHeader title="Close Enough" sub="Pick a mystery box" />
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignContent: "stretch", gap: "2rem", flex: 1, padding: "1rem 4rem 2rem" }}>
        {PRECISION_CHALLENGES.map((c, i) => {
          const isDone = done.includes(c.id);
          const isOpening = opening === c.id;
          return (
            <motion.button key={c.id} onClick={() => !opening && pick(c)}
              initial={{ y: 40, opacity: 0 }} animate={isOpening ? { rotate: [0, -8, 8, -8, 8, 0], scale: [1, 1.1, 1.1, 1.15, 1.2, 1.4], opacity: [1, 1, 1, 1, 1, 0] } : { y: 0, opacity: 1 }}
              transition={isOpening ? { duration: 1.1 } : { delay: i * 0.07 }}
              whileHover={{ scale: 1.05, rotate: -2 }}
              style={{ position: "relative", flex: "0 0 calc(25% - 1.5rem)", minHeight: "13rem", borderRadius: "1.4rem", background: isDone ? "linear-gradient(180deg, #5a3a28, #3d2216)" : "linear-gradient(180deg, #b82a42, var(--cran-dark))",
                border: "0.35rem solid var(--gold)", boxShadow: "0 1rem 2rem rgba(0,0,0,.45)", color: "var(--cream)", overflow: "hidden" }}>
              {/* ribbon */}
              <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: "3rem", transform: "translateX(-50%)", background: "var(--gold)", opacity: isDone ? 0.35 : 0.9 }} />
              <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: "3rem", transform: "translateY(-50%)", background: "var(--gold)", opacity: isDone ? 0.35 : 0.9 }} />
              <div className="display center" style={{ position: "relative", fontSize: "7rem", color: "var(--cream)", textShadow: "0 0.4rem 0 var(--cran-dark)", height: "100%" }}>
                {c.id}
              </div>
              {isDone && (
                <div style={{ position: "absolute", bottom: "0.8rem", left: 0, right: 0, textAlign: "center", fontWeight: 700, fontSize: "1.3rem" }}>
                  {c.emoji} {c.name}
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

function Challenge({ c, onBack }: { c: PrecisionChallenge; onBack: () => void }) {
  const teams = useStore((s) => s.teams);
  const [vals, setVals] = useState<string[][]>([["", ""], ["", ""]]);
  const [awarded, setAwarded] = useState(false);

  const num = (s: string) => (s.trim() === "" ? NaN : Number(s));
  const error = (ti: number) => {
    const [a, b] = vals[ti].map(num);
    if (c.kind === "halves") return isNaN(a) || isNaN(b) ? NaN : Math.abs(a - b);
    return isNaN(a) ? NaN : Math.abs(a - (c.target ?? 0));
  };
  const e0 = error(0), e1 = error(1);
  const both = !isNaN(e0) && !isNaN(e1);
  const winner = both ? (e0 < e1 ? 0 : e1 < e0 ? 1 : -1) : null;
  const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

  return (
    <div className="screen">
      <div className="game-header">
        <button className="btn ghost small" onClick={onBack}>← Boxes</button>
        <h2>Close Enough</h2>
      </div>

      <motion.div initial={{ scale: 0.4, opacity: 0, rotate: -6 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 140, damping: 12 }}
        className="wood" style={{ textAlign: "center", padding: "1rem 3rem", margin: "0 auto", maxWidth: "80rem" }}>
        <h2 style={{ fontSize: "4rem", color: "var(--gold-light)", textShadow: "0 0.3rem 0 var(--cran-dark)" }}>{c.emoji} {c.name}</h2>
        <div style={{ fontSize: "1.8rem", marginTop: "0.4rem" }}>{c.rules}</div>
        {c.target && <div className="display" style={{ fontSize: "2.4rem", marginTop: "0.8rem", color: "var(--gold-light)" }}>🎯 TARGET: {c.target} {c.unit}</div>}
      </motion.div>

      <div className="row" style={{ gap: "2rem", marginTop: "1.2rem", alignItems: "stretch", justifyContent: "center" }}>
        {[0, 1].map((ti) => {
          const err = ti === 0 ? e0 : e1;
          const win = winner === ti;
          return (
            <motion.div key={ti} className="panel" animate={win ? { scale: [1, 1.05, 1.03] } : { scale: 1 }}
              style={{ width: "36rem", borderColor: ti === 0 ? "var(--team1)" : "var(--team2)", borderWidth: win ? "0.45rem" : "0.2rem",
                boxShadow: win ? "0 0 3rem rgba(255,217,122,.6)" : undefined }}>
              <div className="display" style={{ fontSize: "1.8rem", color: ti === 0 ? "#ffb27a" : "#8be0d9", marginBottom: "0.8rem" }}>{win && "👑 "}{teams[ti].name}</div>
              <div className="row">
                {(c.kind === "halves" ? c.inputLabels! : [`Result (${c.unit})`]).map((label, k) => (
                  <label key={k} className="grow" style={{ fontSize: "1.1rem", fontWeight: 600 }}>
                    {label}{c.kind === "halves" ? ` (${c.unit})` : ""}
                    <input type="number" inputMode="decimal" value={vals[ti][k]} style={{ fontSize: "2rem", marginTop: "0.3rem" }}
                      onChange={(e) => setVals((v) => v.map((row, r) => (r === ti ? row.map((x, kk) => (kk === k ? e.target.value : x)) : row)))} />
                  </label>
                ))}
              </div>
              <div style={{ marginTop: "1rem", fontSize: "1.6rem", minHeight: "2.4rem" }}>
                {!isNaN(err) && <>Off by <b className="display" style={{ fontSize: "2.2rem", color: "var(--gold-light)" }}>{fmt(err)} {c.unit}</b></>}
              </div>
            </motion.div>
          );
        })}
      </div>

      <AnimatePresence>
        {both && (
          <motion.div initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="center" style={{ gap: "2rem", marginTop: "1.2rem" }}>
            <div className="display" style={{ fontSize: "2.6rem", color: "var(--gold-light)" }}>
              {winner === -1 ? "🤝 It's a tie!" : `🏆 ${teams[winner!].name} wins!`}
            </div>
            {awarded ? <div style={{ fontSize: "1.6rem" }}>✔ Points awarded</div> : <AwardButtons points={PRECISION_POINTS} onAward={() => setAwarded(true)} />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
