import {
  testActivity,
  testProfileId,
  testDocument,
} from "../../../../../test/constants";
import { forEachLRS } from "../../../../../test/getCredentials";
import { cleanUp } from "../../../../../test/cleanUp";

forEachLRS((xapi) => {
  describe("activity profile resource", () => {
    test("can get an activity profile", () => {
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
          return xapi.getActivityProfile({
            activityId: testActivity.id,
            profileId: testProfileId,
          });
        })
        .then((result) => {
          return expect(result.data).toMatchObject(testDocument);
        });
    });
  });
});
