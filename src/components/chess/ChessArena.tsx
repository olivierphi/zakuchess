import type { FC } from "react";
import { ChessBoard } from "./ChessBoard.tsx";
import {
  ChessStateProvider,
  getDefaultChessState,
} from "../../react-contexts/chess-state-context.tsx";

export const ChessArena: FC = () => (
  <ChessStateProvider initialState={getDefaultChessState()}>
    <div className="chess-arena">
      <ChessBoard />
    </div>
  </ChessStateProvider>
);
