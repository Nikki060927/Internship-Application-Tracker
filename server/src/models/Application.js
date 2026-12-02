import mongoose from 'mongoose';

const timelineStageSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    type: {
      type: String,
      enum: ['round', 'assessment', 'interview', 'deadline'],
      default: 'round',
    },
    status: {
      type: String,
      enum: ['Completed', 'Scheduled', 'Pending'],
      default: 'Scheduled',
    },
    notes: { type: String, default: '' },
  },
  {
    _id: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  }
);

const applicationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    companyName: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    website: { type: String, default: '' },
    applicationLink: { type: String, default: '' },
    applicationDate: { type: String, required: true },
    deadlineDate: { type: String, default: '' },
    workMode: {
      type: String,
      enum: ['Remote', 'On-site', 'Hybrid'],
      default: 'Remote',
    },
    stipendType: {
      type: String,
      enum: ['Paid', 'Unpaid'],
      default: 'Paid',
    },
    stipendAmount: { type: String, default: '' },
    status: {
      type: String,
      enum: [
        'Applied',
        'In Progress',
        'Assessment',
        'Interview Scheduled',
        'Yet to Hear',
        'Selected',
        'Rejected',
      ],
      default: 'Applied',
    },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
    notes: { type: String, default: '' },
    jdAttachment: {
      type: {
        name: String,
        size: Number,
        uploadedAt: String,
        fileDataUrl: String,
      },
      default: null,
    },
    timeline: {
      type: [timelineStageSchema],
      default: [],
    },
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

export const Application = mongoose.model('Application', applicationSchema);

