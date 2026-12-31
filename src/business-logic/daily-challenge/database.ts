import { type ChessState, type ChessStateWithoutDerivedFields } from "../chess/chess-state.ts";
import { getFullChessStateFromOneWithoutDerivedFields } from "../chess/chess-state-utils.ts";

// TODO: get this from the database instead
export function getDefaultChessState(): Readonly<ChessState> {
  const defaultChessStateWithoutDerivedFields: ChessStateWithoutDerivedFields = {
    fen: "6k1/7p/1Q2P2p/4P3/qb2Nr2/1n3N1P/5PP1/5RK1 w - - 3 27",
    pieceIDBySquare: {
      g8: "k",
      h7: "p1",
      h6: "p2",
      e6: "P1",
      b6: "Q",
      e5: "P2",
      f4: "r1",
      e4: "N1",
      b4: "b1",
      a4: "q",
      h3: "P3",
      f3: "N2",
      b3: "n1",
      g2: "P4",
      f2: "P5",
      g1: "K",
      f1: "R1",
    },
    promotions: {},
  };

  return getFullChessStateFromOneWithoutDerivedFields(defaultChessStateWithoutDerivedFields);
}
