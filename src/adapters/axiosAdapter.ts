import axios from "axios";
import { AdapterFunction } from ".";

const axiosAdapter: AdapterFunction = ({
  url,
  method,
  data,
  headers,
  responseType,
}) => {
  return axios
    .request({
      url,
      method,
      data,
      headers,
      ...(responseType ? { responseType } : {}),
    })
    .then(({ data, headers, status }) => ({
      data:
        responseType === "arraybuffer" &&
        String(headers["content-type"] || "").indexOf("multipart/mixed") === -1
          ? decodeResponseData(data)
          : data,
      headers,
      status,
    }));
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
