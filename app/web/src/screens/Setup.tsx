import { motion } from "framer-motion";
import { useState } from "react";
import { DEFAULT_PLAYERS, TEAM_NAME_SUGGESTIONS } from "../content";
import { Gobbles, Marquee } from "../components/ui";
import { go, setState, useStore } from "../store";
import { sfx } from "../sound";

export default function Setup() {
  const stored = useStore((s) => s.teams);
  const [names, setNames] = useState<[string, string]>([stored[0].name, stored[1].name]);
  const noneSaved = stored.every((t) => t.players.every((p) => !p.trim()));
  const [players, setPlayers] = useState<[string[], string[]]>(
    noneSaved ? [[...DEFAULT_PLAYERS[0]], [...DEFAULT_PLAYERS[1]]] : [[...stored[0].players], [...stored[1].players]],
  );

  const shuffle = (i: 0 | 1) => {
    const other = names[1 - i];
    const pool = TEAM_NAME_SUGGESTIONS.filter((n) => n !== other && n !== names[i]);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    setNames((n) => (i === 0 ? [pick, n[1]] : [n[0], pick]));
    sfx.pop();
  };

  const ready = names[0].trim() && names[1].trim();

  const start = () => {
    setState((s) => ({
      teams: [
        { ...s.teams[0], name: names[0].trim(), players: players[0].map((p) => p.trim()) },
        { ...s.teams[1], name: names[1].trim(), players: players[1].map((p) => p.trim()) },
      ],
    }));
    sfx.fanfare();
    go("home");
  };

  return (
    <div className="screen" style={{ alignItems: "center", gap: "1.6rem", overflowY: "auto" }}>
      <div className="row" style={{ gap: "2rem", marginTop: "1rem" }}>
        <Gobbles size={9} />
        <Marquee size={4.6}>THE FRIENDSGIVING GAMES</Marquee>
        <Gobbles size={9} mood="party" />
      </div>
      <h3 style={{ fontSize: "1.8rem", color: "var(--gold-light)" }}>Meet tonight's contestants</h3>

      <div className="row" style={{ gap: "2.4rem", alignItems: "stretch", width: "100%", maxWidth: "90rem" }}>
        {[0, 1].map((ti) => (
          <motion.div key={ti} className="panel grow" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 * ti }}
            style={{ borderColor: ti === 0 ? "var(--team1)" : "var(--team2)", borderWidth: "0.3rem" }}>
            <div className="display" style={{ fontSize: "1.6rem", color: ti === 0 ? "var(--team1)" : "var(--team2)", marginBottom: "0.6rem" }}>TEAM {ti + 1}</div>
            <div className="row">
              <input placeholder="Team name" value={names[ti]} style={{ fontSize: "1.8rem", fontWeight: 700 }}
                onChange={(e) => setNames((n) => (ti === 0 ? [e.target.value, n[1]] : [n[0], e.target.value]))} />
              <button className="btn small" title="Suggest a name" onClick={() => shuffle(ti as 0 | 1)}>🎲</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.7rem", marginTop: "1rem" }}>
              {players[ti].map((p, pi) => (
                <input key={pi} placeholder={`Player ${pi + 1}`} value={p}
                  onChange={(e) => setPlayers((all) => {
                    const next: [string[], string[]] = [[...all[0]], [...all[1]]];
                    next[ti][pi] = e.target.value;
                    return next;
                  })} />
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      <button className="btn big cran" disabled={!ready} onClick={start}>🦃 Let the games begin!</button>
      {!ready && <div className="hint">Enter both team names to start</div>}
    </div>
  );
}
