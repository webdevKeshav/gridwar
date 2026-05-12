const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  sessionId: { type: String, required: true, unique: true },
  name: { type: String, required: true, maxlength: 20 },
  color: { type: String, required: true },
  totalClaims: { type: Number, default: 0 },
  currentTiles: { type: Number, default: 0 },
  isOnline: { type: Boolean, default: true },
  lastSeenAt: { type: Date, default: Date.now },
  joinedAt: { type: Date, default: Date.now },
}, { timestamps: false });

playerSchema.methods.toPublic = function () {
  return {
    sessionId: this.sessionId,
    name: this.name,
    color: this.color,
    totalClaims: this.totalClaims,
    currentTiles: this.currentTiles,
    isOnline: this.isOnline,
  };
};

module.exports = mongoose.model('Player', playerSchema);
