const bcrypt = require('bcryptjs');
const User = require('../models/User');

/**
 * Ensures a default superadmin account exists in MongoDB on startup.
 * Credentials are read from environment variables with safe defaults for initial setup.
 */
const seedSuperadmin = async () => {
  const username = (process.env.SUPERADMIN_USERNAME || 'superadmin').trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD || 'Sunx@2026';
  const name = (process.env.SUPERADMIN_NAME || 'Super Admin').trim();

  const existingSuperadmin = await User.findOne({ role: 'superadmin' });
  if (existingSuperadmin) {
    return existingSuperadmin;
  }

  const existingByUsername = await User.findOne({ username });
  if (existingByUsername) {
    existingByUsername.role = 'superadmin';
    existingByUsername.isBlocked = false;
    await existingByUsername.save();
    console.log(`[Auth] Promoted existing user '${username}' to superadmin.`);
    return existingByUsername;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const superadmin = await User.create({
    username,
    name,
    passwordHash,
    role: 'superadmin',
    isBlocked: false
  });

  console.log(`[Auth] Seeded initial superadmin account: '${username}'`);
  return superadmin;
};

module.exports = seedSuperadmin;
