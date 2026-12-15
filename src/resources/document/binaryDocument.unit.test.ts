import XAPI from "../../XAPI";
import {
  testActivity,
  testAgent,
  testEndpoint,
  testProfileId,
  testStateId,
} from "../../../test/constants";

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

  test.each([
    ["application/json; charset=utf-8", '{"known":true}', { known: true }],
    ["text/plain; charset=utf-8", "résumé", "résumé"],
  ])("retains %s decoding", async (contentType, text, expected) => {
    mockFetch.mockResolvedValueOnce({
      headers: new Headers({ "Content-Type": contentType }),
      ok: true,
      status: 200,
      text: () => Promise.resolve(text),
      arrayBuffer: () => Promise.resolve(new TextEncoder().encode(text).buffer),
    } as Response);
    const { data } = await getDocument(xapi);
    expect(data).toEqual(expected);
  });
});
