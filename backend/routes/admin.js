/**
 * Session / authentication routes (CS142 Project 7 & 8).
 *   POST /admin/login       — log a user in by login_name + password
 *   POST /admin/logout      — end the session
 *   GET  /admin/session     — who is logged in (convenience for the SPA)
 *   GET  /admin/activities  — recent activity feed (extra credit)
 */
const express = require('express');
const User = require('../models/User');
const Activity = require('../models/Activity');
const { doesPasswordMatch } = require('../utils/password');
const { recordActivity } = require('../utils/activity');
const { requireLogin } = require('../middleware/auth');

const router = express.Router();

// Public info the SPA is allowed to see about a user (never the digest/salt).
function publicUser(user) {
  return {
    _id: user._id,
    first_name: user.first_name,
    last_name: user.last_name,
    location: user.location,
    description: user.description,
    occupation: user.occupation,
    login_name: user.login_name,
  };
}

// POST /admin/login
router.post('/login', async (req, res) => {
  try {
    const { login_name, password } = req.body;
    if (!login_name || !password) {
      return res.status(400).json({ error: 'login_name and password are required.' });
    }
    const user = await User.findOne({ login_name });
    if (!user || !doesPasswordMatch(user.salt, user.password_digest, password)) {
      return res.status(400).json({ error: 'Invalid login name or password.' });
    }
    req.session.user_id = user._id.toString();
    req.session.login_name = user.login_name;
    req.session.first_name = user.first_name;
    await recordActivity({ type: 'login', user_id: user._id });
    return res.json(publicUser(user));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /admin/logout
router.post('/logout', requireLogin, async (req, res) => {
  try {
    const userId = req.session.user_id;
    await recordActivity({ type: 'logout', user_id: userId });
    req.session.destroy((err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.clearCookie('connect.sid');
      return res.json({ ok: true });
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /admin/session  — used by the SPA on load to restore login state.
router.get('/session', async (req, res) => {
  if (req.session && req.session.user_id) {
    const user = await User.findById(req.session.user_id);
    if (user) return res.json(publicUser(user));
  }
  return res.status(401).json({ error: 'Not logged in.' });
});

// GET /admin/activities  — five most recent activities across all users.
router.get('/activities', requireLogin, async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 5, 50);
    const activities = await Activity.find({})
      .sort({ date_time: -1 })
      .limit(limit)
      .populate('user_id', 'first_name last_name login_name')
      .lean();
    const shaped = activities.map((a) => ({
      _id: a._id,
      type: a.type,
      date_time: a.date_time,
      file_name: a.file_name,
      photo_id: a.photo_id,
      user: a.user_id
        ? {
            _id: a.user_id._id,
            first_name: a.user_id.first_name,
            last_name: a.user_id.last_name,
          }
        : null,
    }));
    return res.json(shaped);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
module.exports.publicUser = publicUser;
