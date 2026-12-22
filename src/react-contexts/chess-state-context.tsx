import { type ActionDispatch, createContext, type ReactNode, useReducer } from "react";
import {
  type ChessAction,
  type ChessState,
  chessStateReducer,
  gamePiecesFromChessEngine,
  squaresWithPiecesThatCanMoveFromChessEngine,
} from "../business-logic/chess/chess-state.ts";
import { Chess } from "chess.js";

export const ChessStateContext = createContext<ChessState>(getDefaultChessState());
export const ChessStateDispatchContext = createContext<ActionDispatch<[ChessAction]>>(
  // just a dummy dispatcher to prevent this context from being nullable:
  (_action: ChessAction) => {},
);

type ChessStateProviderProps = {
  children: ReactNode;
  initialState: ChessState;
};

export function ChessStateProvider({ children, initialState }: ChessStateProviderProps) {
  const [chessState, dispatch] = useReducer(chessStateReducer, initialState);

  const dispatchDebug = (action: ChessAction) => {
    console.log("ChessStateProvider dispatch", action);
    dispatch(action);
  };

  return (
    <ChessStateContext value={chessState}>
      <ChessStateDispatchContext value={dispatchDebug}>{children}</ChessStateDispatchContext>
    </ChessStateContext>
  );
}

export function getDefaultChessState(): Readonly<ChessState> {
  const defaultChessStateWithoutDerivedFields: Omit<
    ChessState,
    "pieces" | "squaresWithPiecesThatCanMove"
  > = {
    boardId: "main",
    factions: { w: "humans", b: "undead" },
    teams: {
      w: [
        { id: "P1", name: ["P1", "MacPawny"] },
        { id: "P2", name: ["P2", "MacPawny"] },
        { id: "P3", name: ["P3", "MacPawny"] },
        { id: "P4", name: ["P4", "MacPawny"] },
        { id: "P5", name: ["P5", "MacPawny"] },
        { id: "N1", name: ["N1", "MacKnighty"] },
        { id: "N2", name: ["N2", "MacKnighty"] },
        { id: "R1", name: ["R1", "MacRookie"] },
        { id: "Q", name: ["Q", "MacQueeny"] },
        { id: "K", name: ["K", "MacKingy"] },
      ],
      b: [
        { id: "p1" },
        { id: "p2" },
        { id: "n1" },
        { id: "b1" },
        { id: "r1" },
        { id: "q" },
        { id: "k" },
      ],
    },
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
  };

  let defaultChessStateEngine = new Chess(defaultChessStateWithoutDerivedFields.fen);
  let defaultChessStateEngineMoves = defaultChessStateEngine.moves({
    verbose: true,
  });

  return {
    ...defaultChessStateWithoutDerivedFields,
    pieces: gamePiecesFromChessEngine(
      defaultChessStateEngine,
      defaultChessStateWithoutDerivedFields.teams,
      defaultChessStateWithoutDerivedFields.pieceIDBySquare,
    ),
    squaresWithPiecesThatCanMove: squaresWithPiecesThatCanMoveFromChessEngine(
      defaultChessStateEngineMoves,
    ),
    availableTargets: null,
  };
}
