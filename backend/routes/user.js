/**
 * User routes (CS142 Projects 6-8).
 *   POST /user            — register a new user (public)
 *   GET  /user/list       — id + name of every user (login required)
 *   GET  /user/:id        — full profile of one user (login required)
 */
const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');
const { makePasswordEntry } = require('../utils/password');
const { recordActivity } = require('../utils/activity');
const { requireLogin } = require('../middleware/auth');
const { publicUser } = require('./admin');

const router = express.Router();

// POST /user — new user registration.
router.post('/', async (req, res) => {
  try {
    const {
      login_name,
      password,
      first_name,
      last_name,
      location = '',
      description = '',
      occupation = '',
    } = req.body;

    if (!login_name || !password || !first_name || !last_name) {
      return res.status(400).json({
        error: 'login_name, password, first_name and last_name are required.',
      });
    }
    const existing = await User.findOne({ login_name });
    if (existing) {
      return res.status(400).json({ error: 'That login name is already taken.' });
    }
    const { salt, hash } = makePasswordEntry(password);
    const user = await User.create({
      login_name,
      salt,
      password_digest: hash,
      first_name,
      last_name,
      location,
      description,
      occupation,
    });
    await recordActivity({ type: 'register', user_id: user._id });
    // Registration does NOT auto-login (matches CS142 spec: user then logs in).
    return res.status(200).json(publicUser(user));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /user/list — id + name of every user (for the navigation sidebar).
router.get('/list', requireLogin, async (req, res) => {
  try {
    const users = await User.find({}, '_id first_name last_name login_name').lean();
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /user/:id — one user's full profile.
router.get('/:id', requireLogin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid user id.' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    return res.json(publicUser(user));
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
