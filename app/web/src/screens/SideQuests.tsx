import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { GameHeader, leafConfetti } from "../components/ui";
import { addScore, useStore } from "../store";
import { sfx } from "../sound";

export default function SideQuests() {
  const teams = useStore((s) => s.teams);
  const [pts, setPts] = useState<string[][]>([Array(6).fill(""), Array(6).fill("")]);
  const [flash, setFlash] = useState<[number, number] | null>(null);

  const total = (ti: number) => pts[ti].reduce((s, v) => s + (Number(v) || 0), 0);
  const t0 = total(0), t1 = total(1);

  const submit = () => {
    if (t0 === 0 && t1 === 0) return;
    if (t0) addScore(0, t0);
    if (t1) addScore(1, t1);
    setFlash([t0, t1]);
    sfx.fanfare();
    leafConfetti(true);
    setPts([Array(6).fill(""), Array(6).fill("")]);
    setTimeout(() => setFlash(null), 2600);
  };

  return (
    <div className="screen">
      <GameHeader title="Side Quest Points" sub="Go around the room and enter each person's points" />
      <div className="row" style={{ gap: "2.4rem", alignItems: "stretch", justifyContent: "center", flex: 1, minHeight: 0, padding: "0.6rem 0" }}>
        {[0, 1].map((ti) => (
          <div key={ti} className="panel" style={{ width: "42rem", display: "flex", flexDirection: "column", gap: "0.7rem", borderColor: ti === 0 ? "var(--team1)" : "var(--team2)", borderWidth: "0.3rem" }}>
            <div className="display" style={{ fontSize: "2.2rem", color: ti === 0 ? "#ffb27a" : "#8be0d9", textAlign: "center" }}>{teams[ti].name}</div>
            {teams[ti].players.map((p, pi) => (
              <div key={pi} className="row">
                <div className="grow" style={{ fontSize: "1.8rem", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p || `Player ${pi + 1}`}</div>
                <input type="number" inputMode="numeric" placeholder="0" value={pts[ti][pi]} style={{ width: "9rem", fontSize: "2rem", textAlign: "center" }}
                  onChange={(e) => setPts((all) => all.map((row, r) => (r === ti ? row.map((x, k) => (k === pi ? e.target.value : x)) : row)))} />
              </div>
            ))}
            <div className="grow" />
            <div className="row" style={{ borderTop: "0.15rem solid rgba(255,244,224,.3)", paddingTop: "0.7rem" }}>
              <div className="display grow" style={{ fontSize: "1.8rem" }}>TOTAL</div>
              <div className="display" style={{ fontSize: "3rem", color: "var(--gold-light)" }}>{ti === 0 ? t0 : t1}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="center" style={{ marginTop: "0.8rem" }}>
        <button className="btn big cran" disabled={t0 === 0 && t1 === 0} onClick={submit}>✅ Submit points</button>
      </div>

      <AnimatePresence>
        {flash && (
          <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFlash(null)}>
            <div className="row" style={{ gap: "4rem" }}>
              {flash.map((v, ti) => (
                <motion.div key={ti} initial={{ y: 80, scale: 0.4 }} animate={{ y: 0, scale: 1 }} transition={{ type: "spring", delay: ti * 0.15 }} className="wood" style={{ padding: "2rem 3rem", textAlign: "center" }}>
                  <div className="display" style={{ fontSize: "2.2rem", color: ti === 0 ? "#ffb27a" : "#8be0d9" }}>{teams[ti].name}</div>
                  <div className="display" style={{ fontSize: "7rem", color: "var(--gold-light)" }}>+{v}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
