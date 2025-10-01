// jest.config.server.ts
import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node', // ✅ backend
  roots: ['<rootDir>/src/server'],
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', { tsconfig: 'tsconfig.node.json', useESM: true }]
  },
  collectCoverageFrom: ['src/server/**/*.{ts,tsx}'],
};

export default config;
