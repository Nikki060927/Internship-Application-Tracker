import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },
    channel: { type: String, default: 'In-App' },
    scheduleTag: { type: String, default: 'Reminder' },
    eventDate: { type: String, required: true },
    createdAt: { type: String, required: true },
    read: { type: Boolean, default: false },
    relatedAppId: { type: String, default: null },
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

export const Notification = mongoose.model('Notification', notificationSchema);

