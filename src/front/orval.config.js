// orval configuration for Lumen frontend
// Ensures we always use NEXT_PUBLIC_BASE_URL first, falling back to localhost
// Uses existing axios mutator (customInstance) that injects Authorization when token cookie exists.
// Splits by tags for better tree-shaking and DX.
// NOTE: All generated clients will live under app/lib/api/generated
// and schemas/types under app/lib/api/model
module.exports = {
  lumen: {
    input: {
      target: process.env.NEXT_PUBLIC_BASE_URL ? `${process.env.NEXT_PUBLIC_BASE_URL}/v3/api-docs` : 'http://localhost:8080/v3/api-docs',
    },
    output: {
      mode: 'tags-split',
      target: 'app/lib/api/generated',
      schemas: 'app/lib/api/model',
      client: 'react-query',
      mock: false,
      override: {
        mutator: {
          path: 'app/lib/axios.ts',
          name: 'customInstance',
        },
        query: {
          useQuery: true,
          useMutation: true,
          signal: true,
        },
      },
    },
    hooks: {
      afterAllFilesWrite: 'prettier --write',
    },
  },
};
