import axiosAdapter from "./axiosAdapter";
import fetchAdapter from "./fetchAdapter";
import resolveAdapterFunction from "./resolveAdapterFunction";

interface AdapterRequest {
  method: "GET" | "POST" | "PUT" | "DELETE" | string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  headers?: Record<string, any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data?: any;
  /**
   * Set to "arraybuffer" when the response may be multipart/mixed with binary
   * attachments (requests with attachments=true). An adapter should then return
   * a multipart/mixed response body as an ArrayBuffer (or typed array) rather
   * than text, and parse any other response as usual. Adapters that ignore it
   * still work, but binary attachments may be corrupted.
   */
  responseType?: "arraybuffer";
  /** Preserve non-text, non-JSON document GET bodies as binary bytes. */
  binaryDocument?: boolean;
}

interface AdapterResponse<T> {
  data: T;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  headers: Record<string, any>;
  status: number;
}

type AdapterPromise<T> = Promise<AdapterResponse<T>>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AdapterFunction = <T = any>(
  params: AdapterRequest & { url: string }
) => AdapterPromise<T>;

type Adapter = "fetch" | "axios" | AdapterFunction;

export type {
  AdapterRequest,
  AdapterResponse,
  AdapterPromise,
  AdapterFunction,
  Adapter,
};

export { axiosAdapter, fetchAdapter, resolveAdapterFunction };
