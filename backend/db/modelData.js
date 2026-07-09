/**
 * Original sample data for the PhotoApp (fictional people & captions — no
 * copyrighted course material). Used both to seed a running database and as a
 * fixture for the automated tests.
 *
 * Passwords are all "cs142" for the sample users to make manual exploration
 * easy; they are salted+hashed before storage by db/seed.js.
 */

const users = [
  {
    login_name: 'ava',
    password: 'cs142',
    first_name: 'Ava',
    last_name: 'Nakamura',
    location: 'Kyoto, Japan',
    description: 'Landscape photographer chasing morning fog.',
    occupation: 'Photojournalist',
  },
  {
    login_name: 'malik',
    password: 'cs142',
    first_name: 'Malik',
    last_name: 'Okonkwo',
    location: 'Lagos, Nigeria',
    description: 'Street food, neon signs, and everything in between.',
    occupation: 'Software Engineer',
  },
  {
    login_name: 'sofia',
    password: 'cs142',
    first_name: 'Sofia',
    last_name: 'Ramirez',
    location: 'Medellín, Colombia',
    description: 'Botanist who photographs what she grows.',
    occupation: 'Botanist',
  },
  {
    login_name: 'noah',
    password: 'cs142',
    first_name: 'Noah',
    last_name: 'Fitzgerald',
    location: 'Dublin, Ireland',
    description: 'Cliffs, coffee, and long exposures.',
    occupation: 'Marine Biologist',
  },
  {
    login_name: 'lena',
    password: 'cs142',
    first_name: 'Lena',
    last_name: 'Petrova',
    location: 'Tbilisi, Georgia',
    description: 'Architecture and the geometry of cities.',
    occupation: 'Architect',
  },
];

/**
 * Photos keyed by the uploader's login_name. `file_name` refers to a bundled
 * placeholder image so the seeded app renders without external assets.
 * Comments reference commenters by login_name; db/seed.js resolves the ids.
 */
const photos = [
  {
    owner: 'ava',
    file_name: 'placeholder-1.svg',
    date_time: '2024-03-11T08:05:00Z',
    comments: [
      { commenter: 'malik', text: 'That fog is unreal. Where was this?' },
      { commenter: 'sofia', text: 'The color grading is perfect.' },
    ],
  },
  {
    owner: 'ava',
    file_name: 'placeholder-2.svg',
    date_time: '2024-03-14T17:42:00Z',
    comments: [{ commenter: 'lena', text: 'Love the leading lines here.' }],
  },
  {
    owner: 'malik',
    file_name: 'placeholder-3.svg',
    date_time: '2024-04-02T21:10:00Z',
    comments: [
      { commenter: 'ava', text: 'The neon reflections make this shot.' },
      { commenter: 'noah', text: 'Instant classic.' },
    ],
  },
  {
    owner: 'sofia',
    file_name: 'placeholder-4.svg',
    date_time: '2024-04-20T13:25:00Z',
    comments: [{ commenter: 'ava', text: 'Is that a monstera? Gorgeous.' }],
  },
  {
    owner: 'noah',
    file_name: 'placeholder-5.svg',
    date_time: '2024-05-01T06:50:00Z',
    comments: [],
  },
  {
    owner: 'lena',
    file_name: 'placeholder-6.svg',
    date_time: '2024-05-09T19:30:00Z',
    comments: [
      { commenter: 'malik', text: 'The symmetry here is so satisfying.' },
      { commenter: 'sofia', text: 'This belongs in a gallery.' },
    ],
  },
];

module.exports = { users, photos };
