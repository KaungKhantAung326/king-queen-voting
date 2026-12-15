const mongoose = require('mongoose');

const MAJORS = ['CEIT', 'Civil', 'EC', 'EP', 'Mech'];

const wholeVoteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  wholeKingMajor: { type: String, enum: MAJORS, required: true },
  wholeQueenMajor: { type: String, enum: MAJORS, required: true },
}, { timestamps: true });

module.exports = mongoose.model('WholeVote', wholeVoteSchema);