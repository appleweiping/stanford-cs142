/**
 * Password hashing utilities.
 *
 * CS142 Project 7 asks students to store a per-user random `salt` and the
 * SHA-1 of (password + salt) instead of a plaintext password. We keep that
 * design (salt + one-way digest, never store the plaintext) but upgrade the
 * digest to Node's built-in scrypt, a memory-hard KDF, so there are no native
 * build dependencies and the hashing is genuinely resistant to brute force.
 */
const crypto = require('crypto');

const KEYLEN = 64;
const SALT_BYTES = 16;

/**
 * Build a password entry for a brand-new (or changed) password.
 * @param {string} clearTextPassword
 * @returns {{salt: string, hash: string}}
 */
function makePasswordEntry(clearTextPassword) {
  const salt = crypto.randomBytes(SALT_BYTES).toString('hex');
  const hash = crypto.scryptSync(clearTextPassword, salt, KEYLEN).toString('hex');
  return { salt, hash };
}

/**
 * Constant-time verification of a candidate password against a stored entry.
 * @param {string} salt      stored salt
 * @param {string} hash      stored scrypt hash
 * @param {string} candidate password the user just typed
 * @returns {boolean}
 */
function doesPasswordMatch(salt, hash, candidate) {
  if (typeof salt !== 'string' || typeof hash !== 'string') return false;
  const candidateHash = crypto.scryptSync(candidate, salt, KEYLEN);
  const storedHash = Buffer.from(hash, 'hex');
  if (candidateHash.length !== storedHash.length) return false;
  return crypto.timingSafeEqual(candidateHash, storedHash);
}

module.exports = { makePasswordEntry, doesPasswordMatch };
