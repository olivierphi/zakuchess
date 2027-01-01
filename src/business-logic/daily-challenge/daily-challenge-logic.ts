import { Chess as ChessEngine } from "chess.js";
import { sprintf } from "sprintf-js";

import { EventBase, EventBus, type EventType } from "../../event-bus.ts";
import { Store } from "../../store.ts";
import { type ChessGameConfig, type ChessState } from "../chess/chess-state.ts";
import type { GameInitialiser } from "../../components/chess/BaseChessArena.tsx";
import type { GameContextValue } from "../../react-contexts/chess-game-context.ts";
import { MovePiece, SelectPiece, SetSpeechBubble } from "../chess/chess-events.ts";
import type {
  PieceID,
  PieceIDBySquare,
  PlayerSide,
  Promotion,
  Square,
} from "../chess/chess-logic.ts";
import { PlayBotMove } from "./daily-challenge-chess-events.ts";
import {
  getPawnCapturedByEnPassantPreviousSquare,
  getRookPositionAfterCastling,
  playerSideFromPieceID,
} from "../chess/chess-utils.ts";
import {
  availableTargetsFromChessEngine,
  gamePiecesFromChessEngine,
  squaresWithPiecesThatCanMoveFromChessEngine,
} from "../chess/chess-state-utils.ts";

const PLAYER_PLAYER_SIDE: PlayerSide = "w";
const BOT_PLAYER_SIDE: PlayerSide = "b";
const BOT_MOVE_DELAY = 700;
const BOT_MOVE_DELAY_FIRST_TURN_OF_THE_DAY = 1_400;
const BOT_MOVE_DELAY_FAST_MODE = 100;

const BEHAVIOURS: readonly Behaviour[] = [
  behaviour(SelectPiece, onSelectPiece),
  behaviour(MovePiece, onMovePiece),
  behaviour(PlayBotMove, onPlayBotMove),
  behaviour(SetSpeechBubble, onSetSpeechBubble),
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
  handler: (ctx: BehaviourContext, event: E) => void,
) {
  return (ctx: BehaviourContext) => {
    const listener = handler.bind(null, ctx);
    ctx.bus.addListener(eventType, listener);
    return () => {
      ctx.bus.removeListener(eventType, listener);
    };
  };
}

function registerBehaviours(ctx: BehaviourContext) {
  const disposers = BEHAVIOURS.map((register) => register(ctx));
  return () => disposers.forEach((dispose) => dispose());
}

function onSelectPiece({ store }: BehaviourContext, { square }: SelectPiece) {
  const chessEngine = new ChessEngine(store.getState().fen);
  const possibleMoves = chessEngine.moves({ verbose: true });
  const availableTargets = availableTargetsFromChessEngine(possibleMoves, square);

  // TMP TO REMOVE
  let speech: ChessState["speech"] = null;
  console.log(`chessEngine.moveNumber()=${chessEngine.moveNumber()}`);
  if (chessEngine.moveNumber() === 27) {
    speech = {
      square: Math.random() > 0.5 ? "h3" : "g2",
      text: `Come on folks, we can do this!<br><br>According to the scouts we could win today's battle in <b>8 turns</b>.`,
      characterToDisplay: "N1",
    };
  }

  // State update:
  store.update((state) => ({
    ...state,
    selectedSquare: square,
    availableTargets,
    // TMP TO REMOVE:
    speech,
  }));
}

