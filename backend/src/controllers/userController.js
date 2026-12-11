const bcrypt = require('bcryptjs');
const User = require('../models/User');

/**
 * GET /api/users (Superadmin only)
 */
const listUsers = async (req, res, next) => {
  try {
    const { search = '' } = req.query;
    const query = {};

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ username: regex }, { name: regex }];
    }

    const users = await User.find(query).sort({ role: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/users (Superadmin only)
 */
const createUser = async (req, res, next) => {
  try {
    const username = String(req.body.username || '').trim().toLowerCase();
    const name = String(req.body.name || '').trim();
    const password = String(req.body.password || '');
    const role = req.body.role === 'superadmin' ? 'superadmin' : 'user';

    if (!username || username.length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Username must be at least 3 characters.'
      });
    }
    if (!/^[a-z0-9._-]+$/.test(username)) {
      return res.status(400).json({
        success: false,
        message: 'Username may contain only letters, numbers, dots, underscores, and hyphens.'
      });
    }
    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required.'
      });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.'
      });
    }

    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Username '${username}' already exists.`
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await User.create({
      username,
      name,
      passwordHash,
      role,
      isBlocked: false,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: `User '${username}' created successfully.`,
      data: created
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/users/:id (Superadmin only) - Update name, role, or reset password
 */
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const targetUser = await User.findById(id);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    const isSelf = targetUser._id.toString() === req.user._id.toString();

    if (req.body.name !== undefined) {
      const trimmedName = String(req.body.name).trim();
      if (!trimmedName) {
        return res.status(400).json({ success: false, message: 'Name cannot be empty.' });
      }
      targetUser.name = trimmedName;
    }

    if (req.body.role !== undefined) {
      const nextRole = req.body.role === 'superadmin' ? 'superadmin' : 'user';
      if (isSelf && nextRole !== 'superadmin') {
        return res.status(400).json({
          success: false,
          message: 'You cannot downgrade your own superadmin role.'
        });
      }
      targetUser.role = nextRole;
    }

    if (req.body.isBlocked !== undefined) {
      const nextBlocked = Boolean(req.body.isBlocked);
      if (isSelf && nextBlocked) {
        return res.status(400).json({
          success: false,
          message: 'You cannot block your own superadmin account.'
        });
      }
      targetUser.isBlocked = nextBlocked;
    }

    if (req.body.password && String(req.body.password).length > 0) {
      const nextPass = String(req.body.password);
      if (nextPass.length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters.'
        });
      }
      targetUser.passwordHash = await bcrypt.hash(nextPass, 10);
    }

    await targetUser.save();

    res.status(200).json({
      success: true,
      message: `User '${targetUser.username}' updated.`,
      data: targetUser
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/users/:id/block (Superadmin only)
 */
const toggleBlockUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const targetUser = await User.findById(id);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (targetUser._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot block your own superadmin account.'
      });
    }

    const nextBlocked =
      req.body.isBlocked !== undefined ? Boolean(req.body.isBlocked) : !targetUser.isBlocked;

    targetUser.isBlocked = nextBlocked;
    await targetUser.save();

    res.status(200).json({
      success: true,
      message: nextBlocked
        ? `User '${targetUser.username}' has been blocked.`
        : `User '${targetUser.username}' has been unblocked.`,
      data: targetUser
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/users/:id (Superadmin only)
 */
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own superadmin account.'
      });
    }

    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: `User '${deleted.username}' deleted.`,
      data: { id }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listUsers,
  createUser,
  updateUser,
  toggleBlockUser,
  deleteUser
};
