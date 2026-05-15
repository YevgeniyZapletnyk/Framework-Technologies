import githubService from '#services/github.service';

const querySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['repo'],
  properties: {
    repo: { type: 'string', minLength: 3 },
  },
};

const responseSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['repo', 'results'],
  properties: {
    repo: { type: 'string' },
    results: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['repo', 'sharedContributors'],
        properties: {
          repo: { type: 'string' },
          sharedContributors: { type: 'integer' },
        },
      },
    },
  },
};

async function githubRoutes(fastify, options) {
  const path = '/github/shared-repos';

  fastify.get(
    path,
    {
      schema: {
        querystring: querySchema,
        response: {
          200: responseSchema,
        },
      },
    },
    async (request) => {
      const repo = request.query.repo.trim();
      const results =
        options.version === 'v2'
          ? await githubService.findSharedReposV2(repo)
          : await githubService.findSharedReposV1(repo);

      return {
        repo,
        results,
      };
    },
  );
}

export default githubRoutes;
