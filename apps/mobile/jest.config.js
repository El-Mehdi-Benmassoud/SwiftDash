module.exports = {
  testEnvironment: 'node',
  globals: {
    __DEV__: true,
  },
  preset: 'jest-expo',
  transform: {
    '^.+\\.(ts|tsx|js|jsx)$': 'babel-jest',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(jest-)?react-native|@react-native|react-native|expo)',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
    '^@swiftdash/shared/(.*)$': '<rootDir>/../packages/shared/src/$1',
    '^@swiftdash/ui-kit/(.*)$': '<rootDir>/../packages/ui-kit/src/$1',
    '^react-native$': '<rootDir>/__mocks__/react-native.js',
    '^expo-secure-store$': '<rootDir>/__mocks__/expo-secure-store.js',
  },
  testMatch: ['**/__tests__/**/*.test.{ts,tsx}', '**/*.test.{ts,tsx}'],
  collectCoverageFrom: ['**/*.{ts,tsx}', '!**/*.d.ts', '!**/node_modules/**'],
};
