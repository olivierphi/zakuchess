import type { FC } from "react";
import { ChessBoard } from "./ChessBoard.tsx";
import { ChessStateProvider } from "../../react-contexts/chess-state-context.tsx";
import type {
  ChessGameConfig,
  ChessState,
  ChessStateReducer,
} from "../../business-logic/chess/chess-state.ts";

type BaseChessArenaProps = {
  gameConfig: ChessGameConfig;
  initialState: Readonly<ChessState>;
  chessStateReducer: ChessStateReducer;
};

export const BaseChessArena: FC<BaseChessArenaProps> = ({
  gameConfig,
  initialState,
  chessStateReducer,
}) => (
  <ChessStateProvider
    gameConfig={gameConfig}
    initialState={initialState}
    chessStateReducer={chessStateReducer}
  >
    <div className="chess-arena">
      <ChessBoard />
    </div>
  </ChessStateProvider>
);
