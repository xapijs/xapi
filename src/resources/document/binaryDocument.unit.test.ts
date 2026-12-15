import axios from "axios";
import XAPI from "../../XAPI";
import {
  testActivity,
  testAgent,
  testEndpoint,
  testProfileId,
  testStateId,
} from "../../../test/constants";
import { isEdgeRuntime, testIf } from "../../../test/jestUtils";

const cases: [string, (xapi: XAPI) => Promise<{ data: unknown }>][] = [
  [
    "state",
    (xapi) =>
      xapi.getState({
        agent: testAgent,
        activityId: testActivity.id,
        stateId: testStateId,
      }),
  ],
  [
    "activity profile",
    (xapi) =>
      xapi.getActivityProfile({
        activityId: testActivity.id,
        profileId: testProfileId,
      }),
  ],
  [
    "agent profile",
    (xapi) =>
      xapi.getAgentProfile({ agent: testAgent, profileId: testProfileId }),
  ],
];

const bytes = new Uint8Array([0x89, 0x50, 0xff, 0x00, 0xfe]);
const mockFetch = fetch as jest.MockedFn<typeof fetch>;
const textualResponses = [
  ["application/json; charset=utf-8", '{"known":true}', { known: true }],
  ["text/plain; charset=utf-8", "résumé", "résumé"],
  ["Application/XML; charset=utf-8", "<a/>", "<a/>"],
  ["application/atom+xml", "<feed/>", "<feed/>"],
  ["image/svg+xml", "<svg/>", "<svg/>"],
  ["application/javascript", "let n = 1;", "let n = 1;"],
  ["application/x-javascript", "let n = 1;", "let n = 1;"],
  ["application/x-www-form-urlencoded", "name=xapi", "name=xapi"],
  ["", "legacy text", "legacy text"],
] as const;

describe.each(cases)("%s document", (_name, getDocument) => {
  const xapi = new XAPI({ endpoint: testEndpoint, adapter: "fetch" });

  test.each(["image/png", "Application/Octet-Stream; x=y", "multipart/mixed"])(
    "preserves %s bytes",
    async (contentType) => {
      mockFetch.mockResolvedValueOnce({
        headers: new Headers({ "Content-Type": contentType }),
        ok: true,
        status: 200,
        arrayBuffer: () => Promise.resolve(bytes.buffer),
        text: () => Promise.resolve(new TextDecoder().decode(bytes)),
      } as Response);
      const { data } = await getDocument(xapi);
      expect(data).toBeInstanceOf(ArrayBuffer);
      expect(new Uint8Array(data as ArrayBuffer)).toEqual(bytes);
    }
  );

  test.each(textualResponses)(
    "retains %s decoding",
    async (contentType, text, expected) => {
      mockFetch.mockResolvedValueOnce({
        headers: new Headers(
          contentType ? { "Content-Type": contentType } : {}
        ),
        ok: true,
        status: 200,
        text: () => Promise.resolve(text),
        arrayBuffer: () =>
          Promise.resolve(new TextEncoder().encode(text).buffer),
      } as Response);
      const { data } = await getDocument(xapi);
      expect(data).toEqual(expected);
    }
  );

  testIf(!isEdgeRuntime())(
    "retains the same textual formats with Axios",
    async () => {
      const client = new XAPI({ endpoint: testEndpoint, adapter: "axios" });
      for (const [contentType, text, expected] of textualResponses) {
        (axios.request as jest.Mock).mockResolvedValueOnce({
          data: new TextEncoder().encode(text).buffer,
          headers: contentType ? { "content-type": contentType } : {},
          status: 200,
        });
        const { data } = await getDocument(client);
        expect(data).toEqual(expected);
      }
    }
  );
});
