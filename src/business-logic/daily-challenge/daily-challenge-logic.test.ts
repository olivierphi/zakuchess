import { expect, test } from "vitest";
import { createDailyChallengeGame } from "./daily-challenge-logic.ts";
import type {
  ChessGameConfig,
  ChessState,
  ChessStateWithoutDerivedFields,
} from "../chess/chess-state.ts";
import { getFullChessStateFromOneWithoutDerivedFields } from "../chess/chess-state-utils.ts";
import { EventBus } from "../../event-bus.ts";
import { Store } from "../../store.ts";
import { MovePiece } from "../chess/chess-events.ts";
import { Chess as ChessEngine } from "chess.js";

test("calls createDailyChallengeGame", () => {
  const { gameConfig, gameInitialState } = getSimplestGameState();
  const sut = createDailyChallengeGame(gameConfig, gameInitialState);

  expect(sut).toHaveProperty("bus");
  expect(sut).toHaveProperty("store");
  expect(sut.bus).toBeInstanceOf(EventBus);
  expect(sut.store).toBeInstanceOf(Store);

  const state = sut.store.getState();
  expect(state.fen).toBe(gameInitialState.fen);
});

test("can promote a pawn", () => {
  const { gameConfig, gameInitialState } = getSimplestGameState();
  const { bus, store } = createDailyChallengeGame(gameConfig, gameInitialState);

  const stateBeforeMove = store.getState();
  expect(stateBeforeMove.pieceIDBySquare["h7"]).toBe("P1");
  expect(stateBeforeMove.promotions).toStrictEqual({});

  bus.dispatch(new MovePiece("h7", "h8"));

  const stateAfterMove = store.getState();
  expect(stateAfterMove.pieceIDBySquare["h7"]).toBe(undefined);
  expect(stateAfterMove.pieceIDBySquare["h8"]).toBe("P1");
  expect(stateAfterMove.promotions).toStrictEqual({ P1: "q" });
});

test("can castle", () => {
  const { gameConfig, gameInitialState } = getSimplestGameState();
  const { bus, store } = createDailyChallengeGame(gameConfig, gameInitialState);

  const stateBeforeMove = store.getState();
  expect(stateBeforeMove.pieceIDBySquare["e1"]).toBe("K");
  expect(stateBeforeMove.pieceIDBySquare["h1"]).toBe("R1");

  const chessEngineBeforeMove = new ChessEngine(stateBeforeMove.fen);
  expect(chessEngineBeforeMove.getCastlingRights("w")).toStrictEqual({ k: true, q: false });

  bus.dispatch(new MovePiece("e1", "g1"));

  const stateAfterMove = store.getState();
  expect(stateAfterMove.pieceIDBySquare["e1"]).toBe(undefined);
  expect(stateAfterMove.pieceIDBySquare["h1"]).toBe(undefined);
  expect(stateAfterMove.pieceIDBySquare["g1"]).toBe("K");
  expect(stateAfterMove.pieceIDBySquare["f1"]).toBe("R1");

  const chessEngineAfterMove = new ChessEngine(stateAfterMove.fen);
  expect(chessEngineAfterMove.getCastlingRights("w")).toStrictEqual({ k: false, q: false });
});

test("can capture en passant", () => {
  const { gameConfig, gameInitialState } = getSimplestGameState();
  const { bus, store } = createDailyChallengeGame(gameConfig, gameInitialState);

  const stateBeforeMove = store.getState();
  expect(stateBeforeMove.pieceIDBySquare["g4"]).toBe("p1");
  expect(stateBeforeMove.pieceIDBySquare["h2"]).toBe("P3");

  // P3 makes a 2 square advance...
  bus.dispatch(new MovePiece("h2", "h4"));
  // ...and p1 then captures it _en passant_!
  bus.dispatch(new MovePiece("g4", "h3"));

  const stateAfterMoves = store.getState();
  expect(stateAfterMoves.pieceIDBySquare["g4"]).toBe(undefined);
  expect(stateAfterMoves.pieceIDBySquare["h4"]).toBe(undefined);
});

const _DEFAULT_GAME_CONFIG: Omit<ChessGameConfig, "teams"> = {
  boardId: "test",
  factions: { w: "humans", b: "undead" },
};

function getSimplestGameState(): { gameConfig: ChessGameConfig; gameInitialState: ChessState } {
  const gameInitialStateRaw: ChessStateWithoutDerivedFields = {
    // https://lichess.org/editor/
    /*   a   b   c   d   e   f   g   h
       +---+---+---+---+---+---+---+---+
     8 | k |   |   | r |   |   |   |   |
       +---+---+---+---+---+---+---+---+
     7 |   |   |   |   |   |   |   | P | <-- P1 can promote
       +---+---+---+---+---+---+---+---+
     6 |   |   |   |   |   |   |   |   |
       +---+---+---+---+---+---+---+---+
     5 | q |   |   |   |   |   |   |   | <-- q can checkmate
       +---+---+---+---+---+---+---+---+
     4 |   |   |   |   |   |   | p |   | <-- p1 can capture P3 en passant
       +---+---+---+---+---+---+---+---+
     3 |   |   |   |   |   |   |   |   |
       +---+---+---+---+---+---+---+---+
     2 |   |   |   | P |   |   |   | P | <-- P2 is a pinned pawn
       +---+---+---+---+---+---+---+---+
     1 |   |   |   |   | K |   |   | R | <-- K can castle with R1
       +---+---+---+---+---+---+---+---+    
    */
    fen: "k2r4/7P/8/q7/6p1/8/3P3P/4K2R w K - 0 1",
    pieceIDBySquare: {
      a8: "k",
      d8: "r1",
      h7: "P1",
      a5: "q",
      g4: "p1",
      d2: "P2",
      h2: "P3",
      e1: "K",
      h1: "R1",
    },
    promotions: {},
  };

  const gameConfig: ChessGameConfig = {
    ..._DEFAULT_GAME_CONFIG,
    teams: {
      w: [
        { id: "P1", name: ["P1", "MacPawny1"] },
        { id: "K", name: ["K", "MacKingy"] },
        { id: "P2", name: ["P2", "MacPawny2"] },
        { id: "P3", name: ["P3", "MacPawny3"] },
        { id: "R1", name: ["R1", "MacRooky1"] },
      ],
      b: [
        { id: "k", name: ["k", "MacKingy"] },
        { id: "r1", name: ["r1", "MacRooky1"] },
        { id: "q", name: ["q", "MacQueeny1"] },
        { id: "p1", name: ["p1", "MacPawny1"] },
      ],
    },
  };

  const gameInitialState = getFullChessStateFromOneWithoutDerivedFields(gameInitialStateRaw);

  return { gameConfig, gameInitialState };
}
