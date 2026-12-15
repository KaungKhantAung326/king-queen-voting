const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
  isMajorVotingOpen: { type: Boolean, default: true },
  isWholeVotingOpen: { type: Boolean, default: true },
  majors: { type: [String], default: ['CEIT', 'Civil', 'EC', 'EP', 'Mech'] },
});

module.exports = mongoose.model('Setting', settingSchema);