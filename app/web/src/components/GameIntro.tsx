import { motion } from "framer-motion";
import { GameHeader, Gobbles, useKeys } from "./ui";

/** "How to play" page shown when a game is opened from Home. */
export default function GameIntro({ title, rules, index, noun, onStart }: {
  title: string; rules: [string, string][]; index: number; noun: string; onStart: (fromTop: boolean) => void;
}) {
  const resuming = index > 0;
  useKeys((e) => { if (e.key === "Enter" || e.code === "Space") { e.preventDefault(); onStart(false); } }, [index]);
  return (
    <div className="screen" style={{ alignItems: "center" }}>
      <div style={{ width: "100%" }}><GameHeader title={title} /></div>
      <div className="row" style={{ gap: "3rem", flex: 1, alignItems: "center" }}>
        <Gobbles size={14} mood="shock" />
        <motion.div className="wood" initial={{ scale: 0.6, opacity: 0, rotate: -4 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 120, damping: 12 }}
          style={{ padding: "2.4rem 3.4rem", maxWidth: "74rem" }}>
          <h2 style={{ fontSize: "4.6rem", color: "var(--gold-light)", textShadow: "0 0.3rem 0 var(--cran-dark)", textAlign: "center", marginBottom: "1.4rem" }}>How to play</h2>
          {rules.map(([icon, text], i) => (
            <motion.div key={i} className="row" initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.15 }}
              style={{ fontSize: "2.1rem", padding: "0.5rem 0", gap: "1.2rem" }}>
              <span style={{ fontSize: "2.6rem", width: "3.4rem", textAlign: "center" }}>{icon}</span>
              <span>{text}</span>
            </motion.div>
          ))}
          <div className="row center" style={{ marginTop: "2rem", gap: "1.4rem" }}>
            <button className="btn big cran" onClick={() => onStart(false)}>
              {resuming ? `▶ Continue from ${noun} ${index + 1}` : "▶ Let's go!"}
            </button>
            {resuming && <button className="btn ghost" onClick={() => onStart(true)}>Start over from #1</button>}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
