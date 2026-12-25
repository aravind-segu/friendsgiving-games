import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { HelpOverlay, ScoreBar, useKeys } from "./components/ui";
import { addScore, go, setState, useStore } from "./store";
import Setup from "./screens/Setup";
import Home from "./screens/Home";
import Blur from "./screens/Blur";
import Password from "./screens/Password";
import CloseEnough from "./screens/CloseEnough";
import Reverse from "./screens/Reverse";
import HoldMyGravy from "./screens/HoldMyGravy";
import Feud from "./screens/Feud";
import SideQuests from "./screens/SideQuests";
import Final from "./screens/Final";

const SCREENS = { setup: Setup, home: Home, blur: Blur, password: Password, close: CloseEnough, reverse: Reverse, gravy: HoldMyGravy, feud: Feud, quests: SideQuests, final: Final };

export default function App() {
  const screen = useStore((s) => s.screen);
  const muted = useStore((s) => s.muted);
  const [help, setHelp] = useState(false);
  const Current = SCREENS[screen];
  const showBar = screen !== "setup" && screen !== "home" && screen !== "final";

  useKeys((e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === "?") setHelp((h) => !h);
    else if (k === "escape") setHelp(false);
    else if (screen === "setup") return;
    else if (k === "h") go("home");
    else if (k === "m") setState((s) => ({ muted: !s.muted }));
    else if (k === "f") {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen();
    } else if (k === "q") addScore(0, 1);
    else if (k === "w") addScore(0, -1);
    else if (k === "o") addScore(1, 1);
    else if (k === "p") addScore(1, -1);
  }, [screen]);

  return (
    <div className="app">
      <AnimatePresence mode="wait">
        <motion.div key={screen} className="screen" style={{ padding: 0 }}
          initial={{ opacity: 0, scale: 0.98, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: 0.3 }}>
          <Current />
        </motion.div>
      </AnimatePresence>
      {showBar && <ScoreBar />}
      <button onClick={() => setState((s) => ({ muted: !s.muted }))} title="Mute (M)"
        style={{ position: "fixed", top: "0.8rem", right: "0.8rem", background: "rgba(0,0,0,.3)", color: "var(--cream)", borderRadius: "50%", width: "2.6rem", height: "2.6rem", fontSize: "1.3rem", zIndex: 40 }}>
        {muted ? "🔇" : "🔊"}
      </button>
      {help && <HelpOverlay onClose={() => setHelp(false)} />}
    </div>
  );
}
