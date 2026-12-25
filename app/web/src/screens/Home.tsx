import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Confirm, CountUp, Gobbles, Marquee } from "../components/ui";
import { FEUD_ENABLED } from "../content";
import { GameId, getState, go, resetAll, setState, useStore } from "../store";
import { sfx } from "../sound";

const ALL_TILES: { id: GameId; emoji: string; name: string; blurb: string }[] = [
  { id: "blur", emoji: "🖼️", name: "Blurry Reveal", blurb: "Guess it before it's clear" },
  { id: "password", emoji: "🔐", name: "Password", blurb: "One-word clues only" },
  { id: "close", emoji: "🎯", name: "Close Enough", blurb: "6 mystery precision tests" },
  { id: "reverse", emoji: "❓", name: "Reverse Quiz", blurb: "Here's the answer. What's the question?" },
  { id: "gravy", emoji: "🤸", name: "Hold My Gravy", blurb: "Physical challenges" },
  { id: "feud", emoji: "📋", name: "Feud", blurb: "Survey (and trivia) says…" },
  { id: "quests", emoji: "🗺️", name: "Side Quest Points", blurb: "Cash in the day's missions" },
];
const TILES = ALL_TILES.filter((t) => FEUD_ENABLED || t.id !== "feud");

export default function Home() {
  const teams = useStore((s) => s.teams);
  const played = useStore((s) => s.played);
  // Scores the last time Home was shown -> animate from there and show the change
  const snap = useRef(getState().homeSnapshot).current;
  const [confirmDone, setConfirmDone] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setState({ homeSnapshot: [teams[0].score, teams[1].score] });
    if (teams[0].score !== snap[0] || teams[1].score !== snap[1]) sfx.ding();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const leader = teams[0].score === teams[1].score ? -1 : teams[0].score > teams[1].score ? 0 : 1;

  return (
    <div className="screen" style={{ gap: "1.2rem" }}>
      <div className="row" style={{ justifyContent: "center", gap: "1.6rem" }}>
        <Gobbles size={6.5} />
        <Marquee size={3.4}>THE FRIENDSGIVING GAMES</Marquee>
        <Gobbles size={6.5} mood="party" />
      </div>

      {/* Podiums */}
      <div className="row" style={{ gap: "2rem", justifyContent: "center", alignItems: "flex-end" }}>
        {teams.map((t, i) => {
          const delta = t.score - snap[i];
          return (
            <motion.div key={i} className="wood" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 * i }}
              style={{ width: "34rem", padding: "1rem 1.6rem", textAlign: "center", position: "relative",
                borderColor: i === 0 ? "var(--team1)" : "var(--team2)" }}>
              {leader === i && <div style={{ position: "absolute", top: "-2.2rem", left: "50%", transform: "translateX(-50%)", fontSize: "2.6rem" }}>👑</div>}
              <div className="display" style={{ fontSize: "1.9rem", color: i === 0 ? "#ffb27a" : "#8be0d9", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.name}</div>
              <div className="display" style={{ fontSize: "5.4rem", color: "var(--gold-light)", lineHeight: 1.1, textShadow: "0 0.3rem 0 rgba(0,0,0,.4)" }}>
                <CountUp from={snap[i]} value={t.score} duration={1.6} />
              </div>
              <AnimatePresence>
                {delta !== 0 && (
                  <motion.div initial={{ opacity: 0, y: 10, scale: 0.6 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.4, type: "spring" }}
                    style={{ position: "absolute", right: "1.2rem", top: "1rem", fontSize: "1.8rem", fontWeight: 700,
                      color: delta > 0 ? "var(--good)" : "var(--bad)", background: "rgba(0,0,0,.35)", padding: "0.1rem 0.8rem", borderRadius: "999px" }}>
                    {delta > 0 ? `+${delta}` : delta}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Game tiles */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1.2rem", flex: 1, minHeight: 0 }}>
        {TILES.map((tile, i) => {
          const done = played.includes(tile.id);
          return (
            <motion.button key={tile.id} className="wood" onClick={() => { sfx.pop(); go(tile.id); }}
              initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.2 + i * 0.05 }}
              whileHover={{ scale: 1.04, boxShadow: "0 0 2.4rem rgba(255,217,122,.6)" }} whileTap={{ scale: 0.97 }}
              style={{ color: "var(--cream)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0.3rem", position: "relative", padding: "0.8rem" }}>
              <div style={{ fontSize: "3.6rem" }}>{tile.emoji}</div>
              <div className="display" style={{ fontSize: "1.9rem", color: "var(--gold-light)" }}>{tile.name}</div>
              <div style={{ fontSize: "1.1rem", opacity: 0.8 }}>{tile.blurb}</div>
              {done && (
                <div style={{ position: "absolute", top: "0.8rem", right: "-0.6rem", transform: "rotate(12deg)", background: "var(--cran)", border: "0.18rem solid var(--gold)",
                  padding: "0.15rem 0.8rem", borderRadius: "0.5rem", fontWeight: 700, fontSize: "1rem" }}>✔ PLAYED</div>
              )}
            </motion.button>
          );
        })}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center" }}>
        <span className="hint">Press <span className="kbd">?</span> for host controls</span>
        <motion.button className="btn cran big" onClick={() => setConfirmDone(true)} whileHover={{ scale: 1.05 }}
          style={{ boxShadow: "0 0.35rem 0 var(--cran-dark), 0 0 2rem rgba(242,179,61,.45)", border: "0.2rem solid var(--gold)" }}>
          🏁 DONE: Final reveal
        </motion.button>
        <div className="row" style={{ justifySelf: "end" }}>
          <button className="btn ghost small" onClick={() => go("setup")}>✏️ Edit teams</button>
          <button className="btn ghost small" onClick={() => setConfirmReset(true)}>🔄 New game</button>
        </div>
      </div>

      {confirmDone && <Confirm text="End the show? 🦃" yes="🏁 Final reveal" onNo={() => setConfirmDone(false)} onYes={() => go("final")} />}
      {confirmReset && <Confirm text="Wipe all scores & names?" yes="Yes, reset" onNo={() => setConfirmReset(false)} onYes={() => { resetAll(); }} />}
    </div>
  );
}
