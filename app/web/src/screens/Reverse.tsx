import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { REVERSE_POINTS, REVERSE_QUIZ } from "../content";
import { AwardButtons, GameHeader, useKeys } from "../components/ui";
import GameIntro from "../components/GameIntro";
import { setState, useStore } from "../store";
import { sfx } from "../sound";

const RULES: [string, string][] = [
  ["📺", "The screen shows an ANSWER"],
  ["🗣️", "Your team shouts the QUESTION"],
  ["🎯", "Target: only one question works, so be specific"],
  ["🌀", "Any question: anything that fits counts, and the funniest gets a bonus point"],
  ["🏆", `${REVERSE_POINTS} points per correct question · ${REVERSE_QUIZ.length} rounds`],
];

export default function Reverse() {
  const index = useStore((s) => s.reverseIndex);
  const [intro, setIntro] = useState(true);
  if (intro)
    return <GameIntro title="Reverse Quiz" noun="question" index={index} rules={RULES}
      onStart={(fromTop) => { if (fromTop) setState({ reverseIndex: 0 }); setIntro(false); }} />;
  return <ReverseRound />;
}

function ReverseRound() {
  const index = useStore((s) => s.reverseIndex);
  const item = REVERSE_QUIZ[index];
  const [revealed, setRevealed] = useState(false);
  const [awarded, setAwarded] = useState(false);

  useEffect(() => {
    setRevealed(false);
    setAwarded(false);
  }, [index]);

  const reveal = () => {
    if (!revealed) {
      setRevealed(true);
      sfx.drumroll(0.8);
    }
  };
  const move = (d: number) => {
    const n = index + d;
    if (n >= 0 && n < REVERSE_QUIZ.length) {
      setState({ reverseIndex: n });
      sfx.flip();
    }
  };

  useKeys((e) => {
    if (e.key === "Enter") reveal();
    else if (e.key === "ArrowRight") move(1);
    else if (e.key === "ArrowLeft") move(-1);
  }, [index, revealed]);

  const parts = item.answer.split(" · ");

  return (
    <div className="screen" style={{ alignItems: "center" }}>
      <div style={{ width: "100%" }}>
        <GameHeader title="Reverse Quiz" sub={`${index + 1} of ${REVERSE_QUIZ.length}`}
          right={<span className="hint"><span className="kbd">Enter</span> reveal · <span className="kbd">→</span> next</span>} />
      </div>

      <div className="tag" style={{ fontSize: "1.4rem", marginBottom: "0.6rem" }}>
        {item.specific ? "🎯 Only one question works" : "🌀 Lots of questions work: funniest gets a bonus"}
      </div>
      <div className="display" style={{ fontSize: "2rem", opacity: 0.8 }}>THE ANSWER IS…</div>

      <AnimatePresence mode="wait">
        <motion.div key={index} initial={{ rotateX: -90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} exit={{ rotateX: 90, opacity: 0 }} transition={{ duration: 0.45 }}
          className="wood center" style={{ width: "100%", maxWidth: "110rem", flex: 1, maxHeight: "34rem", margin: "1rem 0", flexDirection: "column", gap: "0.6rem", padding: "2rem 3rem" }}>
          {parts.map((p, i) => (
            <motion.div key={i} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.12 }}
              className="display" style={{ fontSize: parts.length > 4 ? "3.6rem" : parts.length > 1 ? "4.6rem" : "9rem", color: "var(--gold-light)", textAlign: "center", lineHeight: 1.15,
                textShadow: "0 0.3rem 0 var(--cran-dark)" }}>
              {p}
            </motion.div>
          ))}
        </motion.div>
      </AnimatePresence>

      <div style={{ minHeight: "7rem", display: "flex", alignItems: "center" }}>
        <AnimatePresence>
          {revealed ? (
            <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", delay: 0.6 }}
              style={{ background: "var(--cream)", color: "var(--cran)", borderRadius: "1.2rem", border: "0.3rem solid var(--gold)", padding: "1rem 2.4rem",
                fontSize: "2.6rem", fontWeight: 700, textAlign: "center", maxWidth: "100rem" }}>
              ❓ {item.question}
            </motion.div>
          ) : (
            <button className="btn cran big" onClick={reveal}>Reveal the question</button>
          )}
        </AnimatePresence>
      </div>

      <div className="row" style={{ gap: "1.2rem", marginTop: "1rem" }}>
        <button className="btn ghost" disabled={index === 0} onClick={() => move(-1)}>← Prev</button>
        {awarded ? <span style={{ fontSize: "1.4rem" }}>✔ Awarded</span> : <AwardButtons points={REVERSE_POINTS} onAward={() => setAwarded(true)} />}
        <button className="btn big" disabled={index === REVERSE_QUIZ.length - 1} onClick={() => move(1)}>Next →</button>
      </div>
    </div>
  );
}
