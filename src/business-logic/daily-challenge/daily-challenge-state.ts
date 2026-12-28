import type {
  ChessAction,
  ChessActionHandler,
  ChessState,
  ChessStateDerivedFields,
} from "../chess/chess-state.ts";
import { Chess as ChessEngine, Move as ChessEngineMove } from "chess.js";

export type DailyChallengeChessState = ChessState & {};
export type DailyChallengeChessAction = ChessAction & {};

export const dailyChallengeActionHandler: ChessActionHandler<
  DailyChallengeChessState,
  DailyChallengeChessAction
> = (
  state: DailyChallengeChessState,
  action: DailyChallengeChessAction,
): [Omit<DailyChallengeChessState, ChessStateDerivedFields>, ChessEngine] => {
  const chessEngine = new ChessEngine(state.fen);

  let selectedSquare = state.selectedSquare;
  let pieceIDBySquare = state.pieceIDBySquare;

  switch (action.type) {
    case "move":
      chessEngine.move({
        from: action.from,
        to: action.to,
      });
      pieceIDBySquare[action.to] = pieceIDBySquare[action.from];
      delete pieceIDBySquare[action.from];

      selectedSquare = undefined;
      break;

    case "select":
      selectedSquare = action.square;
      break;
  }

  return [
    {
      ...state,
      selectedSquare,
    },
    chessEngine,
  ];
};
