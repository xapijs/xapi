// Lets an integration test remove the data it creates in the LRS, so that no
// test depends on, or has to remove, data left by another test or run.
//
// Register the cleanup at the start of the test, before creating the data:
//
//   cleanUp(() => xapi.deleteState({ agent, activityId, stateId }));
//
// Cleanups run after the test, whether it passed or failed, in the reverse of
// the order they were registered. A cleanup that fails fails the test.
// Deleting a document that does not exist succeeds, so a cleanup is safe even
// if the test failed before creating it.

type Cleanup = () => Promise<unknown>;

const cleanups: Cleanup[] = [];

export function cleanUp(cleanup: Cleanup): void {
  cleanups.push(cleanup);
}

afterEach(async () => {
  // Takes the whole list first, so cleanups never carry over to the next test,
  // even if one fails.
  for (const cleanup of cleanups.splice(0).reverse()) {
    await cleanup();
  }
});
