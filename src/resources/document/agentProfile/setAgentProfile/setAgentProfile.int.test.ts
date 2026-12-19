import crypto from "crypto";
import {
  testAgent,
  testProfileId,
  testDocument,
} from "../../../../../test/constants";
import { forEachLRS } from "../../../../../test/getCredentials";
import { cleanUp } from "../../../../../test/cleanUp";

forEachLRS((xapi) => {
  describe("agent profile resource", () => {
    test("can set agent profile", () => {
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
          return xapi.setAgentProfile({
            agent: testAgent,
            profileId: testProfileId,
            profile: testDocument,
            etag: result.headers.etag,
            matchHeader: "If-Match",
          });
        })
        .then((result) => {
          return expect(result.data).toBeDefined();
        });
    });

    // Uses a new profile id, as "If-None-Match: *" fails if the profile exists.
    test("can set agent profile with text/plain content type", () => {
      const profileId = crypto.randomUUID();
      cleanUp(() =>
        xapi.deleteAgentProfile({
          agent: testAgent,
          profileId: profileId,
        })
      );
      return xapi
        .setAgentProfile({
          agent: testAgent,
          profileId: profileId,
          profile: testDocument.test,
          etag: "*",
          matchHeader: "If-None-Match",
          contentType: "text/plain",
        })
        .then((result) => {
          return expect(result.data).toBeDefined();
        });
    });
  });
});
