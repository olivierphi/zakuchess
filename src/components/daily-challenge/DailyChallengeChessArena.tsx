import type { FC } from "react";
import { Chess as ChessEngine } from "chess.js";
import {
  type ChessGameConfig,
  type ChessState,
  createChessStateReducer,
  gamePiecesFromChessEngine,
  squaresWithPiecesThatCanMoveFromChessEngine,
} from "../../business-logic/chess/chess-state.ts";
import { BaseChessArena } from "../chess/BaseChessArena.tsx";
import type { ChessTeams } from "../../business-logic/chess/chess-logic.ts";
import { dailyChallengeActionHandler } from "../../business-logic/daily-challenge/daily-challenge-state.ts";

type DailyChallengeChessArenaProps = {
  teams: ChessTeams;
};

const DAILY_CHALLENGE_DEFAULT_GAME_CONFIG: Omit<ChessGameConfig, "teams"> = {
  boardId: "daily-challenge",
  factions: { w: "humans", b: "undead" },
};

export const DailyChallengeChessArena: FC<DailyChallengeChessArenaProps> = ({ teams }) => {
  const gameConfig: ChessGameConfig = { ...DAILY_CHALLENGE_DEFAULT_GAME_CONFIG, teams };
  const initialState = getDefaultChessState(gameConfig);
  const chessStateReducer = createChessStateReducer(gameConfig, dailyChallengeActionHandler);

  return (
    <BaseChessArena
      gameConfig={gameConfig}
      initialState={initialState}
      chessStateReducer={chessStateReducer}
    ></BaseChessArena>
  );
};

// TODO: get this from the database instead
export function getDefaultChessState(gameConfig: ChessGameConfig): Readonly<ChessState> {
  const defaultChessStateWithoutDerivedFields: Omit<
    ChessState,
    "pieces" | "squaresWithPiecesThatCanMove"
  > = {
    fen: "6k1/7p/1Q2P2p/4P3/qb2Nr2/1n3N1P/5PP1/5RK1 w - - 3 27",
    pieceIDBySquare: {
      g8: "k",
      h7: "p1",
      h6: "p2",
      e6: "P1",
      b6: "Q",
      e5: "P2",
      f4: "r1",
      e4: "N1",
      b4: "b1",
      a4: "q",
      h3: "P3",
      f3: "N2",
      b3: "n1",
      g2: "P4",
      f2: "P5",
      g1: "K",
      f1: "R1",
    },
  };

  let defaultChessStateEngine = new ChessEngine(defaultChessStateWithoutDerivedFields.fen);
  let defaultChessStateEngineMoves = defaultChessStateEngine.moves({
    verbose: true,
  });

  return {
    ...defaultChessStateWithoutDerivedFields,
    pieces: gamePiecesFromChessEngine(
      defaultChessStateEngine,
      gameConfig.teams,
      defaultChessStateWithoutDerivedFields.pieceIDBySquare,
    ),
    squaresWithPiecesThatCanMove: squaresWithPiecesThatCanMoveFromChessEngine(
      defaultChessStateEngineMoves,
    ),
    availableTargets: null,
  };
}
