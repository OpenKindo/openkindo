export default {
  kindo: {
    input: './contracts/generated/openapi.json',
    output: {
      client: 'fetch',
      target: './contracts/generated/client.ts',
      urlEncodeParameters: true,
      baseUrl: {
        runtime: 'apiBase()',
        imports: [{ name: 'apiBase', importPath: '../api-base.ts' }],
      },
    },
  },
}
