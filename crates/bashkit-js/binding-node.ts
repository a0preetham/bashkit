/**
 * Node binding for the wrapper (`#binding` subpath import, `default`
 * condition — see package.json `imports`).
 *
 * Loads the platform-native addon via CJS require and provides real
 * async-context propagation for `onOutput` callbacks. The browser
 * counterpart is `binding-browser.ts`; both must export the same shape.
 */
import { AsyncResource } from "node:async_hooks";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

export const native: typeof import("./index.cjs") = require("./index.cjs");

/**
 * Bind a callback to the async execution context it was created in, so
 * AsyncLocalStorage-based tracing survives the trip through the native
 * execute call.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function bindToAsyncContext<T extends (...args: any[]) => any>(
  fn: T,
): T {
  return AsyncResource.bind(fn) as unknown as T;
}

/** Native addon delivers streaming onOutput chunks via ThreadsafeFunction. */
export const supportsStreamingOutput = true;

/** UTF-8 byte length without allocating an encoded copy. */
export function byteLengthUtf8(s: string): number {
  return Buffer.byteLength(s, "utf8");
}

/**
 * Convert caller-supplied bytes to what the native binding's `Buffer`
 * parameters expect.
 */
export function toNativeBytes(bytes: Uint8Array): Buffer {
  return Buffer.from(bytes);
}
