import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    time: { type: String, default: '09:00' },
    notes: { type: String, default: '' },
  },
  {
    timestamps: true,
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

export const Reminder = mongoose.model('Reminder', reminderSchema);

