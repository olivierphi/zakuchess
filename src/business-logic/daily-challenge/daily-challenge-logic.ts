import { Chess as ChessEngine, Move as ChessEngineMove } from "chess.js";

import { EventBase, EventBus, type EventType } from "../../event-bus.ts";
import { Store } from "../../store.ts";
import {
  availableTargetsFromChessEngine,
  type ChessGameConfig,
  type ChessState,
  gamePiecesFromChessEngine,
  squaresWithPiecesThatCanMoveFromChessEngine,
} from "../chess/chess-state.ts";
import type { GameInitialiser } from "../../components/chess/BaseChessArena.tsx";
import type { GameContextValue } from "../../react-contexts/chess-game-context.ts";
import { MovePiece, SelectPiece } from "../chess/chess-events.ts";
import type { PlayerSide, Promotion } from "../chess/chess-logic.ts";
import { PlayBotMove } from "./daily-challenge-chess-events.ts";

const BOT_PLAYER_SIDE: PlayerSide = "b";
const BOT_MOVE_DELAY = 700;
const BOT_MOVE_DELAY_FIRST_TURN_OF_THE_DAY = 1_400;
const BOT_MOVE_DELAY_FAST_MODE = 100;

const BEHAVIOURS: readonly Behaviour[] = [
  behaviour(SelectPiece, onSelectPiece),
  behaviour(MovePiece, onMovePiece),
  behaviour(PlayBotMove, onPlayBotMove),
];

type ChessGameStore = Store<ChessState>;
type BehaviourContext = { bus: EventBus; store: ChessGameStore; gameConfig: ChessGameConfig };
type Behaviour = (behaviourContext: BehaviourContext) => () => void;

export const createDailyChallengeGame: GameInitialiser = (
  gameConfig: ChessGameConfig,
  gameInitialState: ChessState,
): GameContextValue => {
  const bus = new EventBus();
  const store = new Store<ChessState>(gameInitialState);

  registerBehaviours({ bus, store, gameConfig });

  return { bus, store };
};

/**
 * Manages the connection of our `onNNN` event handler (where our game logic lives)
 * to the event bus, and make sure TypeScript yells at us if we connect an event to
 * a listener that does not match the event type.
 */
function behaviour<E extends EventBase>(
  eventType: EventType<E>,
  handler: (bus: EventBus, store: ChessGameStore, event: E) => void,
) {
  return ({ bus, store }: BehaviourContext) => {
    const listener = handler.bind(null, bus, store);
    bus.addListener(eventType, listener);
    return () => {
      bus.removeListener(eventType, listener);
    };
  };
}

function registerBehaviours(ctx: BehaviourContext) {
  const disposers = BEHAVIOURS.map((register) => register(ctx));
  return () => disposers.forEach((dispose) => dispose());
}

function onSelectPiece(_bus: EventBus, store: ChessGameStore, { square }: SelectPiece) {
  const chessEngine = new ChessEngine(store.getState().fen);
  const possibleMoves = chessEngine.moves({ verbose: true });
  const availableTargets = availableTargetsFromChessEngine(possibleMoves, square);

  // State update:
  store.update((state) => ({
    ...state,
    selectedSquare: square,
    availableTargets,
  }));
}

function onMovePiece(bus: EventBus, store: ChessGameStore, { from, to }: MovePiece) {
  const chessEngine = new ChessEngine(store.getState().fen);

  const move = chessEngine.moves({ square: from, verbose: true }).find((value) => value.to === to);
  if (!move) {
    console.warn(`Invalid move ${from}->${to}`);
    return;
  }
  const isPromotion = move.isPromotion();
  // In "daily challenge" mode we always promote to Queen:
  const promotion: Promotion | null = isPromotion ? "q" : null;

  chessEngine.move({
    from,
    to,
    promotion: promotion ?? undefined,
  });

  // Keep our `pieceIDBySquare` up to date:
  const pieceIDBySquare = { ...store.getState().pieceIDBySquare };
  const movedPieceID = pieceIDBySquare[from]!;
  pieceIDBySquare[to] = movedPieceID;
  delete pieceIDBySquare[from];
  // TODO: handle castling and "en passant" here

  // Update pieces position, as well as the data telling us which ones can move, accordingly:
  const pieces = gamePiecesFromChessEngine(chessEngine, pieceIDBySquare);
  const possibleMoves = chessEngine.moves({ verbose: true });
  const squaresWithPiecesThatCanMove = squaresWithPiecesThatCanMoveFromChessEngine(possibleMoves);

  // Pawn promotion?
  const promotions = { ...store.getState().promotions };
  if (promotion) {
    promotions[movedPieceID] = promotion;
  }

  // Whose turn is it now?
  const turn = chessEngine.turn();
  if (turn === BOT_PLAYER_SIDE) {
    // Bot's turn!
    setTimeout(() => bus?.dispatch(new PlayBotMove()), BOT_MOVE_DELAY);
  }

  // State update:
  store.update((state) => ({
    ...state,
    fen: chessEngine.fen(),
    pieces,
    pieceIDBySquare,
    squaresWithPiecesThatCanMove,
    promotions,
    selectedSquare: undefined,
    availableTargets: null,
  }));
}

async function onPlayBotMove(bus: EventBus, store: ChessGameStore, _event: PlayBotMove) {
  const { getChessEngineWorker, getBotPlayFromFEN } = await import("./daily-challenge-bot.ts");

  const stockFishEngineWorker = await getChessEngineWorker();
  const fen = store.getState().fen;
  const [from, to] = await getBotPlayFromFEN(fen, 1, stockFishEngineWorker);

  bus.dispatch(new MovePiece(from, to));
}
