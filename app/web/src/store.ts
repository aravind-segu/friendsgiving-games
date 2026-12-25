import { useSyncExternalStore } from "react";
import { DEFAULT_PLAYERS } from "./content";

export type Team = { name: string; players: string[]; score: number };
export type GameId = "blur" | "password" | "close" | "reverse" | "gravy" | "feud" | "quests";
export type Screen = "setup" | "home" | GameId | "final";

export type State = {
  teams: [Team, Team];
  screen: Screen;
  played: GameId[];
  homeSnapshot: [number, number]; // scores the last time Home was shown
  muted: boolean;
  // per-game progress so leaving and coming back resumes
  blurIndex: number;
  passwordIndex: number;
  passwordResults: Record<number, 0 | 1 | -1>; // team index or -1 nobody
  passwordBonus: Record<number, boolean>; // one-clue bonus already given
  reverseIndex: number;
  precisionDone: number[];
  gravyDone: number[];
  feudDone: number[];
};

const KEY = "friendsgiving-games-v1";

const fresh = (): State => ({
  teams: [
    { name: "", players: [...DEFAULT_PLAYERS[0]], score: 0 },
    { name: "", players: [...DEFAULT_PLAYERS[1]], score: 0 },
  ],
  screen: "setup",
  played: [],
  homeSnapshot: [0, 0],
  muted: false,
  blurIndex: 0,
  passwordIndex: 0,
  passwordResults: {},
  passwordBonus: {},
  reverseIndex: 0,
  precisionDone: [],
  gravyDone: [],
  feudDone: [],
});

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...fresh(), ...JSON.parse(raw) };
  } catch {
    /* ignore corrupt state */
  }
  return fresh();
}

let state: State = load();
const listeners = new Set<() => void>();

export function getState() {
  return state;
}

export function setState(patch: Partial<State> | ((s: State) => Partial<State>)) {
  const p = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...p };
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => sel(state),
  );
}

export function addScore(team: 0 | 1, delta: number) {
  setState((s) => {
    const teams = s.teams.map((t, i) => (i === team ? { ...t, score: Math.max(0, t.score + delta) } : t)) as [Team, Team];
    return { teams };
  });
}

export function go(screen: Screen) {
  setState((s) => {
    const played =
      screen !== "home" && screen !== "setup" && screen !== "final" && !s.played.includes(screen)
        ? [...s.played, screen]
        : s.played;
    return { screen, played };
  });
}

export function resetAll() {
  const muted = state.muted;
  state = { ...fresh(), muted };
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}
