const mongoose = require('mongoose');

/**
 * Activity feed entry (CS142 Project 8 extra credit).
 *
 * Every state-changing user action records an Activity so the app can show a
 * reverse-chronological feed of the five most recent events across all users:
 * registration, login, logout, photo upload and comment.
 */
const ACTIVITY_TYPES = [
  'register',
  'login',
  'logout',
  'photo_upload',
  'comment',
];

const activitySchema = new mongoose.Schema(
  {
    type: { type: String, enum: ACTIVITY_TYPES, required: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // For photo_upload / comment activities: which photo it concerns.
    photo_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Photo', default: null },
    file_name: { type: String, default: null }, // denormalised for quick thumbnails
    date_time: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false }
);

module.exports = mongoose.model('Activity', activitySchema);
module.exports.ACTIVITY_TYPES = ACTIVITY_TYPES;
