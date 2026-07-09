const mongoose = require('mongoose');

/**
 * User of the PhotoApp.
 *
 * The profile fields (first_name ... occupation) mirror the CS142 schema.
 * `login_name` is the unique handle used to sign in. The password itself is
 * never stored — only a random `salt` and the scrypt `password_digest`
 * (see utils/password.js).
 */
const userSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true },
    last_name: { type: String, required: true },
    location: { type: String, default: '' },
    description: { type: String, default: '' },
    occupation: { type: String, default: '' },

    login_name: { type: String, required: true, unique: true, index: true },
    salt: { type: String, required: true },
    password_digest: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
