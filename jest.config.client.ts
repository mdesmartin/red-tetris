// jest.config.client.ts
import type { Config } from 'jest';
import { use } from 'react';

const config: Config = {
  preset: 'ts-jest/presets/default-esm',
  testEnvironment: 'jsdom', // ✅ simulate browser
  roots: ['<rootDir>/src/client'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  transform: {
    '^.+\\.(ts|tsx)$': [
      'ts-jest', 
      { 
        useESM: true,
        tsconfig: 'tsconfig.app.json' 
      }
    ]
  },
  collectCoverageFrom: ['src/client/**/*.{ts,tsx}'],
};

export default config;

