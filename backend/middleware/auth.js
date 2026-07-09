/**
 * Require an authenticated session. CS142 spec: every API request other than
 * login (and user registration) must be rejected with 401 if no user is
 * logged in.
 */
function requireLogin(req, res, next) {
  if (req.session && req.session.user_id) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized: you must be logged in.' });
}

module.exports = { requireLogin };
