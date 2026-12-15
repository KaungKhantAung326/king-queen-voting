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

// 1. လက်ရှိ Admin စာရင်းအားလုံး ကြည့်ရန်
router.get('/admins', protect, adminOnly, async (req, res) => {
  try {
    const admins = await User.find({ role: 'admin' }).select('name email createdAt');
    res.json({ admins });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load admins.' });
  }
});

// 2. Gmail ရိုက်ထည့်ပြီး Admin အသစ်ခန့်ရန်
router.post('/admins', protect, adminOnly, async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    if (!email) return res.status(400).json({ message: 'Please enter a Gmail address.' });

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: 'Account not found. Ask this person to Sign Up / Login first.',
      });
    }
    if (user.role === 'admin') {
      return res.status(400).json({ message: 'This user is already an Admin.' });
    }

    user.role = 'admin';
    await user.save();
    res.json({ message: `${user.name} is now an Admin!`, admin: user });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add admin.' });
  }
});

// 3. Admin ရာထူး ပြန်ဖြုတ်ရန် (မိမိကိုယ်ကိုယ် မဖြုတ်မိအောင် ကာကွယ်ထားသည်)
router.delete('/admins/:id', protect, adminOnly, async (req, res) => {
  try {
    if (req.user._id.toString() === req.params.id) {
      return res.status(400).json({ message: 'You cannot remove your own Admin access.' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.role = 'voter';
    await user.save();
    res.json({ message: `${user.name} has been removed from Admins.` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove admin.' });
  }
});

module.exports = router;