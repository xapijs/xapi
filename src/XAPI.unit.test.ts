import { testEndpoint } from "../test/constants";
import XAPI from "./XAPI";
import { toBasicAuth } from "./helpers/toBasicAuth/toBasicAuth";
import { Versions } from "./constants";

describe("xapi constructor", () => {
  beforeEach(() => {
    global.adapterFn.mockClear();
    global.adapterFn.mockResolvedValueOnce({
      headers: {
        "content-type": "application/json",
      },
    });
  });

  test("can be constructed with an endpoint", () => {
    const xapi = new XAPI({
      endpoint: testEndpoint,
      adapter: global.adapter,
    });
    xapi.getAbout();
    expect(global.adapterFn).toHaveBeenCalledWith(
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: toBasicAuth("", ""),
        }),
      })
    );
  });

  test("can be constructed with an endpoint and auth", () => {
    const xapi = new XAPI({
      endpoint: testEndpoint,
      auth: "test",
      adapter: global.adapter,
    });
    xapi.getAbout();
    expect(global.adapterFn).toHaveBeenCalledWith(
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "test",
        }),
      })
    );
  });

  test("can be constructed with an endpoint and version", () => {
    const xapi = new XAPI({
      endpoint: testEndpoint,
      version: "1.0.0",
      adapter: global.adapter,
    });
    xapi.getAbout();
    expect(global.adapterFn).toHaveBeenCalledWith(
      expect.objectContaining({
        headers: expect.objectContaining({
          "X-Experience-API-Version": "1.0.0" as Versions,
        }),
      })
    );
  });
});

describe("xapi response handling", () => {
  const multiPartBody = [
    "--abc",
    "Content-Type: application/json",
    "",
    '{"id":"x"}',
    "--abc--",
  ].join("\r\n");

  function xapiWithResponse(response: unknown): XAPI {
    return new XAPI({
      endpoint: testEndpoint,
      adapter: jest.fn().mockResolvedValue(response),
    });
  }

  test("parses multipart responses whatever the case of the Content-Type header", async () => {
    const xapi = xapiWithResponse({
      data: multiPartBody,
      headers: { "Content-Type": "multipart/mixed; boundary=abc" },
      status: 200,
    });
    const result = await xapi.getStatement({
      statementId: "x",
      attachments: true,
    });
    expect(result.data).toEqual([{ id: "x" }]);
  });

  test("leaves the response alone when the adapter returns no headers", async () => {
    const xapi = xapiWithResponse({ data: multiPartBody, status: 200 });
    const result = await xapi.getStatement({
      statementId: "x",
      attachments: true,
    });
    expect(result.data).toEqual(multiPartBody);
  });

  test("leaves the response alone when there is no Content-Type header", async () => {
    const xapi = xapiWithResponse({
      data: multiPartBody,
      headers: {},
      status: 200,
    });
    const result = await xapi.getStatement({
      statementId: "x",
      attachments: true,
    });
    expect(result.data).toEqual(multiPartBody);
  });
});
