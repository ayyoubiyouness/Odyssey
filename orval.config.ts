import { defineConfig } from 'orval'

export default defineConfig({
  ody: {
    input: {
      target: 'http://localhost:8787/openapi.json',
    },
    output: {
      mode: 'tags-split',
      target: './packages/api-client/src/generated',
      schemas: './packages/api-client/src/generated/models',
      client: 'react-query',
      httpClient: 'fetch',
      clean: true,
      override: {
        mutator: {
          path: './packages/api-client/src/fetcher.ts',
          name: 'customFetch',
        },
      },
    },
  },
})