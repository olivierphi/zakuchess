import { createContext } from "preact";
import { useCallback, useContext, useEffect, useRef } from "preact/hooks";
import { useEffectEvent, useSyncExternalStore } from "preact/compat";
import type { ChessGameConfig, ChessState } from "../business-logic/chess/chess-state.ts";
import { EventBase, type EventBus, type EventType, type EventListener } from "../event-bus.ts";
import type { ReadOnlyStore } from "../store.ts";

export type GameContextValue = {
  bus: EventBus;
  // N.B. What we have here is actually the real mutable store,
  // we just ask TypeScript to make sure that our React components
  // never update the store directly.
  // Only the game logic, via events & commands dispatch
  // on the event bus, should be able to update the store.
  store: ReadOnlyStore<ChessState>;
};

export const GameContext = createContext<GameContextValue | null>(null);
export const ChessGameConfigContext = createContext<ChessGameConfig | null>(null);

export function useGameConfig(): ChessGameConfig {
  const config = useContext(ChessGameConfigContext);
  if (!config) {
    throw new Error("useGameConfig() must be used within a ChessGameConfigContext provider");
  }
  return config;
}

export function useGame(): GameContextValue {
  const game = useContext(GameContext);
  if (!game) {
    throw new Error("useGame() must be used within a GameContext provider");
  }
  return game;
}

export function useGameState<T>(selector: (state: Readonly<ChessState>) => T): T {
  const { store } = useGame();

  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getState()),
  );
}

export function useDispatch() {
  const { bus } = useGame();
  return useCallback((e: EventBase) => bus.dispatch(e), [bus]);
}

export type RemoveListener = () => void;

export function useListen<E extends EventBase>(type: EventType<E>, listener: EventListener<E>) {
  const { bus } = useGame();
  const onEvent = useEffectEvent(listener);
  const listenerRemovalRef = useRef<RemoveListener>(function noop() {});

  useEffect(() => {
    const handler = (e: E) => onEvent(e);
    bus.addListener(type, handler);
    listenerRemovalRef.current = () => {
      bus.removeListener(type, handler);
    };
    return () => listenerRemovalRef.current();
  }, [bus, type]);

  return useCallback(() => listenerRemovalRef.current(), []);
}
