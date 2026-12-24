import type { Session } from "../types.ts";

export const stageLabels = ["Przygotowanie", "Inicjatywa", "Walka", "Podsumowanie"] as const;
export type Stage = 0 | 1 | 2 | 3;

export function encounterView(session: Pick<Session, "phase" | "turnsStarted">, selected: Stage | null) {
  const stage: Stage = session.phase === "ended" ? 3 : session.phase === "fight" ? (session.turnsStarted ? 2 : 1) : 0;
  const view = selected ?? stage;
  return {
    stage, view,
    preparing: view === 0 && stage !== 3,
    initiativeEditor: view === 1 && stage !== 3,
    board: view === stage && (stage === 2 || stage === 3),
    combat: view === 2 && stage === 2,
  };
}
