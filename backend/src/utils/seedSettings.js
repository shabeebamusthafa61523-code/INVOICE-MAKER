const { Settings, DEFAULT_SETTINGS } = require('../models/Settings');

/**
 * Ensures the singleton Settings document exists in MongoDB on startup.
 */
const seedSettings = async () => {
  let doc = await Settings.findOne({ key: 'app_settings' });
  if (!doc) {
    doc = await Settings.create(DEFAULT_SETTINGS);
    console.log('[Settings] Seeded default application settings.');
  }
  return doc;
};

module.exports = seedSettings;
