import mongoose from 'mongoose';

const AlertSchema = new mongoose.Schema({
  id: Number,
  competitor: String,
  type: String,
  severity: String,
  message: String,
  timestamp: { type: Date, default: () => new Date() }
}, { timestamps: true });

export default mongoose.models.Alert || mongoose.model('Alert', AlertSchema);
