const express = require('express');
const router = express.Router();
const {
  getCatalogItems,
  createCatalogItem,
  updateCatalogItem,
  deleteCatalogItem
} = require('../controllers/catalogItemController');

router.route('/')
  .get(getCatalogItems)
  .post(createCatalogItem);

router.route('/:id')
  .put(updateCatalogItem)
  .delete(deleteCatalogItem);

module.exports = router;
