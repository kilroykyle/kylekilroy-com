// PREVIEW TEST ONLY. Never merge. Simulates a crash in Function code.
export function onRequest() {
  throw new Error('simulated failure (preview test only)');
}
