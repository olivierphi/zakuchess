import type { FunctionalComponent as FC } from "preact";
import { type ChessGameConfig } from "../../business-logic/chess/chess-state.ts";
import { BaseChessArena } from "../chess/BaseChessArena.tsx";
import type { ChessTeams } from "../../business-logic/chess/chess-logic.ts";
import { createDailyChallengeGame } from "../../business-logic/daily-challenge/daily-challenge-logic.ts";
import { getDefaultChessState } from "../../business-logic/daily-challenge/database.ts";

type DailyChallengeChessArenaProps = {
  teams: ChessTeams;
};

const DAILY_CHALLENGE_DEFAULT_GAME_CONFIG: Omit<ChessGameConfig, "teams"> = {
  boardId: "daily-challenge",
  factions: { w: "humans", b: "undead" },
};

export const DailyChallengeChessArena: FC<DailyChallengeChessArenaProps> = ({ teams }) => {
  const gameConfig: ChessGameConfig = { ...DAILY_CHALLENGE_DEFAULT_GAME_CONFIG, teams };
  const initialState = getDefaultChessState();

  return (
    <BaseChessArena
      gameInitialiser={createDailyChallengeGame}
      gameConfig={gameConfig}
      gameInitialState={initialState}
    ></BaseChessArena>
  );
};
