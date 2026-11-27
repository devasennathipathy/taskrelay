import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['pending_parent', 'assigned_student', 'in_progress', 'completed'],
      default: 'pending_parent',
    },
    dueDate: { type: Date },
    studentNotes: { type: String, default: '' },
    // Timer fields. accumulatedSeconds holds time from earlier Start/Pause runs;
    // lastResumedAt is set only while the timer is running.
    startTime: { type: Date },
    endTime: { type: Date },
    lastResumedAt: { type: Date, default: null },
    accumulatedSeconds: { type: Number, default: 0 },
    durationMinutes: { type: Number, default: 0 },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('Task', taskSchema);
