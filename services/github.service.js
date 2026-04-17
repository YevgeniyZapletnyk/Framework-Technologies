const GITHUB_API_URL = 'https://api.github.com';
const CONTRIBUTORS_PER_PAGE = 100;
const REPOS_PER_PAGE = 100;
const MAX_CONTRIBUTOR_PAGES = 5;

//
const GITHUB_TOKEN = '';

function getGithubHeaders() {
  const headers = {
    'User-Agent': 'framework-technologies-lab6',
    Accept: 'application/vnd.github+json',
  };

  if (GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  }

  return headers;
}

async function fetchGithubJson(url) {
  const response = await fetch(url, {
    headers: getGithubHeaders(),
  });

  if (!response.ok) {
    try {
      const errorBody = await response.json();
      const message = errorBody?.message
        ? `GitHub API error: ${response.status} - ${errorBody.message}`
        : `GitHub API error: ${response.status}`;
      throw new Error(message);
    } catch {
      throw new Error(`GitHub API error: ${response.status}`);
    }
  }

  return response.json();
}

async function getContributors(repo) {
  const contributors = [];

  for (let page = 1; page <= MAX_CONTRIBUTOR_PAGES; page += 1) {
    const pageItems = await fetchGithubJson(
      `${GITHUB_API_URL}/repos/${repo}/contributors?per_page=${CONTRIBUTORS_PER_PAGE}&page=${page}`,
    );

    contributors.push(...pageItems);

    if (pageItems.length < CONTRIBUTORS_PER_PAGE) {
      break;
    }
  }

  return contributors;
}

async function getUserRepos(login) {
  return fetchGithubJson(
    `${GITHUB_API_URL}/users/${login}/repos?per_page=${REPOS_PER_PAGE}&sort=updated`,
  );
}

function topFive(map, originalRepo) {
  return [...map.entries()]
    .filter(([repo]) => repo.toLowerCase() !== originalRepo.toLowerCase())
    .map(([repo, sharedContributors]) => ({ repo, sharedContributors }))
    .sort((a, b) => {
      if (b.sharedContributors !== a.sharedContributors) {
        return b.sharedContributors - a.sharedContributors;
      }

      return a.repo.localeCompare(b.repo);
    })
    .slice(0, 5);
}

async function findSharedReposV1(repo) {
  const contributors = await getContributors(repo);
  const counter = new Map();

  for (const contributor of contributors) {
    const repos = await getUserRepos(contributor.login);

    for (const userRepo of repos) {
      if (
        !userRepo.full_name ||
        userRepo.full_name.toLowerCase() === repo.toLowerCase()
      ) {
        continue;
      }

      counter.set(
        userRepo.full_name,
        (counter.get(userRepo.full_name) || 0) + 1,
      );
    }
  }

  return topFive(counter, repo);
}

async function findSharedReposV2(repo) {
  const contributors = await getContributors(repo);
  const repoLists = await Promise.all(
    contributors.map((contributor) => getUserRepos(contributor.login)),
  );

  const counter = repoLists.reduce((accumulator, repos) => {
    const uniqueNames = new Set(
      repos
        .map((userRepo) => userRepo.full_name)
        .filter(
          (fullName) =>
            fullName && fullName.toLowerCase() !== repo.toLowerCase(),
        ),
    );

    for (const fullName of uniqueNames) {
      accumulator.set(fullName, (accumulator.get(fullName) || 0) + 1);
    }

    return accumulator;
  }, new Map());

  return topFive(counter, repo);
}

export default {
  findSharedReposV1,
  findSharedReposV2,
};
