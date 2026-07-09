const mongoose = require('mongoose');

/**
 * A comment left on a photo. Comments are embedded sub-documents of a Photo
 * (matching the CS142 schema): each stores its text, a timestamp and the id
 * of the commenting user.
 */
const commentSchema = new mongoose.Schema({
  comment: { type: String, required: true },
  date_time: { type: Date, default: Date.now },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
});

/**
 * A photo uploaded by a user. `file_name` is the name of the image on disk
 * (under backend/uploads). Comments are embedded.
 */
const photoSchema = new mongoose.Schema({
  file_name: { type: String, required: true },
  date_time: { type: Date, default: Date.now },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  comments: { type: [commentSchema], default: [] },
});

module.exports = mongoose.model('Photo', photoSchema);
