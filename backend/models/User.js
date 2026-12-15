const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String }, // Google Login ဆိုရင် null ဖြစ်နိုင်သည်
  googleId: { type: String },
  role: { type: String, enum: ['voter', 'admin'], default: 'voter' },
  resetPasswordToken: String,
  resetPasswordExpire: Date,
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);