import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  eventId: { type: String, required: true, unique: true },
  domain: { type: String, required: true },
  page: { type: String, required: true },
  occurredAt: { type: Date, required: true, index: true },
}, { versionKey: false });

const campaignSchema = new mongoose.Schema({
  name: { type: String, required: true },
  domains: { type: [String], required: true },
  status: { type: String, enum: ['planned', 'active', 'completed'], default: 'planned' },
}, { timestamps: true, versionKey: false });

export const Event = mongoose.model('Event', eventSchema);
export const Campaign = mongoose.model('Campaign', campaignSchema);

export async function connectDatabase() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/marketpulse', {
    serverSelectionTimeoutMS: 5000,
  });
  await Event.init();
}
