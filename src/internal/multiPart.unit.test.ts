import { Attachment, Statement } from "../XAPI";
import {
  testAttachment,
  testAttachmentArrayBuffer,
  testAttachmentContent,
  testMultiPartData,
  testStatement,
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

describe("parseMultiPart", () => {
  const encoder = new TextEncoder();

  function concatBytes(...chunks: (string | Uint8Array)[]): Uint8Array {
    const arrays = chunks.map((chunk) =>
      typeof chunk === "string" ? encoder.encode(chunk) : chunk
    );
    const result = new Uint8Array(
      arrays.reduce((length, array) => length + array.length, 0)
    );
    let offset = 0;
    arrays.forEach((array) => {
      result.set(array, offset);
      offset += array.length;
    });
    return result;
  }

  test("parses a multi-part payload", () => {
    const parsed = parseMultiPart(testMultiPartData);
    expect(parsed[0]).toEqual(testStatementWithEmbeddedAttachments);
    expect(parsed[1]).toEqual(testAttachmentContent);
  });

  test("parses a multi-part payload given as bytes", () => {
    const parsed = parseMultiPart(encoder.encode(testMultiPartData).buffer);
    expect(parsed[0]).toEqual(testStatementWithEmbeddedAttachments);
    expect(parsed[1]).toEqual(testAttachmentContent);
  });

  test("parses headers case-insensitively and keeps colons in values", () => {
    const payload = [
      "--abc",
      "content-type: application/json",
      "",
      JSON.stringify(testStatement),
      "--abc",
      "CONTENT-TYPE:   text/plain; charset=utf-8",
      "X-Experience-API-Hash: abc:def",
      "",
      "hello: world",
      "--abc--",
      "",
    ].join("\r\n");
    const parsed = parseMultiPart(payload, "multipart/mixed; boundary=abc");
    expect(parsed[0]).toEqual(testStatement);
    expect(parsed[1]).toEqual("hello: world");
  });

  test("parses bodies spanning multiple lines", () => {
    const prettyStatement = JSON.stringify(testStatement, null, 2);
    const multiLineText = "line one\r\nline two\r\n\r\nline four";
    const payload = [
      "--abc",
      "Content-Type: application/json",
      "",
      prettyStatement,
      "--abc",
      "Content-Type: text/plain",
      "",
      multiLineText,
      "--abc--",
    ].join("\r\n");
    const parsed = parseMultiPart(payload, "multipart/mixed; boundary=abc");
    expect(parsed[0]).toEqual(testStatement);
    expect(parsed[1]).toEqual(multiLineText);
  });

  test("uses the boundary from the Content-Type header", () => {
    // The body's preamble looks like a delimiter, but the header is authoritative.
    const payload = [
      "--not-the-boundary",
      "--real boundary",
      "Content-Type: application/json",
      "",
      JSON.stringify(testStatement),
      "--real boundary--",
    ].join("\r\n");
    const parsed = parseMultiPart(
      payload,
      'multipart/mixed; boundary="real boundary"'
    );
    expect(parsed).toEqual([testStatement]);
  });

  test("keeps binary attachments as bytes", () => {
    const binary = new Uint8Array([
      0, 255, 13, 10, 45, 45, 200, 13, 10, 13, 10,
    ]);
    const payload = concatBytes(
      "--abc\r\nContent-Type: application/json\r\n\r\n",
      JSON.stringify(testStatement),
      "\r\n--abc\r\nContent-Type: application/octet-stream\r\n" +
        "Content-Transfer-Encoding: binary\r\n\r\n",
      binary,
      "\r\n--abc\r\nContent-Type: text/plain\r\n\r\n",
      testAttachmentContent,
      "\r\n--abc--\r\n"
    );
    const parsed = parseMultiPart(payload, "multipart/mixed; boundary=abc");
    expect(parsed[0]).toEqual(testStatement);
    expect(parsed[1]).toBeInstanceOf(ArrayBuffer);
    expect(new Uint8Array(parsed[1] as ArrayBuffer)).toEqual(binary);
    expect(parsed[2]).toEqual(testAttachmentContent);
  });

  test("treats a part without headers as text/plain", () => {
    const payload = "--abc\r\n\r\nno headers here\r\n--abc--";
    expect(parseMultiPart(payload, "multipart/mixed; boundary=abc")).toEqual([
      "no headers here",
    ]);
  });

  test("treats a part with no blank line after its headers as empty", () => {
    const payload = "--abc\r\nContent-Type: text/plain\r\n--abc--";
    expect(parseMultiPart(payload, "multipart/mixed; boundary=abc")).toEqual([
      "",
    ]);
  });

  test("ignores header lines without a colon", () => {
    const payload = [
      "--abc",
      "not a header",
      "Content-Type: application/json",
      "",
      JSON.stringify(testStatement),
      "--abc--",
    ].join("\r\n");
    expect(parseMultiPart(payload, "multipart/mixed; boundary=abc")).toEqual([
      testStatement,
    ]);
  });

  test("returns no parts when the body ends after a delimiter", () => {
    expect(parseMultiPart("--abc", "multipart/mixed; boundary=abc")).toEqual(
      []
    );
  });

  test("throws when the close delimiter is missing", () => {
    const payload = "--abc\r\nContent-Type: text/plain\r\n\r\nhello";
    expect(() =>
      parseMultiPart(payload, "multipart/mixed; boundary=abc")
    ).toThrow("missing its close delimiter");
  });

  test("throws when the boundary cannot be found", () => {
    expect(() => parseMultiPart("not multipart", "multipart/mixed")).toThrow(
      "Unable to find the boundary"
    );
  });
});

testIf(!isNode())("parses a payload created by createMultiPart", async () => {
  const multiPart = createMultiPart(testStatementWithEmbeddedAttachments, [
    testAttachmentArrayBuffer,
  ]);
  const parsed = parseMultiPart(
    await readBlobAsText(multiPart.blob),
    multiPart.header["Content-Type"]
  );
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
    const attachment = testStatementWithEmbeddedAttachments.attachments[0];
    const otherAttachment: Attachment = {
      ...attachment,
      sha2: "b".repeat(64),
    };
    const statements = [
      testStatementWithEmbeddedAttachments,
      {
        ...testStatementWithEmbeddedAttachments,
        attachments: [otherAttachment],
      },
    ];
    const multiPart = createMultiPart(statements, [
      testAttachmentArrayBuffer,
      testAttachmentArrayBuffer,
    ]);
    const boundary = multiPart.header["Content-Type"].split("boundary=")[1];
    const attachmentPart = (sha2: string) =>
      [
        `\r\n--${boundary}`,
        `Content-Type: ${attachment.contentType}`,
        "Content-Transfer-Encoding: binary",
        `X-Experience-API-Hash: ${sha2}`,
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
      attachmentPart(attachment.sha2) +
      attachmentPart(otherAttachment.sha2) +
      `\r\n--${boundary}--\r\n`;

    const body = await readBlobAsText(multiPart.blob);
    expect(body).toEqual(expected);
    // Statement part, two attachment parts and the closing "--\r\n"
    expect(body.split(`\r\n--${boundary}`)).toHaveLength(4);
  }
);

describe("attachment metadata pairing", () => {
  const otherAttachment: Attachment = {
    ...testAttachment,
    contentType: "text/csv",
    sha2: "b".repeat(64),
  };
  const fileUrlAttachment: Attachment = {
    ...testAttachment,
    contentType: "image/png",
    sha2: "c".repeat(64),
    fileUrl: "https://example.com/image.png",
  };
  const withAttachments = (...attachments: Attachment[]): Statement => ({
    ...testStatement,
    attachments,
  });

  async function getPartHashes(blob: Blob): Promise<string[]> {
    const body = await readBlobAsText(blob);
    return (body.match(/X-Experience-API-Hash: (\w+)/g) || []).map(
      (header) => header.split(": ")[1]
    );
  }

  testIf(!isNode())("skips statements without attachments", async () => {
    const multiPart = createMultiPart(
      [
        testStatement,
        withAttachments(testAttachment),
        testStatement,
        withAttachments(otherAttachment),
      ],
      [testAttachmentArrayBuffer, testAttachmentArrayBuffer]
    );
    expect(await getPartHashes(multiPart.blob)).toEqual([
      testAttachment.sha2,
      otherAttachment.sha2,
    ]);
  });

  testIf(!isNode())(
    "skips attachments with a fileUrl when their data is not provided",
    async () => {
      const multiPart = createMultiPart(
        [
          withAttachments(fileUrlAttachment, testAttachment),
          withAttachments(otherAttachment),
        ],
        [testAttachmentArrayBuffer, testAttachmentArrayBuffer]
      );
      expect(await getPartHashes(multiPart.blob)).toEqual([
        testAttachment.sha2,
        otherAttachment.sha2,
      ]);
    }
  );

  testIf(!isNode())(
    "includes attachments with a fileUrl when their data is provided",
    async () => {
      const multiPart = createMultiPart(
        withAttachments(fileUrlAttachment, testAttachment),
        [testAttachmentArrayBuffer, testAttachmentArrayBuffer]
      );
      expect(await getPartHashes(multiPart.blob)).toEqual([
        fileUrlAttachment.sha2,
        testAttachment.sha2,
      ]);
    }
  );

  testIf(!isNode())(
    "sends one copy of attachment data shared by multiple statements",
    async () => {
      const multiPart = createMultiPart(
        [
          withAttachments(testAttachment),
          withAttachments(otherAttachment, testAttachment),
        ],
        [
          testAttachmentArrayBuffer,
          testAttachmentArrayBuffer,
          testAttachmentArrayBuffer,
        ]
      );
      expect(await getPartHashes(multiPart.blob)).toEqual([
        testAttachment.sha2,
        otherAttachment.sha2,
      ]);
    }
  );

  testIf(!isNode())(
    "accepts one copy of attachment data shared by multiple statements",
    async () => {
      const multiPart = createMultiPart(
        [
          withAttachments(testAttachment),
          withAttachments(otherAttachment, testAttachment),
        ],
        [testAttachmentArrayBuffer, testAttachmentArrayBuffer]
      );
      expect(await getPartHashes(multiPart.blob)).toEqual([
        testAttachment.sha2,
        otherAttachment.sha2,
      ]);
    }
  );

  testIf(!isNode())(
    "accepts one copy of shared attachment data alongside fileUrl attachments",
    async () => {
      const multiPart = createMultiPart(
        [
          withAttachments(fileUrlAttachment, testAttachment),
          withAttachments(testAttachment, fileUrlAttachment),
        ],
        [testAttachmentArrayBuffer]
      );
      expect(await getPartHashes(multiPart.blob)).toEqual([
        testAttachment.sha2,
      ]);
    }
  );

  testIf(!isNode())(
    "sends one part, framed by CRLF delimiters, for identical statements",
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
      const expected =
        [
          `--${boundary}`,
          "Content-Type: application/json",
          'Content-Disposition: form-data; name="statement"',
          "",
          JSON.stringify(statements),
        ].join("\r\n") +
        [
          `\r\n--${boundary}`,
          `Content-Type: ${attachment.contentType}`,
          "Content-Transfer-Encoding: binary",
          `X-Experience-API-Hash: ${attachment.sha2}`,
          "",
          testAttachmentContent,
        ].join("\r\n") +
        `\r\n--${boundary}--\r\n`;
      expect(await readBlobAsText(multiPart.blob)).toEqual(expected);
    }
  );

  testIf(!isNode())(
    "treats sha2 values that differ only in letter case as the same",
    async () => {
      const upperCaseAttachment: Attachment = {
        ...testAttachment,
        sha2: testAttachment.sha2.toUpperCase(),
      };
      const multiPart = createMultiPart(
        [withAttachments(testAttachment), withAttachments(upperCaseAttachment)],
        [testAttachmentArrayBuffer]
      );
      expect(await getPartHashes(multiPart.blob)).toEqual([
        testAttachment.sha2,
      ]);
    }
  );

  test("throws when the attachment data could be paired in different ways", () => {
    // Two buffers could be the data of [other, other] (the attachments without
    // a fileUrl) or of [fileUrlAttachment, other] (one copy of each sha2).
    expect(() =>
      createMultiPart(
        [
          withAttachments(fileUrlAttachment, otherAttachment),
          withAttachments(otherAttachment),
        ],
        [testAttachmentArrayBuffer, testAttachmentArrayBuffer]
      )
    ).toThrow("which could be the data");
  });

  test("throws when repeated attachments are given data of different lengths", () => {
    expect(() =>
      createMultiPart(
        [withAttachments(testAttachment), withAttachments(testAttachment)],
        [testAttachmentArrayBuffer, new ArrayBuffer(1)]
      )
    ).toThrow("Received different attachment data");
  });

  test("throws when the attachment data does not match the attachments", () => {
    expect(() =>
      createMultiPart(
        [testStatement, withAttachments(testAttachment)],
        [testAttachmentArrayBuffer, testAttachmentArrayBuffer]
      )
    ).toThrow("Received 2 attachment(s)");
  });
});
