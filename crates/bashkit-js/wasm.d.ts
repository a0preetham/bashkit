/**
 * Types for the raw WASM entrypoint: `@everruns/bashkit/wasm`.
 *
 * This subpath maps to the napi-generated WASI loaders
 * (`bashkit.wasi-browser.js` under the `browser` condition,
 * `bashkit.wasi.cjs` otherwise), which re-export the **raw napi
 * bindings** — the same surface as `index.d.ts`.
 *
 * It is NOT the wrapper API that the package root (`@everruns/bashkit`)
 * exposes: there is no `FileSystem` class, no `Bash.create()`, no
 * `customBuiltins`/`addBuiltin` callback adaptation, and no `onOutput`
 * streaming here. The wrapper (`wrapper.ts`) needs Node builtins
 * (`node:async_hooks`, `node:module`), so browser consumers get this
 * raw surface instead until a platform-agnostic wrapper exists.
 *
 * Browser requirements: the loader uses SharedArrayBuffer + Web Worker
 * threads, so the embedding page must be cross-origin isolated (COOP:
 * same-origin, COEP: require-corp) and the bundler must support
 * top-level await and `new Worker(new URL(...), { type: "module" })`.
 */
export * from "./index.cjs";

declare const napiModule: typeof import("./index.cjs");
export default napiModule;
