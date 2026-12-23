import crypto from "crypto";
import {
  testAgent,
  testActivity,
  testStateId,
  testDocument,
  testStateIdTextPlain,
} from "../../../../../test/constants";
import { forEachLRS } from "../../../../../test/getCredentials";
import { cleanUp } from "../../../../../test/cleanUp";

forEachLRS((xapi) => {
  describe("state resource", () => {
    describe("set state", () => {
      test("can set state", () => {
        cleanUp(() =>
          xapi.deleteState({
            agent: testAgent,
            activityId: testActivity.id,
            stateId: testStateId,
          })
        );
        return xapi
          .setState({
            agent: testAgent,
            activityId: testActivity.id,
            stateId: testStateId,
            state: testDocument,
          })
          .then((result) => {
            return expect(result.data).toBeDefined();
          });
      });

      test("can set state with registration", () => {
        const registration = crypto.randomUUID();
        cleanUp(() =>
          xapi.deleteState({
            agent: testAgent,
            activityId: testActivity.id,
            stateId: testStateId,
            registration,
          })
        );
        return xapi
          .setState({
            agent: testAgent,
            activityId: testActivity.id,
            stateId: testStateId,
            state: testDocument,
            registration,
          })
          .then((result) => {
            return expect(result.data).toBeDefined();
          });
      });

      test("can set state with text/plain content type", () => {
        cleanUp(() =>
          xapi.deleteState({
            agent: testAgent,
            activityId: testActivity.id,
            stateId: testStateIdTextPlain,
          })
        );
        return xapi
          .setState({
            agent: testAgent,
            activityId: testActivity.id,
            stateId: testStateIdTextPlain,
            state: testDocument.test,
            contentType: "text/plain",
          })
          .then((result) => {
            return expect(result.data).toBeDefined();
          });
      });

      test("round-trips binary state as an ArrayBuffer", async () => {
        const stateId = crypto.randomUUID();
        const params = {
          agent: testAgent,
          activityId: testActivity.id,
          stateId,
        };
        const bytes = new Uint8Array([0x89, 0xff, 0x00, 0xfe]);
        await xapi.setState({
          ...params,
          state: bytes.buffer,
          contentType: "application/octet-stream",
        });
        try {
          const { data } = await xapi.getState(params);
          expect(data).toBeInstanceOf(ArrayBuffer);
          expect(new Uint8Array(data as ArrayBuffer)).toEqual(bytes);
        } finally {
          await xapi.deleteState(params);
        }
      });

      test("can set a state using an etag", () => {
        const stateId = new Date().getTime().toString();
        cleanUp(() =>
          xapi.deleteState({
            agent: testAgent,
            activityId: testActivity.id,
            stateId: stateId,
          })
        );
        return xapi
          .setState({
            agent: testAgent,
            activityId: testActivity.id,
            stateId: stateId,
            state: {
              x: "foo",
              y: "bar",
            },
          })
          .then(() => {
            return xapi.getState({
              agent: testAgent,
              activityId: testActivity.id,
              stateId: stateId,
            });
          })
          .then((response) => {
            return xapi.setState({
              agent: testAgent,
              activityId: testActivity.id,
              stateId: stateId,
              state: {
                x: "bash",
                z: "faz",
              },
              etag: response.headers.etag,
              matchHeader: "If-Match",
            });
          })
          .then(() => {
            return xapi.getState({
              agent: testAgent,
              activityId: testActivity.id,
              stateId: stateId,
            });
          })
          .then((response) => {
            return expect(response.data).toEqual({
              x: "bash",
              z: "faz",
            });
          });
      });
    });
  });
});
