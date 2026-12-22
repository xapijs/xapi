// Integration tests make several sequential requests to a live LRS, which can
// take longer than Jest's default 5 second timeout under load.
jest.setTimeout(30000);

// Optional pause before each integration test, in milliseconds. Hosted LRS
// sandboxes such as SCORM Cloud rate limit requests, so CI sets this when it
// tests against them. A local LRS needs no pause.
const requestDelay = Number(process.env.LRS_REQUEST_DELAY_MS) || 0;

if (requestDelay > 0) {
  beforeEach(() => {
    return new Promise((resolve) =>
      setTimeout(() => resolve(null), requestDelay)
    );
  });
}
