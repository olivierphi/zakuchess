// Let's start with "pure chess" logic:

export const FILE_NAMES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
export const RANK_NAMES = ["1", "2", "3", "4", "5", "6", "7", "8"] as const;
export const SQUARES: Readonly<ChessSquare[]> = FILE_NAMES.map((file) => {
  return RANK_NAMES.map((rank) => {
    return `${file}${rank}` as ChessSquare;
  });
}).flat();

export type Square = (typeof SQUARES)[number];

export type ChessFile = (typeof FILE_NAMES)[number];
export type ChessRank = (typeof RANK_NAMES)[number];
export type ChessSquare = `${ChessFile}${ChessRank}`;

export type FEN = string;

export type PlayerSide = "w" | "b";
// The 6 kinds of pieces in chess:
export type PieceSymbol = "p" | "n" | "b" | "r" | "q" | "k";
export type PieceName = "pawn" | "knight" | "bishop" | "rook" | "queen" | "king";

// prettier-ignore
export type PieceOnBoard =
  // The same 6 kinds of pieces, but on the board
  // this time - so they now have a colour. 
  // Uppercase for "white" pieces, lowercase for "black" ones.
  // ----- "w" player side:
  | "P" | "N" | "B" | "R" | "Q" | "K"
  // ----- "b" player side:
  | "p" | "n" | "b" | "r" | "q" | "k";
// prettier-ignore
export type PieceRole =
  // 8 pawns:
  | "p1" | "p2" | "p3" | "p4" | "p5" | "p6" | "p7" | "p8"
  // 8 pieces:
  | "r1" | "n1" | "b1" | "q" | "k" | "b2" | "n2" | "r2";
export type PieceIDIndex = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
// prettier-ignore
export type PieceID =
  // --- 8 pawns, "w" player side:
  | "P1" | "P2" | "P3" | "P4" | "P5" | "P6" | "P7" | "P8"
  // Same, "b" player side:
  | "p1" | "p2" | "p3" | "p4" | "p5" | "p6" | "p7" | "p8"
  // --- 8 pieces, "w" player side:
  | "N1" | "N2" | "B1" | "B2" | "R1" |  "R2" | "Q" |  "K"
  // Same, "b" player side:
  | "n1" | "n2" | "b1" | "b2" | "r1" |  "r2" | "q" |  "k";
export type Promotion = Exclude<PieceSymbol, "p" | "k">; //can't promote to Pawn or King

export type GameEndReason =
  | "checkmate"
  | "stalemate"
  | "insufficient_material"
  // | "seventyfive_moves" // not managed by Chess.js?
  | "threefold_repetition"
  // | "fivefold_repetition" // not managed by Chess.js?
  | "fifty_moves";

// Ok, now our "Zakuchess" logic on top of this:

export type BoardOrientation = "1-to-8" | "8-to-1";

export type GameFactions = Record<PlayerSide, Faction>;

export type Faction = "humans" | "undead"; // more to come?

export type GamePiece = { square: ChessSquare; pieceID: PieceID };

export type PieceIDBySquare = Partial<Record<ChessSquare, PieceID>>;

export type UserPrefsGameSpeed = "NORMAL" | "FAST";
export type UserPrefsBoardTexture = "ABSTRACT" | "PLAIN";

export type TeamMember = {
  id: PieceID;
  name?: [string, string];
  faction?: Faction; //only if this team mber has a different faction from its team's one
};

export type ChessTeams = Record<PlayerSide, TeamMember[]>;

export type TeamMembersByIDBySide = Record<PlayerSide, Partial<Record<PieceRole, TeamMember>>>;

// Keys are the starting square of each moved piece, values are the ending square.
// `null` is used when the piece on that Square was captured.
export type ChessMoveChanges = Partial<Record<ChessSquare, ChessSquare | null>>;

export type GameOverDescription = {
  winner: PlayerSide | null;
  reason: GameEndReason;
};

export type ChessMoveResult = {
  fen: FEN;
  changes: ChessMoveChanges;
  isCapture: boolean;
  isCastling: boolean;
  promotion: Promotion | null;
  gameOver: GameOverDescription | null;
};
