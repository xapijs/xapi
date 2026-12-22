import crypto from "crypto";
import {
  testActivity,
  testDocument,
  testProfileId,
} from "../../../../../test/constants";
import { forEachLRS } from "../../../../../test/getCredentials";
import { cleanUp } from "../../../../../test/cleanUp";

forEachLRS((xapi) => {
  describe("activity profile resource", () => {
    test("can delete an activity profile", () => {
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
          profile: testDocument,
        })
        .then(() => {
          return xapi.deleteActivityProfile({
            activityId: testActivity.id,
            profileId: testProfileId,
          });
        })
        .then((result) => {
          return expect(result.data).toBeDefined();
        });
    });

    test("can delete an activity profile with an etag", () => {
      const profileId = crypto.randomUUID();
      cleanUp(() =>
        xapi.deleteActivityProfile({
          activityId: testActivity.id,
          profileId: profileId,
        })
      );
      return xapi
        .createActivityProfile({
          activityId: testActivity.id,
          profileId: profileId,
          profile: testDocument,
        })
        .then(() => {
          return xapi.getActivityProfile({
            activityId: testActivity.id,
            profileId: profileId,
          });
        })
        .then((response) => {
          return xapi.deleteActivityProfile({
            activityId: testActivity.id,
            profileId: profileId,
            etag: response.headers.etag,
          });
        })
        .then((response) => {
          return expect(response.data).toBeDefined();
        });
    });
  });
});
