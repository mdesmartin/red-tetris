// jest.config.client.ts
import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'jsdom', // ✅ simulate browser
  roots: ['<rootDir>/src/client'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  transform: {
    '^.+\\.(ts|tsx)$': ['ts-jest', { tsconfig: 'tsconfig.app.json' }]
  },
  collectCoverageFrom: ['src/client/**/*.{ts,tsx}'],
};

export default config;

