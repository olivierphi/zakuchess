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
  PieceOnBoard,
  TeamMember,
} from "./chess-logic.ts";

type MoveString = `${Square}${Square}`;
type CastlingPossibleTo = "g1" | "c1" | "g8" | "c8";
const CASTLING_KING_MOVES: MoveString[] = [
  // (king's previous square, king's new square) tuples:
  "e1g1",
  "e1c1",
  "e8g8",
  "e8c8",
];

const CASTLING_ROOK_MOVE: Record<CastlingPossibleTo, [Square, Square]> = {
  // {king new square -> (rook previous square, rook new square)} dict:
  g1: ["h1", "f1"],
  c1: ["a1", "d1"],
  g8: ["h8", "f8"],
  c8: ["a8", "d8"],
};

const EN_PASSANT_CAPTURED_PIECES_RANK_CONVERSION: Partial<Record<ChessRank, ChessRank>> = {
  // if a pawn was captured by en passant targeting a6, its position on the board
  // before at the moment it's been captured was a5:
  "6": "5",
  // same for the other side of the board:
  "3": "4",
};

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

export function teamMemberFromPieceID(chessTeams: ChessTeams, pieceID: PieceID): TeamMember | null {
  const playerSide = playerSideFromPieceID(pieceID);
  return chessTeams[playerSide].find((teamMember) => teamMember.id === pieceID) ?? null;
}

export function playerSideFromPieceID(pieceID: PieceID): PlayerSide {
  const firstLetter = pieceID.charAt(0);
  return firstLetter.toLowerCase() === firstLetter ? "b" : "w";
}

export function pieceRoleFromPieceID(pieceID: PieceID): PieceRole {
  return pieceID.toLowerCase() as PieceRole;
}

export function pieceSymbolFrommPieceID(pieceID: PieceID): PieceSymbol {
  return pieceID.charAt(0).toLowerCase() as PieceSymbol;
}

export function pieceOnBoardPieceID(pieceID: PieceID): PieceOnBoard {
  return pieceID.charAt(0) as PieceOnBoard;
}

export function pieceSymbolFromPieceRole(pieceRole: PieceRole): PieceSymbol {
  return pieceRole.charAt(0) as PieceSymbol;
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

export function getRookPositionAfterCastling(kingMove: [Square, Square]): [Square, Square] {
  const [from, to] = kingMove;
  const moveString: MoveString = `${from}${to}`;
  if (!CASTLING_KING_MOVES.includes(moveString)) {
    throw new Error(`Invalid castling move '${moveString}'`);
  }
  return CASTLING_ROOK_MOVE[to as CastlingPossibleTo];
}

export function getPawnCapturedByEnPassantPreviousSquare(to: Square): Square {
  const [toSquareFile, toSquareRank] = fileAndRankFromSquare(to);
  const pawnOriginalRank = EN_PASSANT_CAPTURED_PIECES_RANK_CONVERSION[toSquareRank];
  if (pawnOriginalRank === undefined) {
    throw new Error(`Invalid en passant move to '${to}'`);
  }
  return `${toSquareFile}${pawnOriginalRank}`;
}
