import { Chess as ChessEngine, Move as ChessEngineMove } from "chess.js";
import type { GamePiece, PieceIDBySquare, Square } from "./chess-logic.ts";
import type { ChessState, ChessStateWithoutDerivedFields } from "./chess-state.ts";

export function getFullChessStateFromOneWithoutDerivedFields(
  chessStateWithoutDerivedFields: ChessStateWithoutDerivedFields,
): ChessState {
  const chessEngine = new ChessEngine(chessStateWithoutDerivedFields.fen);

  const moves = chessEngine.moves({
    verbose: true,
  });

  return {
    ...chessStateWithoutDerivedFields,
    pieces: gamePiecesFromChessEngine(chessEngine, chessStateWithoutDerivedFields.pieceIDBySquare),
    squaresWithPiecesThatCanMove: squaresWithPiecesThatCanMoveFromChessEngine(moves),
    availableTargets: null,
  };
}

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
