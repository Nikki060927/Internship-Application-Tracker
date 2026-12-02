import mongoose from 'mongoose';

const mockSessionSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    questionId: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: String, required: true },
    prompt: { type: String, required: true },
    answerNotes: { type: String, default: '' },
    durationSeconds: { type: Number, default: 0 },
    confidence: {
      type: String,
      enum: ['Confident', 'Needs Review'],
      default: 'Confident',
    },
    practicedAt: { type: String, required: true },
  },
  {
    versionKey: false,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        ret.studentId = ret.studentId.toString();
        delete ret._id;
        return ret;
      },
    },
  }
);

export const MockSession = mongoose.model('MockSession', mockSessionSchema);