function onMovePiece({ bus, store, gameConfig }: BehaviourContext, { from, to }: MovePiece) {
  // TODO: part of this is common chess logic that would also be
  //   used for "non-daily challenge" modes. It should probably by
  //   extracted into a separate function at some point.

  const state = store.getState();
  const chessEngine = new ChessEngine(state.fen);

  const potentialMove = chessEngine
    .moves({ square: from, verbose: true })
    .find((value) => value.to === to);
  if (!potentialMove) {
    console.warn(`Invalid move ${from}->${to}`);
    return;
  }
  const isPromotion = potentialMove.isPromotion();
  // In "daily challenge" mode we always promote to Queen:
  const promotion: Promotion | null = isPromotion ? "q" : null;
  const pieceIDBySquare = { ...state.pieceIDBySquare };

  const move = chessEngine.move({
    from,
    to,
    promotion: promotion ?? undefined,
  });

  // Who was captured?
  let captured: PieceID | null = null;
  if (move.captured) {
    captured = pieceIDBySquare[move.to]!;
  }

  // Keep our `pieceIDBySquare` up to date:
  const movedPieceID = pieceIDBySquare[from]!;
  pieceIDBySquare[to] = movedPieceID;
  delete pieceIDBySquare[from];

  if (move.isQueensideCastle() || move.isKingsideCastle()) {
    // Special case for "en passant" captures: the rook
    // moved too:
    const [rookFrom, rookTo] = getRookPositionAfterCastling([from, to]);
    const movedRookPieceID = pieceIDBySquare[rookFrom]!;
    pieceIDBySquare[rookTo] = movedRookPieceID;
    delete pieceIDBySquare[rookFrom];
  } else if (move.isEnPassant()) {
    // Special case for "en passant" captures: the captured pawn
    // was *not* where the moved piece went:
    const capturedPawnPreviousSquare = getPawnCapturedByEnPassantPreviousSquare(to);
    delete pieceIDBySquare[capturedPawnPreviousSquare];
  }

  // Update pieces position, as well as the data telling us which ones can move, accordingly:
  const pieces = gamePiecesFromChessEngine(chessEngine, pieceIDBySquare);
  const possibleMoves = chessEngine.moves({ verbose: true });
  const squaresWithPiecesThatCanMove = squaresWithPiecesThatCanMoveFromChessEngine(possibleMoves);

  // Pawn promotion?
  const promotions = { ...state.promotions };
  if (promotion) {
    promotions[movedPieceID] = promotion;
  }

  // Was it a capture of one of our brave team members? 😔
  let speech: ChessState["speech"] = null;
  if (captured) {
    const capturedTeamMemberPlayerSide = playerSideFromPieceID(captured);
    if (capturedTeamMemberPlayerSide === PLAYER_PLAYER_SIDE) {
      speech = getCapturedTeamMemberSpeech({ gameConfig, captured, pieceIDBySquare });
    }
  }

  // Whose turn is it now?
  const nextTurn = chessEngine.turn();
  if (nextTurn === BOT_PLAYER_SIDE) {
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
    speech,
    selectedSquare: undefined,
    availableTargets: null,
  }));
}

async function onPlayBotMove({ bus, store }: BehaviourContext, _event: PlayBotMove) {
  const { getChessEngineWorker, getBotPlayFromFEN } = await import("./daily-challenge-bot.ts");

  const stockFishEngineWorker = await getChessEngineWorker();
  const fen = store.getState().fen;
  const [from, to] = await getBotPlayFromFEN(fen, 1, stockFishEngineWorker);

  bus.dispatch(new MovePiece(from, to));
}

function onSetSpeechBubble({ store }: BehaviourContext, { speech }: SetSpeechBubble) {
  if (!speech && !store.getState().speech) {
    // The speech is already null so this no-op
    // --> let's avoid an unnecessary state update
    return;
  }

  // State update:
  store.update((state) => ({
    ...state,
    speech,
  }));
}

const UNIT_LOST_REACTIONS: [string, number][] = [
  /*
  These disappear after a few seconds, so they have to be short.
  The 2nd element of each tuple is the number of seconds
  the speech bubble will be displayed.
  */
  ["%(name)s 😢!", 2],
  ["They got %(name)s!", 2.5],
  ["We lost %(name)s!", 2.5],
  ["We'll avenge you, %(name)s!", 3.5],
  ["Let's avenge %(name)s, comrades!", 3.5],
  ["You've been a good companion, %(name)s!", 4.5],
  ["Won't be the same without you, %(name)s!", 4.5],
  ["Say hi to the healers for us, %(name)s!", 4.5],
  ["The undead will pay for that, %(name)s!", 4.5],
];

function getCapturedTeamMemberSpeech({
  gameConfig,
  captured,
  pieceIDBySquare,
}: {
  gameConfig: ChessGameConfig;
  captured: PieceID;
  pieceIDBySquare: PieceIDBySquare;
}): ChessState["speech"] {
  const ourTeam = gameConfig.teams[PLAYER_PLAYER_SIDE];
  const ourTeamPieceIDs = ourTeam.map((teamMember) => teamMember.id);
  const ourCapturedTeamMember = ourTeam.find((teamMember) => teamMember.id === captured)!;

  // Find a speaker amongst our remaining team members:
  const ourRemainingTeamMemberSquares = Object.entries(pieceIDBySquare)
    .filter(([_square, pieceID]) => ourTeamPieceIDs.includes(pieceID))
    .map(([square, _pieceID]) => square) as Square[];
  const speakerSquare =
    ourRemainingTeamMemberSquares[Math.floor(Math.random() * ourRemainingTeamMemberSquares.length)];

  const [reactionTextTemplate, reactionDuration] =
    UNIT_LOST_REACTIONS[Math.floor(Math.random() * UNIT_LOST_REACTIONS.length)]!;
  const reactionText = sprintf(reactionTextTemplate, {
    name: ourCapturedTeamMember.name?.[0] ?? "Ada",
  });

  return {
    square: speakerSquare,
    text: reactionText,
    duration: reactionDuration,
    characterToDisplay: captured,
  };
}
