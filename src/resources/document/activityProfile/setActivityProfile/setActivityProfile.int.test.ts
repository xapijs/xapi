import {
  testActivity,
  testProfileId,
  testDocument,
  testProfileIdTextPlain,
} from "../../../../../test/constants";
import { forEachLRS } from "../../../../../test/getCredentials";

forEachLRS((xapi) => {
  describe("activity profile resource", () => {
    test("can set activity profile", () => {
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

    // Deletes the profile first, so the test does not depend on a profile left
    // by an earlier run: "If-Match: *" fails when no profile exists.
    test("can set activity profile with text/plain content type", () => {
      return xapi
        .deleteActivityProfile({
          activityId: testActivity.id,
          profileId: testProfileIdTextPlain,
        })
        .then(() => {
          return xapi.setActivityProfile({
            activityId: testActivity.id,
            profileId: testProfileIdTextPlain,
            profile: testDocument.test,
            etag: "*",
            matchHeader: "If-None-Match",
            contentType: "text/plain",
          });
        })
        .then(() => {
          return xapi.getActivityProfile({
            activityId: testActivity.id,
            profileId: testProfileIdTextPlain,
          });
        })
        .then((result) => {
          return expect(result.data).toEqual(testDocument.test);
        });
    });
  });
});
