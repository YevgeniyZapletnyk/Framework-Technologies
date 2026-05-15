const REFERENCE_URL = 'http://127.0.0.1:3001/priorities';
const TIMEOUT_MS = 5000;
const RETRY_DELAYS = [1000, 2000, 4000];

let service;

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
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return response.json();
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

function getService() {
  if (!service) {
    throw new Error('Reference service has not been initialized');
  }

  return service;
}

function createReferenceService({ cache }) {
  async function loadReferenceData() {
    const cachedData = await cache.getReferenceData();

    if (cachedData) {
      return cachedData;
    }

    const freshData = await fetchJsonWithRetry(REFERENCE_URL);
    await cache.setReferenceData(freshData);

    return freshData;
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
        priorityReferenceId: match.id ?? null,
        priorityName: match.name ?? null,
        maxDays: match.maxDays ?? null,
      };
    } catch {
      return emptyReferenceDetails();
    }
  }

  return {
    getPriorityDetails,
  };
}

function emptyReferenceDetails() {
  return {
    priorityReferenceId: null,
    priorityName: null,
    maxDays: null,
  };
}

function setReferenceService(nextService) {
  service = nextService;
}

export default {
  getPriorityDetails(priority) {
    return getService().getPriorityDetails(priority);
  },
};

export { createReferenceService, setReferenceService };
