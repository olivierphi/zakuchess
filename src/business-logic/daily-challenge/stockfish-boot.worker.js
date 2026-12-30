/**
 * A thin layer to intercept fetch requests and redirect the loading of
 * the StockFish WASM file to a custom URL, rather than
 * the hard-coded one in the "stockfish.wasm.js" we downloaded from a CDN.
 * This is super hacky... but it works! ^^
 *
 *  - It's not a TypeScript file because we refer to its raw URL in our imports.
 *  - This runs in a WebWorker.
 */

// Will get the custom URLs from the hash in the worker's URL, see "daily-challenge-bot.ts".
const [wasmUrl, loaderUrl] = self.location.hash.slice(1).split(",").map(decodeURIComponent);

const nativeFetch = self.fetch.bind(self);
// Let's monkey-patch `fetch` like there's no tomorrow: 🤘
self.fetch = (input, init) => nativeFetch(input === "stockfish.wasm" ? wasmUrl : input, init);

importScripts(loaderUrl);
