const mongoose = require('mongoose');
const { TOTAL_CELLS } = require('../config/gridConfig');


const cellSchema = new mongoose.Schema({
  index: { type: Number, required: true },       
  ownerId: { type: String, default: null },      
  ownerName: { type: String, default: null },
  ownerColor: { type: String, default: null },
  claimedAt: { type: Date, default: null },
}, { _id: false });


const gridSchema = new mongoose.Schema({
  _id: { type: String, default: 'main' },
  cells: {
    type: [cellSchema],
    default: () => Array.from({ length: TOTAL_CELLS }, (_, i) => ({ index: i })),
  },
  updatedAt: { type: Date, default: Date.now },
}, { timestamps: false });

gridSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

module.exports = mongoose.model('Grid', gridSchema);
