import { AdapterFunction } from ".";
import isBinaryDocument from "./isBinaryDocument";

const fetchAdapter: AdapterFunction = async <T>({
  url,
  method,
  data,
  headers,
  binaryDocument,
}) => {
  let body = data;
  const contentType = headers["Content-Type"];
  // The header may carry parameters (such as charset) and any casing, so
  // compare only the media type itself.
  if (
    typeof contentType === "string" &&
    contentType.split(";")[0].trim().toLowerCase() === "application/json"
  ) {
    body = JSON.stringify(body);
  }
  const response = await fetch(url, {
    method,
    body,
    headers,
  });
  if (!response.ok) {
    const err = await response.text();
    throw new Error(err);
  }
  const responseHeaders = Object.fromEntries(response.headers.entries());
  const responseContentType = responseHeaders["content-type"] || "";
  // Keep binary documents and multipart attachments out of text decoding.
  if (
    (binaryDocument && isBinaryDocument(responseContentType)) ||
    responseContentType.indexOf("multipart/mixed") !== -1
  ) {
    return {
      data: (await response.arrayBuffer()) as T,
      headers: responseHeaders,
      status: response.status,
    };
  }
  let text = await response.text();
  try {
    text = JSON.parse(text);
    // eslint-disable-next-line no-empty
  } catch {}
  return {
    data: text as T,
    headers: responseHeaders,
    status: response.status,
  };
};

export default fetchAdapter;
