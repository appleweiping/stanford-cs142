/**
 * Express application factory for the CS142 PhotoApp.
 *
 * Exported as a function so the test-suite can build an app bound to an
 * in-memory Mongo instance, and so server.js can run the same app in
 * production against a real mongod.
 */
const path = require('path');
const fs = require('fs');
const express = require('express');
const session = require('express-session');
const cors = require('cors');

const adminRouter = require('./routes/admin');
const userRouter = require('./routes/user');
const photoRouter = require('./routes/photo');

function createApp(options = {}) {
  const app = express();

  const uploadDir = options.uploadDir || process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');
  const seedImageDir = path.join(__dirname, 'seed-images');
  fs.mkdirSync(uploadDir, { recursive: true });
  // Make the upload directory available to the photo router's multer storage.
  app.set('uploadDir', uploadDir);

  app.use(
    cors({
      origin: options.corsOrigin || true, // reflect request origin
      credentials: true,
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  app.use(
    session({
      secret: options.sessionSecret || process.env.SESSION_SECRET || 'cs142-photoapp-secret',
      resave: false,
      saveUninitialized: false,
      cookie: { httpOnly: true, sameSite: 'lax', secure: false },
    })
  );

  // Uploaded and seed images are both served under /images.
  app.use('/images', express.static(uploadDir));
  app.use('/images', express.static(seedImageDir));

  // API routes.
  app.use('/admin', adminRouter);
  app.use('/user', userRouter);
  app.use('/', photoRouter); // /photosOfUser/:id, /photos/new, /commentsOfPhoto/:id

  // Health / API banner.
  app.get('/api', (req, res) => {
    res.json({ app: 'CS142 PhotoApp', status: 'ok', time: new Date().toISOString() });
  });

  // Optionally serve the built SPA (frontend/dist) for single-server deploys.
  const distDir = options.distDir || path.join(__dirname, '..', 'frontend', 'dist');
  if (fs.existsSync(path.join(distDir, 'index.html'))) {
    app.use(express.static(distDir));
    // Serve index.html for client-side routes, but never shadow the API/image
    // prefixes (the suffix guard means /users still reaches the SPA, /user does not).
    const apiPrefixes = /^\/(?!(?:admin|user|photosOfUser|photos|commentsOfPhoto|images|api)(?:\/|$)).*/;
    app.get(apiPrefixes, (req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // JSON 404 for unknown API routes.
  app.use((req, res) => {
    res.status(404).json({ error: `Not found: ${req.method} ${req.path}` });
  });

  return app;
}

module.exports = { createApp };
