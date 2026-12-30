import { EventBase } from "../../event-bus.ts";

/**
 * Requests the bot to play a move. Only used on the frontend side.
 */
export class PlayBotMove extends EventBase {
  constructor() {
    super();
  }
}
