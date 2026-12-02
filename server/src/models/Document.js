import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: { type: String, required: true },
    versionLabel: { type: String, default: '' },
    title: { type: String, required: true, trim: true },
    fileName: { type: String, required: true },
    fileType: { type: String, default: 'PDF' },
    size: { type: Number, default: 0 },
    uploadedAt: { type: String, required: true },
    description: { type: String, default: '' },
    previewContent: { type: String, default: '' },
    fileDataUrl: { type: String, default: '' },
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

export const DocumentItem = mongoose.model('DocumentItem', documentSchema);

