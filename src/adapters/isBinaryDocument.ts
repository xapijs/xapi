const textualMediaTypes = new Set([
  "application/json",
  "application/xml",
  "application/xml-dtd",
  "application/javascript",
  "application/ecmascript",
  "application/x-javascript",
  "application/x-ecmascript",
  "application/x-www-form-urlencoded",
]);

/** A document with no declared type retains the usual text/JSON decoding. */
export default function isBinaryDocument(contentType: string): boolean {
  const mediaType = contentType.split(";", 1)[0].trim().toLowerCase();
  return (
    mediaType !== "" &&
    !mediaType.startsWith("text/") &&
    !textualMediaTypes.has(mediaType) &&
    !mediaType.endsWith("+json") &&
    !mediaType.endsWith("+xml")
  );
}
