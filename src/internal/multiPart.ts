import {
  StatementResponseWithAttachments,
  StatementsResponseWithAttachments,
  SendableStatement,
  Attachment,
} from "../XAPI";

export interface MultiPart {
  header: { "Content-Type": string };
  blob: Blob;
}

const crlf: string = "\r\n";

type MultiPartData = string | ArrayBuffer | ArrayBufferView;

/**
 * Parses a multipart/mixed response body into its parts.
 *
 * The first part (the Statement or StatementResult) and any other
 * application/json parts are parsed as JSON, text parts are returned as
 * strings, and all other parts are returned as ArrayBuffers so binary
 * attachments are not corrupted.
 *
 * @param data The response body. Pass the raw bytes for binary attachments to
 * survive; a string is accepted for adapters that only return text.
 * @param contentType The response Content-Type header, used for the boundary.
 */
export function parseMultiPart(
  data: MultiPartData,
  contentType?: string
): StatementResponseWithAttachments | StatementsResponseWithAttachments {
  const bytes = toBytes(data);
  const boundary =
    getBoundaryFromContentType(contentType) || getBoundaryFromBody(bytes);
  if (!boundary) {
    throw new Error("Unable to find the boundary of the multipart response");
  }

  const parsedParts: unknown[] = splitParts(bytes, boundary).map(parsePart);
  return parsedParts as
    StatementResponseWithAttachments | StatementsResponseWithAttachments;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();
const CR = 13;
const LF = 10;
const HYPHEN = 45;

function toBytes(data: MultiPartData): Uint8Array {
  if (typeof data === "string") {
    return textEncoder.encode(data);
  }
  if (ArrayBuffer.isView(data)) {
    return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  }
  return new Uint8Array(data);
}

function getBoundaryFromContentType(contentType?: string): string | undefined {
  const match = /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(contentType || "");
  return match ? match[1] || match[2] : undefined;
}

function getBoundaryFromBody(bytes: Uint8Array): string | undefined {
  // Fall back to the first delimiter line of the body: "--boundary".
  const firstLine = textDecoder
    .decode(bytes.subarray(0, Math.min(bytes.length, 1024)))
    .replace(/^\s+/, "")
    .split("\r\n")[0]
    .trim();
  return firstLine.startsWith("--") ? firstLine.substring(2) : undefined;
}

function indexOfBytes(
  haystack: Uint8Array,
  needle: Uint8Array,
  fromIndex: number
): number {
  const last = haystack.length - needle.length;
  outer: for (let i = fromIndex; i <= last; i++) {
    for (let j = 0; j < needle.length; j++) {
      if (haystack[i + j] !== needle[j]) {
        continue outer;
      }
    }
    return i;
  }
  return -1;
}

/**
 * Splits the body into the raw bytes of each part (headers and body), per RFC
 * 2046: each delimiter is CRLF "--" boundary, the CRLF belonging to the
 * delimiter rather than to the preceding part, and the last delimiter is
 * followed by "--".
 */
function splitParts(bytes: Uint8Array, boundary: string): Uint8Array[] {
  const delimiter = textEncoder.encode(`\r\n--${boundary}`);
  // Prefix a CRLF so a delimiter at the very start of the body is found too.
  const body = new Uint8Array(bytes.length + 2);
  body.set([CR, LF]);
  body.set(bytes, 2);

  const parts: Uint8Array[] = [];
  let delimiterIndex = indexOfBytes(body, delimiter, 0);
  while (delimiterIndex !== -1) {
    const afterDelimiter = delimiterIndex + delimiter.length;
    if (
      body[afterDelimiter] === HYPHEN &&
      body[afterDelimiter + 1] === HYPHEN
    ) {
      break; // Close delimiter.
    }
    // Skip any transport padding up to the end of the delimiter line.
    const lineEnd = indexOfBytes(
      body,
      delimiter.subarray(0, 2),
      afterDelimiter
    );
    if (lineEnd === -1) {
      break;
    }
    const partStart = lineEnd + 2;
    const nextDelimiterIndex = indexOfBytes(body, delimiter, partStart);
    if (nextDelimiterIndex === -1) {
      throw new Error("The multipart response is missing its close delimiter");
    }
    parts.push(body.subarray(partStart, nextDelimiterIndex));
    delimiterIndex = nextDelimiterIndex;
  }
  return parts;
}

function parsePart(part: Uint8Array): unknown {
  // Headers end at the first blank line; a part may have no headers at all.
  let headerEnd: number;
  let bodyStart: number;
  if (part[0] === CR && part[1] === LF) {
    headerEnd = 0;
    bodyStart = 2;
  } else {
    headerEnd = indexOfBytes(part, textEncoder.encode("\r\n\r\n"), 0);
    bodyStart = headerEnd + 4;
    if (headerEnd === -1) {
      headerEnd = part.length;
      bodyStart = part.length;
    }
  }

  const headers = parseHeaders(textDecoder.decode(part.subarray(0, headerEnd)));
  const body = part.subarray(bodyStart);
  // Default Content-Type of a part is text/plain (RFC 2046).
  const contentType = (headers["content-type"] || "text/plain").toLowerCase();

  if (contentType.indexOf("application/json") > -1) {
    return JSON.parse(textDecoder.decode(body));
  }
  if (contentType.startsWith("text/")) {
    return textDecoder.decode(body);
  }
  return body.slice().buffer;
}

function parseHeaders(headerText: string): Record<string, string> {
  const headers: Record<string, string> = {};
  // Unfold header lines continued with leading whitespace (RFC 5322).
  const lines = headerText.replace(/\r\n[ \t]+/g, " ").split("\r\n");
  for (const line of lines) {
    const separatorIndex = line.indexOf(":");
    if (separatorIndex > 0) {
      const name = line.substring(0, separatorIndex).trim().toLowerCase();
      headers[name] = line.substring(separatorIndex + 1).trim();
    }
  }
  return headers;
}

export function createMultiPart(
  statementish: SendableStatement | SendableStatement[],
  attachments: ArrayBuffer[]
): MultiPart {
  const blobParts: BlobPart[] = [];

  const boundary = createBoundaryIdentifier();
  const header: MultiPart["header"] = {
    "Content-Type": `multipart/mixed; boundary=${boundary}`,
  };

  // The first part of the multipart document MUST contain the Statements themselves, with type application/json.
  blobParts.push(createStatementHeader(statementish, boundary));

  const attachmentMetaArray = getAttachmentMetaForParts(
    statementish,
    attachments.length
  );

  // Add attachments to blob (The attachments must be in the same order as they appear in the statements!)
  // Per xAPI 1.0.3, SHOULD only include one copy of an Attachment's data when
  // the same Attachment is used in multiple Statements that are sent together,
  // so a part is sent only for the first attachment with a given sha2. Data
  // given again for a repeated sha2 is checked to have the same length as the
  // data sent, so a mistake in it is not hidden.
  // REF: https://github.com/adlnet/xAPI-Spec/blob/master/xAPI-Communication.md#requirements-for-attachment-statement-batches
  const sentByteLengths = new Map<string, number>();
  attachments.forEach((attachmentArrayBuffer, index) => {
    const attachmentMeta: Attachment = attachmentMetaArray[index];
    const hash = normalizeSha2(attachmentMeta.sha2);
    const sentByteLength = sentByteLengths.get(hash);
    if (sentByteLength !== undefined) {
      if (sentByteLength !== attachmentArrayBuffer.byteLength) {
        throw new Error(
          `Received different attachment data for attachments with sha2 ` +
            `${attachmentMeta.sha2}: ${sentByteLength} and ` +
            `${attachmentArrayBuffer.byteLength} byte(s).`
        );
      }
      return;
    }
    sentByteLengths.set(hash, attachmentArrayBuffer.byteLength);
    blobParts.push(createAttachmentHeader(attachmentMeta, boundary));
    blobParts.push(attachmentArrayBuffer);
  });
  blobParts.push(`${crlf}--${boundary}--${crlf}`);

  return {
    header: header,
    blob: new Blob(blobParts),
  };
}

/**
 * Returns the Attachment metadata to pair, by index, with the attachment data
 * sent as parts of the multipart body.
 *
 * Statements without attachments contribute nothing. Per xAPI 1.0.3, an
 * Attachment that has a fileUrl does not need its data sent in the request,
 * and the data of an Attachment used more than once (the same sha2) need only
 * be sent once. The attachment buffers are paired with the one of these
 * lists whose length matches the number of buffers:
 *
 * 1. every Attachment;
 * 2. the Attachments without a fileUrl;
 * 3. every Attachment, keeping only the first with each sha2;
 * 4. the Attachments without a fileUrl, keeping only the first with each sha2.
 *
 * If lists with that length would pair a buffer with different metadata, which
 * pairing is meant cannot be told, so an error is thrown rather than risk sending data under the wrong
 * hash.
 */
function getAttachmentMetaForParts(
  statementish: SendableStatement | SendableStatement[],
  attachmentCount: number
): Attachment[] {
  const statements = Array.isArray(statementish)
    ? statementish
    : [statementish];
  const allAttachmentMeta = statements.reduce<Attachment[]>(
    (acc, statement) => acc.concat(statement.attachments || []),
    []
  );
  const attachmentMetaWithoutFileUrl = allAttachmentMeta.filter(
    (attachment) => !attachment.fileUrl
  );
  const candidates: Attachment[][] = [
    allAttachmentMeta,
    attachmentMetaWithoutFileUrl,
    uniqueBySha2(allAttachmentMeta),
    uniqueBySha2(attachmentMetaWithoutFileUrl),
  ];
  const matches = candidates.filter(
    (candidate) => candidate.length === attachmentCount
  );
  if (matches.length > 0) {
    const [match] = matches;
    // Lists that pair every buffer with the same part header are equivalent.
    const isAmbiguous = matches.some(
      (other) =>
        !other.every(
          (attachment, i) =>
            normalizeSha2(attachment.sha2) === normalizeSha2(match[i].sha2) &&
            attachment.contentType === match[i].contentType
        )
    );
    if (isAmbiguous) {
      throw new Error(
        `Received ${attachmentCount} attachment(s), which could be the data ` +
          `of the attachments without a fileUrl or one copy of the data of ` +
          `each attachment with a distinct sha2. Provide attachment data, ` +
          `in order, for every attachment to remove the ambiguity.`
      );
    }
    return match;
  }
  throw new Error(
    `Received ${attachmentCount} attachment(s) but the statement(s) declare ` +
      `${allAttachmentMeta.length} attachment(s), ` +
      `${attachmentMetaWithoutFileUrl.length} of them without a fileUrl. ` +
      `Provide attachment data, in order, for every attachment, ` +
      `or for every attachment without a fileUrl ` +
      `(optionally only once for attachments sharing a sha2).`
  );
}

function uniqueBySha2(attachments: Attachment[]): Attachment[] {
  const seen = new Set<string>();
  return attachments.filter((attachment) => {
    const hash = normalizeSha2(attachment.sha2);
    if (seen.has(hash)) {
      return false;
    }
    seen.add(hash);
    return true;
  });
}

/** sha2 is a hexadecimal digest, so letter case does not change its value. */
function normalizeSha2(sha2: string): string {
  return sha2.toLowerCase();
}

function createBoundaryIdentifier(): string {
  return (
    (Math.random() + " ").substring(2, 10) +
    (Math.random() + " ").substring(2, 10)
  );
}

function createStatementHeader(
  statement: SendableStatement | SendableStatement[],
  boundary: string
): BlobPart {
  return [
    `--${boundary}`,
    // SHOULD include a Content-Type parameter in each part's header. For the first part (containing the Statement) this MUST be application/json.
    "Content-Type: application/json",
    'Content-Disposition: form-data; name="statement"',
    "",
    JSON.stringify(statement),
  ].join(crlf);
}

function createAttachmentHeader(
  attachmentMeta: Attachment,
  boundary: string
): BlobPart {
  // Per RFC 2046 the CRLF preceding a boundary is part of the delimiter, so every
  // part after the first must start with CRLF to terminate the previous part's body.
  return (
    crlf +
    [
      `--${boundary}`,
      // SHOULD include a Content-Type parameter in each part's header. For the first part (containing the Statement) this MUST be application/json.
      `Content-Type: ${attachmentMeta.contentType}`,
      // MUST include a Content-Transfer-Encoding parameter with a value of binary in each part's header after the first (Statements) part.
      "Content-Transfer-Encoding: binary",
      // MUST include an X-Experience-API-Hash parameter in each part's header after the first (Statements) part.
      `X-Experience-API-Hash: ${attachmentMeta.sha2}`,
    ].join(crlf) +
    crlf +
    crlf
  );
}
