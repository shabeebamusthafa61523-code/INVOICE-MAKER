const mongoose = require('mongoose');

const catalogItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Item name / description is required'],
      trim: true
    },
    nameLower: {
      type: String,
      required: true,
      unique: true,
      index: true
    },
    defaultPrice: {
      type: Number,
      min: [0, 'Default price cannot be negative'],
      default: 0
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        delete ret.nameLower;
        delete ret.__v;
        return ret;
      }
    }
  }
);

module.exports = mongoose.model('CatalogItem', catalogItemSchema);
