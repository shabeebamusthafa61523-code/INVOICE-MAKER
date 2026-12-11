const mongoose = require('mongoose');

const lineItemSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: [true, 'Item description is required'],
      trim: true
    },
    quantity: {
      type: Number,
      required: [true, 'Item quantity is required'],
      min: [0.001, 'Quantity must be greater than zero']
    },
    unitPrice: {
      type: Number,
      required: [true, 'Item unit price is required'],
      min: [0, 'Unit price cannot be negative']
    },
    total: {
      type: Number,
      required: true,
      min: [0, 'Item total cannot be negative']
    }
  },
  { _id: false }
);

const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: {
      type: String,
      required: [true, 'Invoice number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      index: true
    },
    date: {
      type: Date,
      required: [true, 'Invoice date is required'],
      default: Date.now
    },
    dueDate: {
      type: Date,
      default: null
    },
    paymentStatus: {
      type: String,
      enum: ['Unpaid', 'Partial', 'Paid'],
      default: 'Unpaid'
    },
    paymentMode: {
      type: String,
      trim: true,
      default: 'Cash'
    },
    customerName: {
      type: String,
      trim: true,
      default: ''
    },
    customerPhone: {
      type: String,
      trim: true,
      default: ''
    },
    customerAddress: {
      type: String,
      trim: true,
      default: ''
    },
    customerGstin: {
      type: String,
      trim: true,
      uppercase: true,
      default: ''
    },
    companyGstin: {
      type: String,
      trim: true,
      uppercase: true,
      default: ''
    },
    items: {
      type: [lineItemSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one invoice item is required'
      }
    },
    subtotal: {
      type: Number,
      required: true,
      min: [0, 'Subtotal cannot be negative']
    },
    taxPercent: {
      type: Number,
      min: [0, 'Tax percentage cannot be negative'],
      max: [100, 'Tax percentage cannot exceed 100'],
      default: 0
    },
    taxAmount: {
      type: Number,
      min: [0, 'Tax amount cannot be negative'],
      default: 0
    },
    discount: {
      type: Number,
      min: [0, 'Discount cannot be negative'],
      default: 0
    },
    totalAmount: {
      type: Number,
      required: [true, 'Total amount is required'],
      min: [0, 'Total amount cannot be negative']
    },
    advance: {
      type: Number,
      min: [0, 'Paid / advance amount cannot be negative'],
      default: 0
    },
    balance: {
      type: Number,
      required: [true, 'Balance amount is required']
    },
    notes: {
      type: String,
      trim: true,
      default: ''
    },
    customerSignature: {
      type: String,
      default: ''
    },
    authorizedSignature: {
      type: String,
      default: ''
    }
  },
  {
    timestamps: true
  }
);

invoiceSchema.index({ customerName: 'text', customerPhone: 'text', invoiceNumber: 'text' });

module.exports = mongoose.model('Invoice', invoiceSchema);
