import type { Config } from '@jest/types';

const config: Config.InitialOptions = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests', '<rootDir>/src'],
  testMatch: ['**/*.test.ts', '**/*.test.tsx'],
  moduleNameMapper: {
    '^@/contracts/(.*)$': '<rootDir>/src/contracts/$1',
    '^@/providers/(.*)$': '<rootDir>/src/providers/$1',
    '^@/core/(.*)$': '<rootDir>/src/core/$1',
    '^@/stores/(.*)$': '<rootDir>/src/stores/$1',
    '^@/screens/(.*)$': '<rootDir>/src/screens/$1',
    '^@/components/(.*)$': '<rootDir>/src/components/$1',
    '^@/hooks/(.*)$': '<rootDir>/src/hooks/$1',
    '^@/di/(.*)$': '<rootDir>/src/di/$1',
    '^@/utils/(.*)$': '<rootDir>/src/utils/$1',
    '^@/navigation/(.*)$': '<rootDir>/src/navigation/$1',
    '^@/theme/(.*)$': '<rootDir>/src/theme/$1',
    '^@/config/(.*)$': '<rootDir>/config/$1',
    '^@/fixtures/(.*)$': '<rootDir>/fixtures/$1',
  },
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
  ],
};

export default config;
