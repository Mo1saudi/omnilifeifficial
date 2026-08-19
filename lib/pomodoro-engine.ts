export type PomodoroPhase = "focus" | "short_break" | "long_break" | "complete";

export const FOCUS_MINUTES = 25;
export const SHORT_BREAK_MINUTES = 5;
export const LONG_BREAK_MINUTES = 15;

export type PomodoroState = { phase: PomodoroPhase; estimated: number; completed: number; secondsRemaining: number };

export function createPomodoroState(estimated = 1, completed = 0): PomodoroState {
  return { phase: completed >= estimated ? "complete" : "focus", estimated: Math.max(1, estimated), completed: Math.max(0, completed), secondsRemaining: FOCUS_MINUTES * 60 };
}

export function finishPomodoroPhase(state: PomodoroState): PomodoroState {
  if (state.phase === "focus") {
    const completed = state.completed + 1;
    if (completed >= state.estimated) return { ...state, completed, phase: "complete", secondsRemaining: 0 };
    const longBreak = completed % 4 === 0;
    return { ...state, completed, phase: longBreak ? "long_break" : "short_break", secondsRemaining: (longBreak ? LONG_BREAK_MINUTES : SHORT_BREAK_MINUTES) * 60 };
  }
  if (state.phase === "short_break" || state.phase === "long_break") return { ...state, phase: "focus", secondsRemaining: FOCUS_MINUTES * 60 };
  return state;
}

export function addPomodoroSession(state: PomodoroState): PomodoroState {
  const estimated = state.estimated + 1;
  return state.phase === "complete" ? { ...state, estimated, phase: "focus", secondsRemaining: FOCUS_MINUTES * 60 } : { ...state, estimated };
}

export function pomodoroProgressLabel(state: Pick<PomodoroState, "completed" | "estimated">) {
  return `${Math.min(state.completed, state.estimated)}/${state.estimated}`;
}
