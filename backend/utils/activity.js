const Activity = require('../models/Activity');

/**
 * Record a user activity for the activity feed. Fire-and-forget friendly, but
 * returns the created document so callers/tests can await it.
 *
 * @param {Object} opts
 * @param {string} opts.type    one of Activity.ACTIVITY_TYPES
 * @param {string} opts.user_id acting user
 * @param {string} [opts.photo_id]
 * @param {string} [opts.file_name]
 */
async function recordActivity({ type, user_id, photo_id = null, file_name = null }) {
  return Activity.create({ type, user_id, photo_id, file_name, date_time: new Date() });
}

module.exports = { recordActivity };
