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
    square: Square;
    /**
     * ⚠️ The given `text` is displayed using `dangerouslySetInnerHTML`,
     * so we have to make sure that we never pass unsanitised user input here!
     */
    text: string;
    characterToDisplay?: PieceID | null;
    duration?: number | null; //duration in seconds
  } | null;
};

export type ChessStateWithoutDerivedFields = Omit<
  ChessState,
  "pieces" | "squaresWithPiecesThatCanMove" | "availableTargets"
>;
