import type {
  ChessTeams,
  FEN,
  GameFactions,
  GamePiece,
  PieceIDBySquare,
  PieceState,
  Square,
} from "./chess-logic";
import { Chess as ChessEngine, Move as ChessEngineMove } from "chess.js";
import { teamMemberFromPieceID } from "./chess-utils.ts";

export type ChessState = {
  // This won't change during the game, but our reducer needs it
  // for various operations:
  boardId: string;
  factions: GameFactions;
  teams: ChessTeams;
  // The rest *will* change during the game:
  fen: FEN;
  pieces: GamePiece[];
  pieceIDBySquare: PieceIDBySquare;
  squaresWithPiecesThatCanMove: Square[];
  selectedSquare?: Square | null;
  availableTargets?: Square[] | null; //where the selected piece can move
};

export type ChessAction =
  | { type: "move"; from: Square; to: Square }
  | { type: "select"; square: Square };

export function chessStateReducer(state: ChessState, action: ChessAction): ChessState {
  console.log("chessStateReducer()", action.type);

  const chessEngine = new ChessEngine(state.fen);
  const pieceIDBySquare = state.pieceIDBySquare;
  let selectedSquare = state.selectedSquare;

  switch (action.type) {
    case "move":
      break;
    case "select":
      selectedSquare = action.square;
      break;
  }

  const possibleMoves = chessEngine.moves({ verbose: true });
  const pieces = gamePiecesFromChessEngine(chessEngine, state.teams, pieceIDBySquare);
  const squaresWithPiecesThatCanMove = squaresWithPiecesThatCanMoveFromChessEngine(possibleMoves);
  const availableTargets = availableTargetsFromChessEngine(possibleMoves, selectedSquare ?? null);

  return {
    // Data preserved after any action:
    boardId: state.boardId,
    teams: state.teams,
    factions: state.factions,
    // Data that could have been changed by the action:
    fen: chessEngine.fen(),
    pieces,
    pieceIDBySquare,
    squaresWithPiecesThatCanMove,
    selectedSquare,
    availableTargets,
  };
}

export function gamePiecesFromChessEngine(
  chessEngine: ChessEngine,
  teams: ChessTeams,
  pieceIDBySquare: PieceIDBySquare,
): GamePiece[] {
  return chessEngine
    .board()
    .flat()
    .map((boardItem) => {
      if (boardItem === null) {
        return null;
      }
      const { square, type, color } = boardItem;
      const pieceID = pieceIDBySquare[square];
      if (!pieceID) {
        throw new Error(`No piece ID found for square ${square}`);
      }
      const teamMember = teamMemberFromPieceID(teams, pieceID);
      const pieceState = `${pieceID}${teamMember?.promotion ?? ""}` as PieceState;

      return {
        square,
        state: pieceState,
      };
    })
    .filter((pieceOrNull) => pieceOrNull !== null);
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
  return possibleMoves.filter((move) => move.from === selectedSquare).map((move) => move.to);
}
