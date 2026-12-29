import type {
  ChessAction,
  ChessActionHandler,
  ChessState,
  ChessStateDerivedFields,
} from "../chess/chess-state.ts";
import { Chess as ChessEngine } from "chess.js";
import type { Promotion } from "../chess/chess-logic.ts";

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
      const move = chessEngine
        .moves({ square: action.from, verbose: true })
        .find((value) => value.to === action.to);
      if (!move) {
        console.warn(`Invalid move ${action.from}->${action.to}`);
        return [state, chessEngine];
      }
      const isPromotion = move.isPromotion();
      // In "daily challenge" mode we always promote to Queen:
      const promotion: Promotion | null = isPromotion ? "q" : null;

      chessEngine.move({
        from: action.from,
        to: action.to,
        promotion: promotion ?? undefined,
      });
      // Keep our `pieceIDBySquare` up to date:
      const movedPieceID = pieceIDBySquare[action.from]!;
      pieceIDBySquare[action.to] = movedPieceID;
      delete pieceIDBySquare[action.from];

      if (promotion) {
        state.promotions[movedPieceID] = promotion;
      }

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
