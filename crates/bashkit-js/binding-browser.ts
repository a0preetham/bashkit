/**
 * Browser binding for the wrapper (`#binding` subpath import, `browser`
 * condition — see package.json `imports`).
 *
 * Loads the napi-generated WASI browser loader instead of a native
 * addon. The loader uses top-level await (asyncInit) plus Web Worker
 * threads over SharedArrayBuffer, so the embedding page must be
 * cross-origin isolated and the bundler must support top-level await.
 *
 * Three natives are compiled out of the wasm build (no host filesystem
 * or native handles in a browser sandbox): `__realFileSystem`,
 * `__importFileSystem`, and `__fileSystemToExternal`. They are stubbed
 * here to throw a descriptive error instead of the bare TypeError an
 * undefined export would produce. Keep the export shape identical to
 * `binding-node.ts`.
 */
// @ts-expect-error generated wasm loader ships without its own types;
// its runtime exports match the napi binding surface typed below.
import * as raw from "./bashkit.wasi-browser.js";

type NativeBinding = typeof import("./index.cjs");

function unavailable(api: string, native: string): () => never {
  return () => {
    throw new Error(
      `${api} is not available in the wasm build: ` +
        `the native ${native} binding needs OS support that does not ` +
        `exist in a browser sandbox`,
    );
  };
}

export const native: NativeBinding = {
  ...(raw as NativeBinding),
  __realFileSystem: unavailable(
    "FileSystem.real",
    "__realFileSystem",
  ) as NativeBinding["__realFileSystem"],
  __importFileSystem: unavailable(
    "FileSystem.fromExternal / Bash.mountFileSystem",
    "__importFileSystem",
  ) as NativeBinding["__importFileSystem"],
  __fileSystemToExternal: unavailable(
    "FileSystem.toExternal",
    "__fileSystemToExternal",
  ) as NativeBinding["__fileSystemToExternal"],
};

/**
 * No async-hooks context exists in browsers; callbacks already run in
 * the only context there is. Identity, matching binding-node's shape.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function bindToAsyncContext<T extends (...args: any[]) => any>(
  fn: T,
): T {
  return fn;
}

/**
 * `executeWithOutput`'s blocking ThreadsafeFunction round-trip (each chunk
 * waits for the JS callback's return value) deadlocks on the wasm build —
 * no chunk is ever delivered, on browsers and Node WASI alike. The wrapper
 * falls back to plain execute + one final chunk when this is false.
 */
export const supportsStreamingOutput = false;

const utf8Encoder = new TextEncoder();

/** UTF-8 byte length. No `Buffer` in browsers; TextEncoder is universal. */
export function byteLengthUtf8(s: string): number {
  return utf8Encoder.encode(s).byteLength;
}

/**
 * Convert caller-supplied bytes to what the native binding's `Buffer`
 * parameters expect. emnapi accepts plain Uint8Arrays for napi Buffer
 * arguments, so this is a typed pass-through.
 */
export function toNativeBytes(bytes: Uint8Array): Buffer {
  return bytes as Buffer;
}
