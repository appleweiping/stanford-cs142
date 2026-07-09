/**
 * Production/dev server entry point. Connects to MongoDB (real mongod or the
 * MONGODB_URL env var) and starts the HTTP server.
 *
 *   MONGODB_URL   mongodb connection string (default localhost/cs142project)
 *   PORT          HTTP port (default 3000)
 */
const { createApp } = require('./app');
const { connectDB } = require('./db/connect');

const PORT = process.env.PORT || 3000;

async function main() {
  await connectDB();
  const app = createApp();
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`CS142 PhotoApp server listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Failed to start server:', err);
  process.exit(1);
});
