import crypto from "crypto";
import {
  testActivity,
  testProfileId,
  testDocument,
} from "../../../../../test/constants";
import { forEachLRS } from "../../../../../test/getCredentials";
import { cleanUp } from "../../../../../test/cleanUp";

forEachLRS((xapi) => {
  describe("activity profile resource", () => {
    test("can set activity profile", () => {
      cleanUp(() =>
        xapi.deleteActivityProfile({
          activityId: testActivity.id,
          profileId: testProfileId,
        })
      );
      return xapi
        .createActivityProfile({
          activityId: testActivity.id,
          profileId: testProfileId,
          profile: {
            foo: "bar",
          },
        })
        .then(() => {
          return xapi.getActivityProfile({
            activityId: testActivity.id,
            profileId: testProfileId,
          });
        })
        .then((result) => {
          return xapi
            .setActivityProfile({
              activityId: testActivity.id,
              profileId: testProfileId,
              profile: testDocument,
              etag: result.headers.etag,
              matchHeader: "If-Match",
            })
            .then(() => {
              return xapi.getActivityProfile({
                activityId: testActivity.id,
                profileId: testProfileId,
              });
            })
            .then((result) => {
              return expect(result.data).toEqual(testDocument);
            });
        });
    });

    // Uses a new profile id, as "If-None-Match: *" fails if the profile exists.
    test("can set activity profile with text/plain content type", () => {
      const profileId = crypto.randomUUID();
      cleanUp(() =>
        xapi.deleteActivityProfile({
          activityId: testActivity.id,
          profileId: profileId,
        })
      );
      return xapi
        .setActivityProfile({
          activityId: testActivity.id,
          profileId: profileId,
          profile: testDocument.test,
          etag: "*",
          matchHeader: "If-None-Match",
          contentType: "text/plain",
        })
        .then(() => {
          return xapi.getActivityProfile({
            activityId: testActivity.id,
            profileId: profileId,
          });
        })
        .then((result) => {
          return expect(result.data).toEqual(testDocument.test);
        });
    });
  });
});
