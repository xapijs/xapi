// Integration tests make several sequential requests to live LRS sandboxes,
// which can take longer than Jest's default 5 second timeout under load.
jest.setTimeout(30000);

beforeEach(() => {
  // Add artificial delay between integration tests to avoid rate limit in SCORM Cloud
  return new Promise((resolve) => setTimeout(() => resolve(null), 250));
});
