/** A document with no declared type retains the usual text/JSON decoding. */
export default function isBinaryDocument(contentType: string): boolean {
  const mediaType = contentType.split(";", 1)[0].trim().toLowerCase();
  return (
    mediaType !== "" &&
    !mediaType.startsWith("text/") &&
    mediaType !== "application/json" &&
    !mediaType.endsWith("+json")
  );
}
