const express = require('express');
const router = express.Router();
const {
  getNextInvoiceNumber,
  createInvoice,
  getInvoices,
  getInvoiceById,
  updateInvoice,
  deleteInvoice
} = require('../controllers/invoiceController');
const { validateInvoiceInput } = require('../middleware/validator');

router.get('/next-number', getNextInvoiceNumber);

router.route('/')
  .get(getInvoices)
  .post(validateInvoiceInput, createInvoice);

router.route('/:id')
  .get(getInvoiceById)
  .put(validateInvoiceInput, updateInvoice)
  .delete(deleteInvoice);

module.exports = router;
