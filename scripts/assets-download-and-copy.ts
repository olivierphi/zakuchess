import { argv } from "node:process";
import { join as joinPath } from "node:path";
import { Readable, type Writable } from "node:stream";
import { pipeline, type PipelineResult } from "node:stream/promises";
import Path from "@mojojs/path";
import pLimit from "p-limit";
import { sprintf } from "sprintf-js";

const downloadEvenIfExists = argv.includes("--download-even-if-exists");

type URL = string;

const SRC_EXTERNAL_FOLDER = joinPath(import.meta.dirname, "..", "/src/assets/external");
const PUBLIC_EXTERNAL_FOLDER = joinPath(import.meta.dirname, "..", "/public/external");
const DOWNLOADS_CONCURRENCY = 3;

const ASSETS_PATTERNS: Record<string, string> = {
  STOCKFISH_CDN: "https://cdnjs.cloudflare.com/ajax/libs/stockfish.js/10.0.2/%(file)s",
  WESNOTH_UNITS_GITHUB:
    "https://github.com/wesnoth/wesnoth/raw/master/data/core/images/units/%(path)s",
  WESNOTH_CAMPAIGN_UNITS_GITHUB:
    "https://github.com/wesnoth/wesnoth/raw/master/data/campaigns/%(campaign)s/images/units/%(path)s",
  // @link https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces
  WIKIMEDIA_CHESS_SVG_LIGHT:
    "https://upload.wikimedia.org/wikipedia/commons/%(folder)s/Chess_%(piece)slt45.svg",
  WIKIMEDIA_CHESS_SVG_DARK:
    "https://upload.wikimedia.org/wikipedia/commons/%(folder)s/Chess_%(piece)sdt45.svg",
};

// @link https://meta.wikimedia.org/wiki/User-Agent_policy
// Without this User-Agent we can get "HTTP 429 Too Many Requests" errors from Wikimedia servers.
const USER_AGENT = [
  "AssetsDownloaderBot/0.0",
  "(https://zakuchess.fly.dev/; zakuchess@dunsap.com)",
  "node-fetch",
].join(" ");

