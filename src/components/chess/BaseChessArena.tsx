import { type FunctionComponent as FC, type ComponentChild as ReactNode } from "preact";
import { useState } from "preact/hooks";
import { ChessBoard } from "./ChessBoard.tsx";
import type { ChessGameConfig, ChessState } from "../../business-logic/chess/chess-state.ts";
import {
  ChessGameConfigContext,
  GameContext,
  type GameContextValue,
} from "../../react-contexts/chess-game-context.ts";

export type GameInitialiser = (
  gameConfig: ChessGameConfig,
  gameInitialState: ChessState,
) => GameContextValue;

type BaseChessArenaProps = {
  children?: ReactNode;
  gameInitialiser: GameInitialiser;
  gameConfig: ChessGameConfig;
  gameInitialState: ChessState;
};

export const BaseChessArena: FC<BaseChessArenaProps> = ({
  children,
  gameInitialiser,
  gameConfig,
  gameInitialState,
}) => {
  const [game] = useState(gameInitialiser.bind(null, gameConfig, gameInitialState));

  return (
    <ChessGameConfigContext value={gameConfig}>
      <GameContext value={game}>
        <div className="chess-arena">
          {children}
          <ChessBoard />
        </div>
      </GameContext>
    </ChessGameConfigContext>
  );
};
