const CatalogItem = require('../models/CatalogItem');

/**
 * GET /api/items
 */
const getCatalogItems = async (req, res, next) => {
  try {
    const { search = '' } = req.query;
    const query = {};

    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query.name = new RegExp(escaped, 'i');
    }

    const items = await CatalogItem.find(query).sort({ nameLower: 1 });
    res.status(200).json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/items
 */
const createCatalogItem = async (req, res, next) => {
  try {
    const name = String(req.body.name || req.body.description || '').trim();
    const defaultPrice =
      req.body.defaultPrice !== undefined && req.body.defaultPrice !== ''
        ? Number(req.body.defaultPrice)
        : 0;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Item name / description is required.'
      });
    }
    if (isNaN(defaultPrice) || defaultPrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'Default price must be zero or greater.'
      });
    }

    const nameLower = name.toLowerCase();
    const existing = await CatalogItem.findOne({ nameLower });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Item '${name}' already exists.`
      });
    }

    const item = await CatalogItem.create({
      name,
      nameLower,
      defaultPrice: Math.round(defaultPrice * 100) / 100
    });

    res.status(201).json({
      success: true,
      message: `Item '${name}' added.`,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/items/:id
 */
const updateCatalogItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const item = await CatalogItem.findById(id);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Catalog item not found.'
      });
    }

    if (req.body.name !== undefined || req.body.description !== undefined) {
      const nextName = String(req.body.name ?? req.body.description).trim();
      if (!nextName) {
        return res.status(400).json({
          success: false,
          message: 'Item name / description cannot be empty.'
        });
      }
      const nextLower = nextName.toLowerCase();
      const duplicate = await CatalogItem.findOne({
        nameLower: nextLower,
        _id: { $ne: id }
      });
      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: `Item '${nextName}' already exists.`
        });
      }
      item.name = nextName;
      item.nameLower = nextLower;
    }

    if (req.body.defaultPrice !== undefined) {
      const nextPrice = req.body.defaultPrice === '' ? 0 : Number(req.body.defaultPrice);
      if (isNaN(nextPrice) || nextPrice < 0) {
        return res.status(400).json({
          success: false,
          message: 'Default price must be zero or greater.'
        });
      }
      item.defaultPrice = Math.round(nextPrice * 100) / 100;
    }

    await item.save();

    res.status(200).json({
      success: true,
      message: `Item '${item.name}' updated.`,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/items/:id
 */
const deleteCatalogItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await CatalogItem.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Catalog item not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: `Item '${deleted.name}' deleted.`,
      data: { id }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCatalogItems,
  createCatalogItem,
  updateCatalogItem,
  deleteCatalogItem
};
