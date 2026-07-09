/**
 * Seed the database with the sample users, photos, comments and a matching
 * activity feed. Exposed as `seedDatabase()` so the test-suite can reuse it,
 * and runnable directly (`node db/seed.js`) against a real mongod.
 */
const mongoose = require('mongoose');
const { connectDB } = require('./connect');
const { makePasswordEntry } = require('../utils/password');
const modelData = require('./modelData');

const User = require('../models/User');
const Photo = require('../models/Photo');
const Activity = require('../models/Activity');

/**
 * Wipe and repopulate the currently-connected database.
 * @returns {Promise<{users: number, photos: number, comments: number, activities: number}>}
 */
async function seedDatabase() {
  await Promise.all([
    User.deleteMany({}),
    Photo.deleteMany({}),
    Activity.deleteMany({}),
  ]);

  // 1. Users (with salted/hashed passwords).
  const loginToId = {};
  const userDocs = modelData.users.map((u) => {
    const { salt, hash } = makePasswordEntry(u.password);
    return {
      first_name: u.first_name,
      last_name: u.last_name,
      location: u.location,
      description: u.description,
      occupation: u.occupation,
      login_name: u.login_name,
      salt,
      password_digest: hash,
    };
  });
  const createdUsers = await User.insertMany(userDocs);
  createdUsers.forEach((doc, i) => {
    loginToId[modelData.users[i].login_name] = doc._id;
  });

  // 2. Photos + embedded comments (ids resolved from login_names).
  let commentCount = 0;
  const photoDocs = modelData.photos.map((p) => ({
    file_name: p.file_name,
    date_time: new Date(p.date_time),
    user_id: loginToId[p.owner],
    comments: (p.comments || []).map((c) => {
      commentCount += 1;
      return {
        comment: c.text,
        date_time: new Date(p.date_time),
        user_id: loginToId[c.commenter],
      };
    }),
  }));
  const createdPhotos = await Photo.insertMany(photoDocs);

  // 3. A plausible activity history (registration + uploads + comments).
  const activities = [];
  createdUsers.forEach((u) => {
    activities.push({ type: 'register', user_id: u._id, date_time: u.createdAt || new Date() });
  });
  createdPhotos.forEach((photo) => {
    activities.push({
      type: 'photo_upload',
      user_id: photo.user_id,
      photo_id: photo._id,
      file_name: photo.file_name,
      date_time: photo.date_time,
    });
    photo.comments.forEach((c) => {
      activities.push({
        type: 'comment',
        user_id: c.user_id,
        photo_id: photo._id,
        file_name: photo.file_name,
        date_time: c.date_time,
      });
    });
  });
  await Activity.insertMany(activities);

  return {
    users: createdUsers.length,
    photos: createdPhotos.length,
    comments: commentCount,
    activities: activities.length,
  };
}

// CLI entry point.
if (require.main === module) {
  (async () => {
    try {
      await connectDB();
      const counts = await seedDatabase();
      console.log('Seeded database:', counts);
      await mongoose.disconnect();
      process.exit(0);
    } catch (err) {
      console.error('Seeding failed:', err);
      process.exit(1);
    }
  })();
}

module.exports = { seedDatabase };
