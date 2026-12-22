import type {
  BoardOrientation,
  Square,
  PieceRole,
  PlayerSide,
  PieceSymbol,
  PieceName,
  ChessFile,
  ChessRank,
  PieceID,
  ChessTeams,
  PieceState,
  PieceOnBoard,
  TeamMember,
} from "./chess-logic.ts";

export function fileAndRankFromSquare(square: Square): [ChessFile, ChessRank] {
  return [square[0] as ChessFile, square[1] as ChessRank];
}

export function pieceNameFromPieceSymbol(pieceType: PieceSymbol): PieceName {
  const pieceTypeToName: Record<PieceSymbol, PieceName> = {
    p: "pawn",
    n: "knight",
    b: "bishop",
    r: "rook",
    q: "queen",
    k: "king",
  };
  return pieceTypeToName[pieceType];
}

// Starting from here some of the utility functions that
// accept a PieceID also accept a PieceState (which is just the
// concatenation of a PieceID and an optional promotion).
// Their suffix should therefore be "PieceIDOrPieceState" but let's
// keep their name short, and use "PieceID" only: their TS signature tells
// us when they also accept a PieceState.

export function teamMemberFromPieceID(
  chessTeams: ChessTeams,
  pieceID: PieceID | PieceState,
): TeamMember | null {
  const playerSide = playerSideFromPieceID(pieceID);
  return chessTeams[playerSide].find((teamMember) => teamMember.id === pieceID) ?? null;
}

export function playerSideFromPieceID(pieceID: PieceID | PieceState): PlayerSide {
  const firstLetter = pieceID.charAt(0);
  return firstLetter.toLowerCase() === firstLetter ? "b" : "w";
}

export function pieceRoleFromPieceID(pieceID: PieceID | PieceState): PieceRole {
  pieceID = pieceIDFromPieceIDOrState(pieceID);
  return pieceID.toLowerCase() as PieceRole;
}

export function pieceOnBoardPieceID(pieceID: PieceID | PieceState): PieceOnBoard {
  return pieceID.charAt(0) as PieceOnBoard;
}

export function pieceSymbolFromPieceRole(pieceRole: PieceRole): PieceSymbol {
  return pieceRole.charAt(0).toLowerCase() as PieceSymbol;
}

const PIECE_IDS_WITHOUT_NUMBER: Readonly<PieceOnBoard[]> = ["Q", "q", "K", "k"] as const; //only queens and kings don't have a number

export function pieceIDFromPieceIDOrState(pieceState: PieceState | PieceID): PieceID {
  // A PieceState is just PieceID + an optional promotion
  const pieceOnBoard = pieceOnBoardPieceID(pieceState);
  return (
    PIECE_IDS_WITHOUT_NUMBER.includes(pieceOnBoard) ? pieceOnBoard : pieceState.slice(0, 2)
  ) as PieceID;
}

export function pieceShouldFaceLeft(
  boardOrientation: BoardOrientation,
  playerSide: PlayerSide,
): boolean {
  if (boardOrientation === "1-to-8") {
    return playerSide === "b";
  } else {
    return playerSide === "w";
  }
}
