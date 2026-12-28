import type {
  ChessTeams,
  FEN,
  GameFactions,
  GamePiece,
  PieceIDBySquare,
  Square,
} from "./chess-logic";
import { Chess as ChessEngine, Move as ChessEngineMove } from "chess.js";
import {
  pieceIDFromPieceIDOrState,
  pieceStateFromPieceID,
  teamMemberFromPieceID,
} from "./chess-utils.ts";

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
  pieceIDBySquare: PieceIDBySquare;
  squaresWithPiecesThatCanMove: Square[];
  selectedSquare?: Square | null;
  availableTargets?: Square[] | null; //where the selected piece can move
};

export type ChessAction =
  | { type: "move"; from: Square; to: Square }
  | { type: "select"; square: Square };

/**
 * The fields of a ChessState that can be derived from the rest of the state in the base implementation:
 */
export type ChessStateDerivedFields =
  | "fen"
  | "pieces"
  | "squaresWithPiecesThatCanMove"
  | "availableTargets";

type Action = { type: string };

export type ChessStateReducer<S extends ChessState = ChessState, A extends Action = ChessAction> = (
  state: S,
  action: A,
) => S;

export type ChessActionHandler<
  S extends ChessState = ChessState,
  A extends Action = ChessAction,
> = (state: S, action: A) => [Omit<S, ChessStateDerivedFields>, ChessEngine];

export type ChessStateReducerFactory = () => ChessStateReducer;

export function createChessStateReducer<
  C extends ChessGameConfig = ChessGameConfig,
  S extends ChessState = ChessState,
  A extends Action = ChessAction,
>(config: C, actionHandler: ChessActionHandler<S, A>): ChessStateReducer<S, A> {
  return (state, action) => {
    console.log("chessStateReducer()", action.type);

    const [newPartialState, chessEngine] = actionHandler(state, action);

    // Derive data from the partial state returned by the action handler:

    const possibleMoves = chessEngine.moves({ verbose: true });
    const pieces = gamePiecesFromChessEngine(
      chessEngine,
      config.teams,
      newPartialState.pieceIDBySquare,
    );
    const squaresWithPiecesThatCanMove = squaresWithPiecesThatCanMoveFromChessEngine(possibleMoves);
    const availableTargets = availableTargetsFromChessEngine(
      possibleMoves,
      newPartialState.selectedSquare ?? null,
    );

    return {
      // Data preserved after any action:
      ...state,
      ...newPartialState,
      // Data that could have been changed by the action handler:
      fen: chessEngine.fen(),
      pieceIDBySquare: newPartialState.pieceIDBySquare,
      selectedSquare: newPartialState.selectedSquare,
      // Derived fields:
      pieces,
      squaresWithPiecesThatCanMove,
      availableTargets,
    };
  };
}

export function gamePiecesFromChessEngine(
  chessEngine: ChessEngine,
  teams: ChessTeams,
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
        const { square, type, color } = boardItem;
        const pieceID = pieceIDBySquare[square];
        if (!pieceID) {
          throw new Error(`No piece ID found for square ${square}`);
        }
        const teamMember = teamMemberFromPieceID(teams, pieceID);
        const pieceState = pieceStateFromPieceID(pieceID, teamMember?.promotion);

        return {
          square,
          state: pieceState,
        };
      })
      .filter((pieceOrNull) => pieceOrNull !== null)
      // Always render the pieces in the same order:
      .sort((a, b) =>
        pieceIDFromPieceIDOrState(a.state).localeCompare(pieceIDFromPieceIDOrState(b.state)),
      )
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
  return possibleMoves.filter((move) => move.from === selectedSquare).map((move) => move.to);
}
