import {
  testAgent,
  testProfileId,
  testDocument,
} from "../../../../../test/constants";
import { forEachLRS } from "../../../../../test/getCredentials";
import { cleanUp } from "../../../../../test/cleanUp";

forEachLRS((xapi) => {
  describe("agent profile resource", () => {
    test("can get an agent profile", () => {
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
          return xapi.getAgentProfile({
            agent: testAgent,
            profileId: testProfileId,
          });
        })
        .then((result) => {
          return expect(result.data).toMatchObject(testDocument);
        });
    });
  });
});
