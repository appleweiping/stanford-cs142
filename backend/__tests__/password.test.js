const { makePasswordEntry, doesPasswordMatch } = require('../utils/password');

describe('password hashing (salted scrypt)', () => {
  test('makePasswordEntry returns a random salt and a hex digest', () => {
    const a = makePasswordEntry('hunter2');
    const b = makePasswordEntry('hunter2');
    expect(a.salt).toHaveLength(32); // 16 bytes hex
    expect(a.hash).toMatch(/^[0-9a-f]{128}$/); // 64 bytes hex
    // Same password, different salt => different digest (no rainbow tables).
    expect(a.salt).not.toEqual(b.salt);
    expect(a.hash).not.toEqual(b.hash);
  });

  test('doesPasswordMatch accepts the correct password', () => {
    const { salt, hash } = makePasswordEntry('correct horse battery staple');
    expect(doesPasswordMatch(salt, hash, 'correct horse battery staple')).toBe(true);
  });

  test('doesPasswordMatch rejects the wrong password', () => {
    const { salt, hash } = makePasswordEntry('s3cret');
    expect(doesPasswordMatch(salt, hash, 's3cr3t')).toBe(false);
    expect(doesPasswordMatch(salt, hash, '')).toBe(false);
  });

  test('doesPasswordMatch is defensive against bad input', () => {
    expect(doesPasswordMatch(undefined, undefined, 'x')).toBe(false);
    expect(doesPasswordMatch('salt', 'nothex', 'x')).toBe(false);
  });
});
