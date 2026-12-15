const mongoose = require('mongoose');

const MAJORS = ['CEIT', 'Civil', 'EC', 'EP', 'Mech'];

const majorVoteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  major: { type: String, enum: MAJORS, required: true },
  kingNumber: { type: Number, required: true, min: 1 },
  queenNumber: { type: Number, required: true, min: 1 },
}, { timestamps: true });

majorVoteSchema.index({ userId: 1, major: 1 }, { unique: true });

module.exports = mongoose.model('MajorVote', majorVoteSchema);