module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.js'],
  testTimeout: 120000, // first run downloads the in-memory mongod binary
  verbose: true,
  forceExit: true,
};
