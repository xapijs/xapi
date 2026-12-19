import {
  testAgent,
  testProfileId,
  testDocument,
} from "../../../../../test/constants";
import { forEachLRS } from "../../../../../test/getCredentials";
import { cleanUp } from "../../../../../test/cleanUp";

forEachLRS((xapi) => {
  describe("agent profile resource", () => {
    test("can create agent profile", () => {
      cleanUp(() =>
        xapi.deleteAgentProfile({
          agent: testAgent,
          profileId: testProfileId,
        })
      );
      return xapi
        .createAgentProfile({
          agent: testAgent,
          profileId: testProfileId,
          profile: testDocument,
        })
        .then((result) => {
          return expect(result.data).toBeDefined();
        });
    });
  });
});
