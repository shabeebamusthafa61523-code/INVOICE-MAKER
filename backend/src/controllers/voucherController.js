const ctrl = require('./invoiceController');

module.exports = {
  ...ctrl,
  getNextVoucherNumber: ctrl.getNextInvoiceNumber,
  createVoucher: ctrl.createInvoice,
  getVouchers: ctrl.getInvoices,
  getVoucherById: ctrl.getInvoiceById,
  updateVoucher: ctrl.updateInvoice,
  deleteVoucher: ctrl.deleteInvoice
};
