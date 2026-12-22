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
    describe("get state", () => {
      test("can get a state", () => {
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
          .then(() => {
            return xapi.getState({
              agent: testAgent,
              activityId: testActivity.id,
              stateId: testStateId,
            });
          })
          .then((result) => {
            return expect(result.data).toMatchObject(testDocument);
          });
      });

      test("can get a state with a registration", () => {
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
            registration: registration,
          })
          .then(() => {
            return xapi.getState({
              agent: testAgent,
              activityId: testActivity.id,
              stateId: testStateId,
              registration: registration,
            });
          })
          .then((response) => {
            return expect(response.data).toMatchObject(testDocument);
          });
      });
    });
  });
});
