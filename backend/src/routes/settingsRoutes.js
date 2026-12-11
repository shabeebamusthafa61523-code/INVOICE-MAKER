const express = require('express');
const router = express.Router();
const {
  getPublicBranding,
  getSettings,
  updateSettings,
  resetSettings
} = require('../controllers/settingsController');
const { protect, requireSuperadmin } = require('../middleware/authMiddleware');

router.get('/public', getPublicBranding);

router.route('/')
  .get(protect, getSettings)
  .put(protect, requireSuperadmin, updateSettings);

router.post('/reset', protect, requireSuperadmin, resetSettings);

module.exports = router;
