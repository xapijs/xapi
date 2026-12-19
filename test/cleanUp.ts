// Lets an integration test remove the data it creates in the LRS, so that no
// test depends on, or has to remove, data left by another test or run.
//
// Register the cleanup at the start of the test, before creating the data:
//
//   cleanUp(() => xapi.deleteState({ agent, activityId, stateId }));
//
// Cleanups run after the test, whether it passed or failed, in the reverse of
// the order they were registered. Deleting a document that does not exist
// succeeds, so a cleanup is safe even if the test failed before creating it.

type Cleanup = () => Promise<unknown>;

const cleanups: Cleanup[] = [];

export function cleanUp(cleanup: Cleanup): void {
  cleanups.push(cleanup);
}

afterEach(async () => {
  const errors: unknown[] = [];
  while (cleanups.length > 0) {
    try {
      await cleanups.pop()();
    } catch (error) {
      errors.push(error);
    }
  }
  if (errors.length > 0) {
    throw errors[0];
  }
});
