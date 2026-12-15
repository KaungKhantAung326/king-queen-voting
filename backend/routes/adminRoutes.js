const express = require('express');
const MajorVote = require('../models/MajorVote');
const WholeVote = require('../models/WholeVote');
const Setting = require('../models/Setting');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Major 5 ခုလုံး + The Whole ရလဒ် စုစုပေါင်း ထုတ်ပေးရန်
router.get('/results', protect, adminOnly, async (req, res) => {
  try {
    const [majorKings, majorQueens, wholeKings, wholeQueens, totalUsers, settings] =
      await Promise.all([
        MajorVote.aggregate([
          { $group: { _id: { major: '$major', number: '$kingNumber' }, votes: { $sum: 1 } } },
          { $sort: { votes: -1, '_id.number': 1 } },
        ]),
        MajorVote.aggregate([
          { $group: { _id: { major: '$major', number: '$queenNumber' }, votes: { $sum: 1 } } },
          { $sort: { votes: -1, '_id.number': 1 } },
        ]),
        WholeVote.aggregate([
          { $group: { _id: '$wholeKingMajor', votes: { $sum: 1 } } },
          { $sort: { votes: -1 } },
        ]),
        WholeVote.aggregate([
          { $group: { _id: '$wholeQueenMajor', votes: { $sum: 1 } } },
          { $sort: { votes: -1 } },
        ]),
        User.countDocuments({ role: 'voter' }),
        Setting.findOne(),
      ]);

    res.json({
      majorKings,
      majorQueens,
      wholeKings,
      wholeQueens,
      totalUsers,
      settings: settings || { isMajorVotingOpen: true, isWholeVotingOpen: true },
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch results.' });
  }
});

// Voting အဖွင့်/အပိတ် ပြောင်းရန်
router.patch('/settings', protect, adminOnly, async (req, res) => {
  try {
    let setting = await Setting.findOne();
    if (!setting) setting = await Setting.create({});

    if (typeof req.body.isMajorVotingOpen === 'boolean')
      setting.isMajorVotingOpen = req.body.isMajorVotingOpen;
    if (typeof req.body.isWholeVotingOpen === 'boolean')
      setting.isWholeVotingOpen = req.body.isWholeVotingOpen;

    await setting.save();
    res.json({ message: 'Voting settings updated.', settings: setting });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update settings.' });
  }
});

// မဲစာရင်းအားလုံး Reset လုပ်ရန် (User အကောင့်များ မပျက်ပါ)
router.delete('/reset-votes', protect, adminOnly, async (req, res) => {
  try {
    await Promise.all([
      MajorVote.deleteMany({}),
      WholeVote.deleteMany({}),
    ]);

    // Voting ကို အလိုအလျောက် ပြန်ဖွင့်ထားချင်ရင် အောက်က ၂ ကြောင်း ထားနိုင်ပါတယ်
    await Setting.findOneAndUpdate(
      {},
      { isMajorVotingOpen: true, isWholeVotingOpen: true },
      { upsert: true }
    );

    res.json({ message: 'All votes have been reset for a new event.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reset votes.' });
  }
});

module.exports = router;