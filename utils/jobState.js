let state = {
  status: 'idle', // idle | running | paused | done
  total: 0,
  processed: 0,
  succeeded: 0,
  failed: 0,
  errors: [],
  results: [],
};

let gatePromise = null;
let resolveGate = null;

const reset = (total) => {
  state = { status: 'running', total, processed: 0, succeeded: 0, failed: 0, errors: [], results: [] };
  gatePromise = null;
  resolveGate = null;
};

const getState = () => state;

const recordSuccess = (domain, url) => {
  state.processed += 1;
  state.succeeded += 1;
  state.results.push({ domain, url });
};

const recordFailure = (domain, message) => {
  state.processed += 1;
  state.failed += 1;
  state.errors.push({ domain, message });
};

const logError = (domain, message) => {
  state.errors.push({ domain, message });
};

const finish = () => {
  state.status = 'done';
};

const pause = () => {
  if (state.status !== 'running' || gatePromise) return;
  gatePromise = new Promise((resolve) => { resolveGate = resolve; });
  state.status = 'paused';
};

const resume = () => {
  if (!gatePromise) return;
  resolveGate();
  gatePromise = null;
  resolveGate = null;
  state.status = 'running';
};

const waitIfPaused = async () => {
  while (gatePromise) {
    await gatePromise;
  }
};

module.exports = {
  reset,
  getState,
  recordSuccess,
  recordFailure,
  logError,
  finish,
  pause,
  resume,
  waitIfPaused,
};