// prettier-ignore
const ASSETS_TO_DOWNLOAD_MAP: Record<URL, string> = Object.fromEntries([
  // Stockfish:
  [sprintf(ASSETS_PATTERNS["STOCKFISH_CDN"], {file: "stockfish.min.js"}), `${PUBLIC_EXTERNAL_FOLDER}/js/bot/stockfish-10.0.2/stockfish.js`],
  [sprintf(ASSETS_PATTERNS["STOCKFISH_CDN"], {file: "stockfish.wasm"}), `${PUBLIC_EXTERNAL_FOLDER}/js/bot/stockfish-10.0.2/stockfish.wasm`],
  [sprintf(ASSETS_PATTERNS["STOCKFISH_CDN"], {file: "stockfish.wasm.min.js"}), `${PUBLIC_EXTERNAL_FOLDER}/js/bot/stockfish-10.0.2/stockfish.wasm.js`],
  // Wesnoth assets:
  // "The good folks" units:
  [sprintf(ASSETS_PATTERNS["WESNOTH_UNITS_GITHUB"], {path:"human-loyalists/fencer.png"}), `${SRC_EXTERNAL_FOLDER}/img/chess/units/humans/pawn.png`],
  [sprintf(ASSETS_PATTERNS["WESNOTH_UNITS_GITHUB"], {path:"human-loyalists/horseman/horseman.png"}), `${SRC_EXTERNAL_FOLDER}/img/chess/units/humans/knight.png`],
  [sprintf(ASSETS_PATTERNS["WESNOTH_UNITS_GITHUB"], {path:"human-outlaws/ranger.png"}), `${SRC_EXTERNAL_FOLDER}/img/chess/units/humans/bishop.png`],
  [sprintf(ASSETS_PATTERNS["WESNOTH_UNITS_GITHUB"], {path:"dwarves/gryphon-rider.png"}), `${SRC_EXTERNAL_FOLDER}/img/chess/units/humans/rook.png`],
  [sprintf(ASSETS_PATTERNS["WESNOTH_UNITS_GITHUB"], {path:"human-magi/red-mage+female.png"}), `${SRC_EXTERNAL_FOLDER}/img/chess/units/humans/queen.png`],
  [sprintf(ASSETS_PATTERNS["WESNOTH_UNITS_GITHUB"], {path:"human-loyalists/shocktrooper.png"}), `${SRC_EXTERNAL_FOLDER}/img/chess/units/humans/king.png`],
  // "The bad folks" units:
  [sprintf(ASSETS_PATTERNS["WESNOTH_UNITS_GITHUB"], {path:"undead-skeletal/deathblade.png"}), `${SRC_EXTERNAL_FOLDER}/img/chess/units/undead/pawn.png`],
  [sprintf(ASSETS_PATTERNS["WESNOTH_UNITS_GITHUB"], {path:"undead-skeletal/chocobone.png"}), `${SRC_EXTERNAL_FOLDER}/img/chess/units/undead/knight.png`],
  [sprintf(ASSETS_PATTERNS["WESNOTH_UNITS_GITHUB"], {path:"undead-skeletal/banebow.png"}), `${SRC_EXTERNAL_FOLDER}/img/chess/units/undead/bishop.png`],
  [sprintf(ASSETS_PATTERNS["WESNOTH_UNITS_GITHUB"], {path:"monsters/skeletal-dragon/skeletal-dragon.png"}), `${SRC_EXTERNAL_FOLDER}/img/chess/units/undead/rook.png`],
  [sprintf(ASSETS_PATTERNS["WESNOTH_UNITS_GITHUB"], {path:"undead-necromancers/necromancer+female.png"}), `${SRC_EXTERNAL_FOLDER}/img/chess/units/undead/queen.png`],
  [sprintf(ASSETS_PATTERNS["WESNOTH_UNITS_GITHUB"], {path:"undead-skeletal/draug.png"}), `${SRC_EXTERNAL_FOLDER}/img/chess/units/undead/king.png`],
  // Chess pieces symbols:
  // white pieces:
  [sprintf(ASSETS_PATTERNS["WIKIMEDIA_CHESS_SVG_LIGHT"], {folder:"4/45", piece:"p"}), `${SRC_EXTERNAL_FOLDER}/img/chess/symbols/w-pawn.svg`],
  [sprintf(ASSETS_PATTERNS["WIKIMEDIA_CHESS_SVG_LIGHT"], {folder:"7/70", piece:"n"}), `${SRC_EXTERNAL_FOLDER}/img/chess/symbols/w-knight.svg`],
  [sprintf(ASSETS_PATTERNS["WIKIMEDIA_CHESS_SVG_LIGHT"], {folder:"b/b1", piece:"b"}), `${SRC_EXTERNAL_FOLDER}/img/chess/symbols/w-bishop.svg`],
  [sprintf(ASSETS_PATTERNS["WIKIMEDIA_CHESS_SVG_LIGHT"], {folder:"7/72", piece:"r"}), `${SRC_EXTERNAL_FOLDER}/img/chess/symbols/w-rook.svg`],
  [sprintf(ASSETS_PATTERNS["WIKIMEDIA_CHESS_SVG_LIGHT"], {folder:"1/15", piece:"q"}), `${SRC_EXTERNAL_FOLDER}/img/chess/symbols/w-queen.svg`],
  [sprintf(ASSETS_PATTERNS["WIKIMEDIA_CHESS_SVG_LIGHT"], {folder:"4/42", piece:"k"}), `${SRC_EXTERNAL_FOLDER}/img/chess/symbols/w-king.svg`],
  // black pieces:
  [sprintf(ASSETS_PATTERNS["WIKIMEDIA_CHESS_SVG_DARK"], {folder:"c/c7", piece:"p"}), `${SRC_EXTERNAL_FOLDER}/img/chess/symbols/b-pawn.svg`],
  [sprintf(ASSETS_PATTERNS["WIKIMEDIA_CHESS_SVG_DARK"], {folder:"e/ef", piece:"n"}), `${SRC_EXTERNAL_FOLDER}/img/chess/symbols/b-knight.svg`],
  [sprintf(ASSETS_PATTERNS["WIKIMEDIA_CHESS_SVG_DARK"], {folder:"9/98", piece:"b"}), `${SRC_EXTERNAL_FOLDER}/img/chess/symbols/b-bishop.svg`],
  [sprintf(ASSETS_PATTERNS["WIKIMEDIA_CHESS_SVG_DARK"], {folder:"f/ff", piece:"r"}), `${SRC_EXTERNAL_FOLDER}/img/chess/symbols/b-rook.svg`],
  [sprintf(ASSETS_PATTERNS["WIKIMEDIA_CHESS_SVG_DARK"], {folder:"4/47", piece:"q"}), `${SRC_EXTERNAL_FOLDER}/img/chess/symbols/b-queen.svg`],
  [sprintf(ASSETS_PATTERNS["WIKIMEDIA_CHESS_SVG_DARK"], {folder:"f/f0", piece:"k"}), `${SRC_EXTERNAL_FOLDER}/img/chess/symbols/b-king.svg`],
]);

async function downloadAssets() {
  const limitConcurrency = pLimit(DOWNLOADS_CONCURRENCY);

  const downloadPromises: PipelineResult<Writable>[] = [];
  for (const [url, pathString] of Object.entries(ASSETS_TO_DOWNLOAD_MAP)) {
    const downloadPromiseGenerator = async () => {
      const path = new Path(pathString);
      await path.dirname().mkdir({ recursive: true });

      if (!downloadEvenIfExists) {
        const exists = await path.exists();
        if (exists) {
          console.log(`Skipping ${url} because ${pathString} already exists.`);
          return;
        }
      }

      console.log(`Downloading ${url} to ${pathString}`);
      const response: Response = await fetch(url, {
        headers: { "User-Agent": USER_AGENT },
      });
      if (!response.body) {
        throw new Error(`Response body is empty for ${url}`);
      }
      // @ts-ignore
      const readableNodeStream = Readable.fromWeb(response.body); //TODO: fix types here
      const targetFileStream = path.createWriteStream({ encoding: "binary" });
      return pipeline(readableNodeStream, targetFileStream);
    };
    downloadPromises.push(limitConcurrency(downloadPromiseGenerator));
  }
  return Promise.all(downloadPromises);
}

downloadAssets()
  .then(() => console.log("Assets downloaded."))
  .catch(console.error);
