import {
  testAttachmentArrayBuffer,
  testAttachmentContent,
  testMultiPartData,
  testStatementWithEmbeddedAttachments,
} from "../../test/constants";
import { testIf, isNode } from "../../test/jestUtils";
import { createMultiPart, parseMultiPart } from "./multiPart";

testIf(!isNode())("creates a multi-part payload", () => {
  const multiPart = createMultiPart(testStatementWithEmbeddedAttachments, [
    testAttachmentArrayBuffer,
  ]);
  expect(multiPart.header["Content-Type"]).toContain(
    "multipart/mixed; boundary="
  );
  expect(multiPart.blob).toBeInstanceOf(Blob);
});

testIf(!isNode())(
  "creates a multi-part payload with multiple statements",
  () => {
    const multiPart = createMultiPart(
      [
        testStatementWithEmbeddedAttachments,
        testStatementWithEmbeddedAttachments,
      ],
      [testAttachmentArrayBuffer, testAttachmentArrayBuffer]
    );
    expect(multiPart.header["Content-Type"]).toContain(
      "multipart/mixed; boundary="
    );
    expect(multiPart.blob).toBeInstanceOf(Blob);
  }
);

test("parses a multi-part payload", () => {
  const payload = testMultiPartData;

  const parsed = parseMultiPart(payload);
  expect(parsed[0]).toEqual(testStatementWithEmbeddedAttachments);
  expect(parsed[1]).toEqual(testAttachmentContent);
});

function readBlobAsText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

testIf(!isNode())(
  "precedes every part delimiter with CRLF when sending multiple attachments",
  async () => {
    const statements = [
      testStatementWithEmbeddedAttachments,
      testStatementWithEmbeddedAttachments,
    ];
    const multiPart = createMultiPart(statements, [
      testAttachmentArrayBuffer,
      testAttachmentArrayBuffer,
    ]);
    const boundary = multiPart.header["Content-Type"].split("boundary=")[1];
    const attachment = testStatementWithEmbeddedAttachments.attachments[0];
    const attachmentPart = [
      `\r\n--${boundary}`,
      `Content-Type: ${attachment.contentType}`,
      "Content-Transfer-Encoding: binary",
      `X-Experience-API-Hash: ${attachment.sha2}`,
      "",
      testAttachmentContent,
    ].join("\r\n");
    const expected =
      [
        `--${boundary}`,
        "Content-Type: application/json",
        'Content-Disposition: form-data; name="statement"',
        "",
        JSON.stringify(statements),
      ].join("\r\n") +
      attachmentPart +
      attachmentPart +
      `\r\n--${boundary}--\r\n`;

    const body = await readBlobAsText(multiPart.blob);
    expect(body).toEqual(expected);
    // Statement part, two attachment parts and the closing "--\r\n"
    expect(body.split(`\r\n--${boundary}`)).toHaveLength(4);
  }
);
