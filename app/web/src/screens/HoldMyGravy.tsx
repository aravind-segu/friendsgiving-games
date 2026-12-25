import { motion } from "framer-motion";
import { useState } from "react";
import { PHYSICAL_CHALLENGES } from "../content";
import { AwardButtons, GameHeader } from "../components/ui";
import { setState, useStore } from "../store";
import { sfx } from "../sound";

export default function HoldMyGravy() {
  const done = useStore((s) => s.gravyDone);
  const [open, setOpen] = useState<number | null>(null);
  const [awarded, setAwarded] = useState(false);

  const pick = (i: number) => {
    setOpen(i);
    setAwarded(false);
    sfx.drumroll(0.6);
    if (!done.includes(i)) setState((s) => ({ gravyDone: [...s.gravyDone, i] }));
  };

  if (open != null) {
    const c = PHYSICAL_CHALLENGES[open];
    return (
      <div className="screen" style={{ alignItems: "center" }}>
        <div className="game-header" style={{ width: "100%" }}>
          <button className="btn ghost small" onClick={() => setOpen(null)}>← Challenges</button>
          <h2>Hold My Gravy</h2>
        </div>
        <motion.div initial={{ scale: 0.3, rotate: 10, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 120, damping: 11 }}
          className="wood" style={{ textAlign: "center", padding: "2.4rem 4rem", maxWidth: "95rem", marginTop: "1rem" }}>
          <div style={{ fontSize: "8rem", lineHeight: 1 }}>{c.emoji}</div>
          <h2 style={{ fontSize: "5.4rem", color: "var(--gold-light)", textShadow: "0 0.3rem 0 var(--cran-dark)" }}>{c.name}</h2>
          <div style={{ fontSize: "2.4rem", marginTop: "1rem", lineHeight: 1.35 }}>{c.rules}</div>
          <div className="tag" style={{ fontSize: "1.5rem", marginTop: "1.4rem" }}>🧰 {c.props}</div>
        </motion.div>
        <div className="grow" />
        <div style={{ marginBottom: "1rem" }}>
          {awarded ? <div style={{ fontSize: "1.8rem" }}>✔ Points awarded</div> : <AwardButtons points={5} onAward={() => setAwarded(true)} />}
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <GameHeader title="Hold My Gravy" sub="Pick a challenge" />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "2.4rem", flex: 1, padding: "2rem 3rem 3rem" }}>
        {PHYSICAL_CHALLENGES.map((c, i) => (
          <motion.button key={i} onClick={() => pick(i)} className="wood"
            initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.1 }}
            whileHover={{ scale: 1.05, rotate: i === 1 ? 0 : i === 0 ? -2 : 2 }}
            style={{ color: "var(--cream)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem" }}>
            <div className="display" style={{ fontSize: "9rem", color: "var(--gold-light)", lineHeight: 1 }}>{done.includes(i) ? c.emoji : "?"}</div>
            <div className="display" style={{ fontSize: "2.2rem" }}>{done.includes(i) ? c.name : `Challenge ${i + 1}`}</div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
