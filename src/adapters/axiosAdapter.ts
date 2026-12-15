import axios from "axios";
import { AdapterFunction } from ".";
import isBinaryDocument from "./isBinaryDocument";

const axiosAdapter: AdapterFunction = ({
  url,
  method,
  data,
  headers,
  responseType,
  binaryDocument,
}) => {
  return axios
    .request({
      url,
      method,
      data,
      headers,
      ...(binaryDocument || responseType
        ? { responseType: "arraybuffer" }
        : {}),
    })
    .then(({ data, headers, status }) => {
      const contentType = String(headers["content-type"] || "");
      if (data != null) {
        if (binaryDocument && isBinaryDocument(contentType)) {
          // Axios uses a typed array (Buffer) in Node and ArrayBuffer in browsers.
          if (ArrayBuffer.isView(data)) {
            data = new Uint8Array(
              new Uint8Array(data.buffer, data.byteOffset, data.byteLength)
            ).buffer;
          }
        } else if (
          binaryDocument ||
          (responseType === "arraybuffer" &&
            contentType.indexOf("multipart/mixed") === -1)
        ) {
          data = decodeResponseData(data);
        }
      }
      return { data, headers, status };
    })
    .catch((error) => {
      // A document read opts into raw bytes for successful binary bodies only.
      // Keep the original Axios error, with the default JSON/text body.
      const body = error?.response?.data;
      if (
        binaryDocument &&
        (Object.prototype.toString.call(body) === "[object ArrayBuffer]" ||
          ArrayBuffer.isView(body))
      ) {
        error.response.data = decodeResponseData(body);
      }
      throw error;
    });
};

// When bytes were requested but the response is not multipart/mixed, decode
// it as the default responseType would have: JSON if possible, otherwise text.
function decodeResponseData(data: ArrayBuffer | ArrayBufferView): unknown {
  const text = new TextDecoder().decode(data);
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export default axiosAdapter;
