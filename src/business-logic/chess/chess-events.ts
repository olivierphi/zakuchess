import { EventBase } from "../../event-bus.ts";
import type { Square } from "./chess-logic.ts";

export class SelectPiece extends EventBase {
  constructor(public readonly square: Square) {
    super();
  }
}

export class MovePiece extends EventBase {
  constructor(
    public readonly from: Square,
    public readonly to: Square,
  ) {
    super();
  }
}
