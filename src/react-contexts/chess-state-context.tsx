import { type ActionDispatch, createContext, type FC, type ReactNode, useReducer } from "react";
import {
  type ChessAction,
  type ChessGameConfig,
  type ChessState,
  type ChessStateReducer,
} from "../business-logic/chess/chess-state.ts";

export const ChessGameConfigContext = createContext<ChessGameConfig | undefined>(undefined);
export const ChessStateContext = createContext<ChessState | undefined>(undefined);
export const ChessStateDispatchContext = createContext<ActionDispatch<[ChessAction]>>(
  // just a dummy dispatcher to prevent this context from being nullable:
  (_action: ChessAction) => {},
);

type ChessStateProviderProps = {
  children: ReactNode;
  gameConfig: ChessGameConfig;
  initialState: ChessState;
  chessStateReducer: ChessStateReducer;
};

export const ChessStateProvider: FC<ChessStateProviderProps> = ({
  children,
  gameConfig,
  initialState,
  chessStateReducer,
}: ChessStateProviderProps) => {
  const [chessState, dispatch] = useReducer(chessStateReducer, initialState);

  const dispatchDebug = (action: ChessAction) => {
    console.log("ChessStateProvider dispatch", action);
    dispatch(action);
  };

  return (
    <ChessGameConfigContext value={gameConfig}>
      <ChessStateContext value={chessState}>
        <ChessStateDispatchContext value={dispatchDebug}>{children}</ChessStateDispatchContext>
      </ChessStateContext>
    </ChessGameConfigContext>
  );
};
