// We use Vite special import directive such as "?url" here because we refer to
// the raw URL in our StockFish imports (downloaded from a CDN, rather than being managed by us) :
import stockfishBootBridgeUrl from "./stockfish-boot.worker.js?url&no-inline";
import wasmLoaderUrl from "../../assets/external/js/bot/stockfish.wasm.js?url";
import wasmUrl from "../../assets/external/js/bot/stockfish.wasm?url";
// Only used if WebAssembly is not supported:
import asmUrl from "../../assets/external/js/bot/stockfish.js?url";
import type { Square } from "../chess/chess-logic.ts";

/**
 * @link https://github.com/official-stockfish/Stockfish/wiki/UCI-&-Commands
 */

const BEST_MOVE_UCI_ANSWER_PATTERN = /^bestmove ([a-h][1-8])([a-h][1-8])/;
const SCORE_UCI_ANSWER_PATTERN = / score (cp|mate) (-?\d+)/;

const wasmSupported =
  typeof WebAssembly === "object" &&
  WebAssembly.validate(Uint8Array.of(0x0, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00));
let botChessEngineWorker: Worker | null = null;

type WorkerEvent = Event & { data: string };

export async function getChessEngineWorker(): Promise<Worker> {
  if (botChessEngineWorker) {
    return botChessEngineWorker;
  }
  const engineWorker = new Worker(
    wasmSupported
      ? // See "stockfish-boot.worker.js" to check how this is used:
        `${stockfishBootBridgeUrl}#${[wasmUrl, wasmLoaderUrl].map(encodeURIComponent).join(",")}`
      : asmUrl,
  );

  return new Promise((resolve, _reject) => {
    function onChessEngineMessage(e: WorkerEvent) {
      console.log(e.data);
      if (!e.data.startsWith("uciok")) {
        return;
      }
      engineWorker!.removeEventListener("message", onChessEngineMessage);
      botChessEngineWorker = engineWorker;
      resolve(engineWorker!);
    }

    engineWorker.addEventListener("message", onChessEngineMessage);
    engineWorker.postMessage("uci");
  });
}

export async function getBotPlayFromFEN(
  fen: string,
  depth: number,
  chessEngineWorker: Worker,
): Promise<[Square, Square]> {
  // Fo each move we reset the engine with `ucinewgame` and `isready` commands,
  // hoping to avoid any state from previous moves to affect the next move's result:
  // since we have a "pre-calculated solution" machinery for our daily challenges,
  // we choose to prioritise determinism over performance.
  // (we're talking about a few milliseconds here, not a few seconds)
  chessEngineWorker.postMessage("ucinewgame");
  chessEngineWorker.postMessage("isready");
  let startTime = 0;

  return new Promise((resolve, _reject) => {
    function onChessEngineMessage(e: WorkerEvent) {
      console.debug("onChessEngineMessage", e.data);
      if (e.data.startsWith("readyok")) {
        chessEngineWorker.postMessage(`position fen ${fen}`);
        chessEngineWorker.postMessage(`go depth ${depth}`);
        startTime = Date.now();
        return;
      }

      const bestMoveAnswerMatch = BEST_MOVE_UCI_ANSWER_PATTERN.exec(e.data);
      if (!bestMoveAnswerMatch) {
        return;
      }

      chessEngineWorker.removeEventListener("message", onChessEngineMessage);
      console.log(
        `FEN ${fen}:`,
        "bestMoveAnswerMatch: ",
        [bestMoveAnswerMatch[1], bestMoveAnswerMatch[2]],
        `(in ${Math.round(Date.now() - startTime)}ms, depth ${depth})`,
      );
      resolve([bestMoveAnswerMatch[1] as Square, bestMoveAnswerMatch[2] as Square]);
    }

    chessEngineWorker.addEventListener("message", onChessEngineMessage);
  });
}
