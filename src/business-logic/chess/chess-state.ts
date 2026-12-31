import type {
  ChessTeams,
  FEN,
  GameFactions,
  GamePiece,
  PieceID,
  PieceIDBySquare,
  Promotion,
  Square,
} from "./chess-logic";
import { Chess as ChessEngine, Move as ChessEngineMove } from "chess.js";

export type ChessGameConfig = {
  // Parts of a game that don't vary throughout the game
  boardId: string;
  factions: GameFactions;
  teams: ChessTeams;
};

export type ChessState = {
  // The rest *will* change during the game:
  fen: FEN;
  pieces: GamePiece[];
  promotions: Partial<Record<PieceID, Promotion>>;
  pieceIDBySquare: PieceIDBySquare;
  squaresWithPiecesThatCanMove: Square[];
  selectedSquare?: Square | null;
  availableTargets?: Square[] | null; //where the selected piece can move
  speech?: {
    // A character is saying something
    /**
     * ⚠️ The given `text` here is displayed using `dangerouslySetInnerHTML`,
     * so we have to make sure that we never pass unsanitised user input here.
     */
    square: Square;
    text: string;
    characterToDisplay?: PieceID | null;
    duration?: number | null; //duration in seconds
  } | null;
};

export type ChessStateWithoutDerivedFields = Omit<
  ChessState,
  "pieces" | "squaresWithPiecesThatCanMove" | "availableTargets"
>;

//
// export type Action = {
//   type: string;
//   [parameter: string]: any;
// };
//
// export type ChessAction = // these are also Actions
//   { type: "move"; from: Square; to: Square } | { type: "select"; square: Square };
//
// /**
//  * The fields of a ChessState that can be derived from the rest of the state in the base implementation:
//  */
// export type ChessStateDerivedFields =
//   | "fen"
//   | "pieces"
//   | "squaresWithPiecesThatCanMove"
//   | "availableTargets";
//
// export type ChessStateReducer<S extends ChessState, A extends ChessAction> = (
//   state: S,
//   action: A,
// ) => S;
//
// export type ChessActionHandler<S extends ChessState, A extends ChessAction> = (
//   state: S,
//   action: A,
// ) => [Omit<S, ChessStateDerivedFields>, ChessEngine];
//
// export function createChessStateReducer<
//   C extends ChessGameConfig,
//   S extends ChessState,
//   A extends ChessAction,
// >(_config: C, actionHandler: ChessActionHandler<S, A>): ChessStateReducer<S, A> {
//   return (state, action) => {
//     console.log("chessStateReducer()", action.type);
//
//     const [newPartialState, chessEngine] = actionHandler(state, action);
//
//     // Derive data from the partial state returned by the action handler:
//
//     const possibleMoves = chessEngine.moves({ verbose: true });
//     const pieces = gamePiecesFromChessEngine(chessEngine, newPartialState.pieceIDBySquare);
//     const squaresWithPiecesThatCanMove = squaresWithPiecesThatCanMoveFromChessEngine(possibleMoves);
//     const availableTargets = availableTargetsFromChessEngine(
//       possibleMoves,
//       newPartialState.selectedSquare ?? null,
//     );
//
//     return {
//       // Data preserved after any action:
//       ...state,
//       ...newPartialState,
//       // Data that could have been changed by the action handler:
//       fen: chessEngine.fen(),
//       pieceIDBySquare: newPartialState.pieceIDBySquare,
//       selectedSquare: newPartialState.selectedSquare,
//       // Derived fields:
//       pieces,
//       squaresWithPiecesThatCanMove,
//       availableTargets,
//     };
//   };
// }

export function gamePiecesFromChessEngine(
  chessEngine: ChessEngine,
  pieceIDBySquare: PieceIDBySquare,
): GamePiece[] {
  return (
    chessEngine
      .board()
      .flat()
      .map((boardItem) => {
        if (boardItem === null) {
          return null;
        }
        const { square } = boardItem;
        const pieceID = pieceIDBySquare[square];
        if (!pieceID) {
          throw new Error(`No piece ID found for square ${square}`);
        }

        return {
          square,
          pieceID,
        };
      })
      .filter((pieceOrNull) => pieceOrNull !== null)
      // Always render the pieces in the same order:
      .sort((a, b) => a?.pieceID.localeCompare(b?.pieceID))
  );
}

export function squaresWithPiecesThatCanMoveFromChessEngine(
  possibleMoves: ChessEngineMove[],
): Square[] {
  return possibleMoves.map((move) => move.from);
}

export function availableTargetsFromChessEngine(
  possibleMoves: ChessEngineMove[],
  selectedSquare: Square | null,
): Square[] | null {
  if (!selectedSquare) {
    return null;
  }
  const possibleMoveTargetSquares = possibleMoves
    .filter((move) => move.from === selectedSquare)
    .map((move) => move.to);
  // Let's de-duplicate these squares, and sort them so that the result is deterministic:
  return Array.from(new Set(possibleMoveTargetSquares)).toSorted();
}
