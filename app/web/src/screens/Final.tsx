import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { CountUp, Gobbles, Marquee, leafConfetti } from "../components/ui";
import { go, useStore } from "../store";
import { sfx } from "../sound";

export default function Final() {
  const teams = useStore((s) => s.teams);
  const [phase, setPhase] = useState<"roll" | "count" | "winner">("roll");
  const winner = teams[0].score === teams[1].score ? -1 : teams[0].score > teams[1].score ? 0 : 1;
  const max = Math.max(1, teams[0].score, teams[1].score);

  useEffect(() => {
    sfx.drumroll(2.6);
    const a = setTimeout(() => setPhase("count"), 2600);
    const b = setTimeout(() => {
      setPhase("winner");
      sfx.fanfare();
      leafConfetti(true);
    }, 2600 + 3200);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, []);

  useEffect(() => {
    if (phase !== "winner") return;
    const id = setInterval(() => leafConfetti(false), 2200);
    return () => clearInterval(id);
  }, [phase]);

  return (
    <div className="screen" style={{ alignItems: "center", gap: "1rem" }}>
      <Marquee size={3.6}>AND THE WINNER IS…</Marquee>

      <div className="row" style={{ flex: 1, alignItems: "flex-end", justifyContent: "center", gap: "6rem", width: "100%", paddingBottom: "1rem" }}>
        {teams.map((t, i) => {
          const isWin = phase === "winner" && (winner === i || winner === -1);
          const h = phase === "roll" ? 6 : 7 + 13 * (t.score / max);
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.8rem", width: "34rem" }}>
              <motion.div animate={{ opacity: isWin ? 1 : 0, scale: isWin ? 1 : 0.3, y: isWin ? 0 : 40 }} transition={{ type: "spring" }}>
                <Gobbles size={8} mood="party" />
              </motion.div>
              <motion.div animate={isWin ? { scale: [1, 1.15, 1.1] } : { scale: 1 }} className="display" style={{ fontSize: "2.6rem", color: i === 0 ? "#ffb27a" : "#8be0d9", textAlign: "center" }}>
                {isWin && "👑 "}{t.name}
              </motion.div>
              <motion.div className="wood center" animate={{ height: `${h}rem` }} transition={{ duration: 3, ease: "easeOut" }}
                style={{ width: "100%", borderColor: i === 0 ? "var(--team1)" : "var(--team2)", alignItems: "flex-start", paddingTop: "1rem",
                  boxShadow: isWin ? "0 0 4rem rgba(255,217,122,.8)" : undefined }}>
                <div className="display" style={{ fontSize: "6rem", color: "var(--gold-light)", lineHeight: 1 }}>
                  {phase === "roll" ? "?" : <CountUp from={0} value={t.score} duration={3} />}
                </div>
              </motion.div>
            </div>
          );
        })}
      </div>

      <div className="center" style={{ height: "6rem" }}>
        {phase === "winner" && (
          <motion.div initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring" }} className="display"
            style={{ fontSize: "4rem", color: "var(--gold-light)", textShadow: "0 0.3rem 0 var(--cran-dark)", whiteSpace: "nowrap" }}>
            {winner === -1 ? "🤝 IT'S A TIE! EVERYBODY GETS PIE!" : `🏆 ${teams[winner].name.toUpperCase()} WIN! 🏆`}
          </motion.div>
        )}
      </div>
      <button className="btn ghost small" onClick={() => go("home")}>← Back to Home</button>
    </div>
  );
}
