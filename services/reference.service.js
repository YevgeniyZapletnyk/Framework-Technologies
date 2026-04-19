import { readJsonFile, writeAtomic } from '#utils/file';
import { CACHE_FILE } from '#utils/paths';

const REFERENCE_URL = 'http://127.0.0.1:3001/priorities';
const TTL_MS = 120 * 1000;
const TIMEOUT_MS = 5000;
const RETRY_DELAYS = [1000, 2000, 4000];

async function delay(ms) {
  await new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function fetchJsonWithRetry(url) {
  let lastError;

  for (let attempt = 0; attempt < RETRY_DELAYS.length; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const text = await response.text();
      const normalizedText = text.trim();

      if (!normalizedText) {
        throw new Error('Empty response body');
      }

      const data = JSON.parse(normalizedText);

      if (!Array.isArray(data)) {
        throw new Error('Reference response must be an array');
      }

      return data;
    } catch (error) {
      lastError = error;

      if (attempt < RETRY_DELAYS.length - 1) {
        await delay(RETRY_DELAYS[attempt]);
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  throw lastError;
}

async function getCachedReference() {
  const cache = await readJsonFile(CACHE_FILE, null);

  if (!cache || !cache.cachedAt || !Array.isArray(cache.data)) {
    return null;
  }

  const age = Date.now() - new Date(cache.cachedAt).getTime();

  if (age > TTL_MS) {
    return null;
  }

  return cache.data;
}

async function loadReferenceData() {
  const cachedData = await getCachedReference();

  if (cachedData) {
    return cachedData;
  }

  const freshData = await fetchJsonWithRetry(REFERENCE_URL);

  await writeAtomic(CACHE_FILE, {
    cachedAt: new Date().toISOString(),
    data: freshData,
  });

  return freshData;
}

function emptyReferenceDetails() {
  return {
    priorityReferenceId: null,
    priorityName: null,
    maxDays: null,
  };
}

async function getPriorityDetails(priority) {
  try {
    const referenceData = await loadReferenceData();

    const match = referenceData.find(
      (item) =>
        String(item.name).toLowerCase() === String(priority).toLowerCase(),
    );

    if (!match) {
      return emptyReferenceDetails();
    }

    return {
      priorityReferenceId:
        match.id !== undefined && match.id !== null ? Number(match.id) : null,
      priorityName: match.name ?? null,
      maxDays:
        match.maxDays !== undefined && match.maxDays !== null
          ? Number(match.maxDays)
          : null,
    };
  } catch {
    return emptyReferenceDetails();
  }
}

export default {
  getPriorityDetails,
};
