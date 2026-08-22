import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // mongodb-memory-server downloads/boots a real mongod binary on first
    // use, which can take longer than Vitest's defaults (5s test / 10s hook).
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
});
