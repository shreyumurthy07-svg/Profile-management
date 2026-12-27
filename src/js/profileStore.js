import {
  deepClone,
  getDefaultPortfolioState,
  normalizePortfolioState,
  PROFILE_STORAGE_KEY,
} from '../utils/profileState.js';

export function createProfileStore() {
  let state = loadInitialState();
  const listeners = new Set();

  function loadInitialState() {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (saved) {
        return normalizePortfolioState(JSON.parse(saved));
      }
    } catch {
      // Ignore malformed storage and fall back to defaults
    }
    return getDefaultPortfolioState();
  }

  function persist(nextState) {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(nextState));
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        error:
          err && err.name === 'QuotaExceededError'
            ? 'Browser storage limit reached. Try a smaller image or export your backup.'
            : 'Could not save to browser storage.',
      };
    }
  }

  function notify(meta) {
    const snapshot = deepClone(state);
    listeners.forEach((fn) => fn(snapshot, meta));
  }

  return {
    getState() {
      return deepClone(state);
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    update(updater, meta = {}) {
      const draft = deepClone(state);
      const updated = updater(draft) || draft;
      const normalized = normalizePortfolioState(updated);
      const result = persist(normalized);
      if (result.ok) {
        state = normalized;
        notify({ ...meta, saved: true });
      } else {
        notify({ ...meta, saved: false, error: result.error });
      }
      return result;
    },
    replace(rawState) {
      const normalized = normalizePortfolioState(rawState);
      const result = persist(normalized);
      if (result.ok) {
        state = normalized;
        notify({ saved: true, imported: true });
      }
      return result;
    },
    reset() {
      const defaults = getDefaultPortfolioState();
      try {
        localStorage.removeItem(PROFILE_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
      state = defaults;
      notify({ saved: true, reset: true });
      return { ok: true };
    },
  };
}
