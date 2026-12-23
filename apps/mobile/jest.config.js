module.exports = {
  testEnvironment: 'jsdom',
  globals: {
    __DEV__: true,
  },
  preset: 'jest-expo',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@swiftdash/shared/(.*)$': '<rootDir>/../packages/shared/src/$1',
    '^@swiftdash/ui-kit/(.*)$': '<rootDir>/../packages/ui-kit/src/$1',
    '^expo-secure-store$': '<rootDir>/__mocks__/expo-secure-store.js',
  },
  testMatch: ['**/__tests__/**/*.test.{ts,tsx}', '**/*.test.{ts,tsx}'],
  collectCoverageFrom: ['**/*.{ts,tsx}', '!**/*.d.ts', '!**/node_modules/**'],
};