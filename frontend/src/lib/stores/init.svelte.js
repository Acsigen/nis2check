import * as repository from '../repository/storage.js';

// Initialization state
let initialized = $state(repository.isInitialized());
let loading = $state(false);
let error = $state(null);

function setInitialized(value) {
  initialized = value;
  if (value) {
    repository.setInitialized();
  }
}

function setLoading(value) {
  loading = value;
}

function setError(value) {
  error = value;
}

function reset() {
  repository.clearAll();
  initialized = false;
  loading = false;
  error = null;
}

export function getInitStore() {
  return {
    get initialized() { return initialized; },
    get loading() { return loading; },
    get error() { return error; },
    setInitialized,
    setLoading,
    setError,
    reset
  };
}
