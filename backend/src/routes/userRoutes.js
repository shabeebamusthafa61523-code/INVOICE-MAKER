const express = require('express');
const router = express.Router();
const {
  listUsers,
  createUser,
  updateUser,
  toggleBlockUser,
  deleteUser
} = require('../controllers/userController');
const { protect, requireSuperadmin } = require('../middleware/authMiddleware');

router.use(protect, requireSuperadmin);

router.route('/')
  .get(listUsers)
  .post(createUser);

router.route('/:id')
  .put(updateUser)
  .delete(deleteUser);

router.patch('/:id/block', toggleBlockUser);

module.exports = router;
