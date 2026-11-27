import mongoose from 'mongoose';

const chatUpdateSchema = new mongoose.Schema(
  {
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rawMessage: { type: String, required: true },
    // { progress, pending, parentNote, actionNeeded }
    aiSummary: { type: Object, required: true },
    aiProviderUsed: { type: String, enum: ['groq', 'gemini', 'nvidia', 'fallback'], required: true },
    statsSnapshot: {
      completed: Number,
      pending: Number,
      avgMinutes: Number,
      overdue: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.model('ChatUpdate', chatUpdateSchema);
