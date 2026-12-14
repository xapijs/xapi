import {
  StatementResponseWithAttachments,
  StatementsResponseWithAttachments,
  Statement,
  Attachment,
} from "../XAPI";

export interface MultiPart {
  header: { "Content-Type": string };
  blob: Blob;
}

const crlf: string = "\r\n";

export function parseMultiPart(
  data: string
): StatementResponseWithAttachments | StatementsResponseWithAttachments {
  const boundary = data.trim().split(crlf)[0].trim();
  const parts = data
    .split(boundary)
    .map((part) => part.trim())
    .filter((part) => part !== "" && part !== "--");

  const parsedParts: Partial<
    StatementResponseWithAttachments | StatementsResponseWithAttachments
  > = [];
  for (let partIndex: number = 0; partIndex < parts.length; partIndex++) {
    const headers = {};
    const items = parts[partIndex].split(crlf);
    for (
      let headerIndex: number = 0;
      headerIndex < items.length - 2;
      headerIndex++
    ) {
      const header = items[headerIndex].split(":");
      headers[header[0]] = header[1];
    }
    let data: unknown = items[items.length - 1];
    if (headers["Content-Type"].indexOf("application/json") > -1) {
      data = JSON.parse(data as string);
    }
    parsedParts.push(data);
  }
  return parsedParts as
    StatementResponseWithAttachments | StatementsResponseWithAttachments;
}

export function createMultiPart(
  statementish: Statement | Statement[],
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
  attachments.forEach((attachmentArrayBuffer, index) => {
    /**
     * TODO: SHOULD only include one copy of an Attachment's data when the same Attachment is used in multiple Statements that are sent together.
     * REF: https://github.com/adlnet/xAPI-Spec/blob/master/xAPI-Communication.md#requirements-for-attachment-statement-batches
     * */
    const attachmentMeta: Attachment = attachmentMetaArray[index];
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
 * Attachment that has a fileUrl does not need its data sent in the request:
 * if the number of attachment buffers matches every Attachment, they are
 * paired with all of them; otherwise they are paired with only the
 * Attachments without a fileUrl.
 */
function getAttachmentMetaForParts(
  statementish: Statement | Statement[],
  attachmentCount: number
): Attachment[] {
  const statements = Array.isArray(statementish)
    ? statementish
    : [statementish];
  const allAttachmentMeta = statements.reduce<Attachment[]>(
    (acc, statement) => acc.concat(statement.attachments || []),
    []
  );
  if (attachmentCount === allAttachmentMeta.length) {
    return allAttachmentMeta;
  }
  const attachmentMetaWithoutFileUrl = allAttachmentMeta.filter(
    (attachment) => !attachment.fileUrl
  );
  if (attachmentCount === attachmentMetaWithoutFileUrl.length) {
    return attachmentMetaWithoutFileUrl;
  }
  throw new Error(
    `Received ${attachmentCount} attachment(s) but the statement(s) declare ` +
      `${allAttachmentMeta.length} attachment(s), ` +
      `${attachmentMetaWithoutFileUrl.length} of them without a fileUrl. ` +
      `Provide attachment data, in order, for every attachment, ` +
      `or for every attachment without a fileUrl.`
  );
}

function createBoundaryIdentifier(): string {
  return (
    (Math.random() + " ").substring(2, 10) +
    (Math.random() + " ").substring(2, 10)
  );
}

function createStatementHeader(
  statement: Statement | Statement[],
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
