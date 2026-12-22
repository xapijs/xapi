import {
  testAgent,
  testProfileId,
  testDocument,
} from "../../../../../test/constants";
import { forEachLRS } from "../../../../../test/getCredentials";
import { cleanUp } from "../../../../../test/cleanUp";

forEachLRS((xapi) => {
  describe("agent profile resource", () => {
    test("can delete an agent profile", () => {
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
        .then(() => {
          return xapi.deleteAgentProfile({
            agent: testAgent,
            profileId: testProfileId,
          });
        })
        .then((result) => {
          return expect(result.data).toBeDefined();
        });
    });
  });
});
