import crypto from "crypto";
import {
  testAgent,
  testActivity,
  testStateId,
  testDocument,
} from "../../../../../test/constants";
import { forEachLRS } from "../../../../../test/getCredentials";
import { cleanUp } from "../../../../../test/cleanUp";

forEachLRS((xapi) => {
  describe("state resource", () => {
    describe("create state", () => {
      test("can create state", () => {
        cleanUp(() =>
          xapi.deleteState({
            agent: testAgent,
            activityId: testActivity.id,
            stateId: testStateId,
          })
        );
        return xapi
          .createState({
            agent: testAgent,
            activityId: testActivity.id,
            stateId: testStateId,
            state: testDocument,
          })
          .then((result) => {
            return expect(result.data).toBeDefined();
          });
      });

      test("can create state with registration", () => {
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
          .createState({
            agent: testAgent,
            activityId: testActivity.id,
            stateId: testStateId,
            state: testDocument,
            registration,
          })
          .then((response) => {
            return expect(response.data).toBeDefined();
          });
      });

      test("can add to a state using an etag", () => {
        const stateId = new Date().getTime().toString();
        cleanUp(() =>
          xapi.deleteState({
            agent: testAgent,
            activityId: testActivity.id,
            stateId: stateId,
          })
        );
        return xapi
          .createState({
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
            return xapi.createState({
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
              y: "bar",
              z: "faz",
            });
          });
      });
    });
  });
});
