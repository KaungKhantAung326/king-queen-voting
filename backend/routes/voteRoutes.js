const express = require('express');
const MajorVote = require('../models/MajorVote');
const WholeVote = require('../models/WholeVote');
const Setting = require('../models/Setting');
const { protect } = require('../middleware/auth');

const router = express.Router();

const getSettings = async () => {
  let setting = await Setting.findOne();
  if (!setting) setting = await Setting.create({});
  return setting;
};

// မိမိ မဲပေးပြီးသား စာရင်းနဲ့ Settings ယူရန်
router.get('/status', protect, async (req, res) => {
  try {
    const [majorVotes, wholeVote, settings] = await Promise.all([
      MajorVote.find({ userId: req.user._id }),
      WholeVote.findOne({ userId: req.user._id }),
      getSettings(),
    ]);
    res.json({ majorVotes, wholeVote, settings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load voting status.' });
  }
});

// Major တစ်ခုအတွက် King & Queen ခါးနံပါတ် မဲပေးရန်
router.post('/major', protect, async (req, res) => {
  try {
    const settings = await getSettings();
    if (!settings.isMajorVotingOpen)
      return res.status(403).json({ message: 'Major voting is currently closed.' });

    const { major, kingNumber, queenNumber } = req.body;
    const vote = await MajorVote.create({
      userId: req.user._id,
      major,
      kingNumber,
      queenNumber,
    });

    res.status(201).json({ message: `Voted for ${major} successfully!`, vote });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: 'You have already voted for this major.' });
    res.status(400).json({ message: err.message });
  }
});

// The Whole King & Queen (Major နာမည်ဖြင့်) မဲပေးရန်
router.post('/whole', protect, async (req, res) => {
  try {
    const settings = await getSettings();
    if (!settings.isWholeVotingOpen)
      return res.status(403).json({ message: 'The Whole voting is currently closed.' });

    const { wholeKingMajor, wholeQueenMajor } = req.body;
    const vote = await WholeVote.create({
      userId: req.user._id,
      wholeKingMajor,
      wholeQueenMajor,
    });

    res.status(201).json({ message: 'Your Whole King & Queen vote has been cast!', vote });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ message: 'You have already voted for The Whole King & Queen.' });
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;