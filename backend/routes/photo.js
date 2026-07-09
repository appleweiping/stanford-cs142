/**
 * Photo routes (CS142 Projects 6-8).
 *   GET  /photosOfUser/:id        — a user's photos, each with its comments
 *   POST /photos/new              — upload a new photo (multipart/form-data)
 *   POST /commentsOfPhoto/:photo_id — add a comment to a photo
 *
 * Mounted at the app root so the paths match the CS142 API exactly.
 */
const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const mongoose = require('mongoose');
const Photo = require('../models/Photo');
const User = require('../models/User');
const { recordActivity } = require('../utils/activity');
const { requireLogin } = require('../middleware/auth');

const DEFAULT_UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '..', 'uploads');

// The destination is resolved per-request from the app config so the value
// passed to createApp({ uploadDir }) (used by tests and the smoke script) is
// always honoured, and matches the directory app.js serves at /images.
function resolveUploadDir(req) {
  const dir = (req.app && req.app.get('uploadDir')) || DEFAULT_UPLOAD_DIR;
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, resolveUploadDir(req)),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, `photo-${unique}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (req, file, cb) => {
    if (/^image\//.test(file.mimetype)) return cb(null, true);
    return cb(new Error('Only image uploads are allowed.'));
  },
});

const router = express.Router();

// Turn a stored comment sub-doc (with populated user) into the client shape.
function shapeComment(c) {
  const u = c.user_id;
  return {
    _id: c._id,
    comment: c.comment,
    date_time: c.date_time,
    user:
      u && u._id
        ? { _id: u._id, first_name: u.first_name, last_name: u.last_name }
        : { _id: u },
  };
}

// GET /photosOfUser/:id
router.get('/photosOfUser/:id', requireLogin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: 'Invalid user id.' });
    }
    const owner = await User.findById(req.params.id).lean();
    if (!owner) return res.status(404).json({ error: 'User not found.' });

    const photos = await Photo.find({ user_id: req.params.id })
      .sort({ date_time: 1 })
      .populate('comments.user_id', 'first_name last_name')
      .lean();

    const shaped = photos.map((p) => ({
      _id: p._id,
      user_id: p.user_id,
      file_name: p.file_name,
      date_time: p.date_time,
      comments: (p.comments || []).map(shapeComment),
    }));
    return res.json(shaped);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /photos/new
router.post('/photos/new', requireLogin, (req, res) => {
  upload.single('uploadedphoto')(req, res, async (err) => {
    if (err) return res.status(400).json({ error: err.message });
    if (!req.file) return res.status(400).json({ error: 'No photo file provided.' });
    try {
      const photo = await Photo.create({
        file_name: req.file.filename,
        user_id: req.session.user_id,
        date_time: new Date(),
        comments: [],
      });
      await recordActivity({
        type: 'photo_upload',
        user_id: req.session.user_id,
        photo_id: photo._id,
        file_name: photo.file_name,
      });
      return res.status(200).json({
        _id: photo._id,
        user_id: photo.user_id,
        file_name: photo.file_name,
        date_time: photo.date_time,
        comments: [],
      });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  });
});

// POST /commentsOfPhoto/:photo_id
router.post('/commentsOfPhoto/:photo_id', requireLogin, async (req, res) => {
  try {
    const { comment } = req.body;
    if (!comment || !comment.trim()) {
      return res.status(400).json({ error: 'Comment text is required.' });
    }
    if (!mongoose.Types.ObjectId.isValid(req.params.photo_id)) {
      return res.status(400).json({ error: 'Invalid photo id.' });
    }
    const photo = await Photo.findById(req.params.photo_id);
    if (!photo) return res.status(404).json({ error: 'Photo not found.' });

    photo.comments.push({
      comment: comment.trim(),
      date_time: new Date(),
      user_id: req.session.user_id,
    });
    await photo.save();

    const added = photo.comments[photo.comments.length - 1];
    await recordActivity({
      type: 'comment',
      user_id: req.session.user_id,
      photo_id: photo._id,
      file_name: photo.file_name,
    });

    const commenter = await User.findById(req.session.user_id).lean();
    return res.status(200).json({
      _id: added._id,
      comment: added.comment,
      date_time: added.date_time,
      user: {
        _id: commenter._id,
        first_name: commenter.first_name,
        last_name: commenter.last_name,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
