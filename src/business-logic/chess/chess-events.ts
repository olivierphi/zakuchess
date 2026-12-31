import { CommandBase } from "../../event-bus.ts";
import type { Square } from "./chess-logic.ts";
import type { ChessState } from "./chess-state.ts";

export class SelectPiece extends CommandBase {
  constructor(public readonly square: Square) {
    super();
  }
}

export class MovePiece extends CommandBase {
  constructor(
    public readonly from: Square,
    public readonly to: Square,
  ) {
    super();
  }
}

export class SetSpeechBubble extends CommandBase {
  constructor(public readonly speech: ChessState["speech"]) {
    super();
  }
}
