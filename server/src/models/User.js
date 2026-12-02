import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['student', 'admin'],
      required: true,
      default: 'student',
    },
    username: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    phone: { type: String, default: '' },
    university: { type: String, default: '' },
    major: { type: String, default: '' },
    graduationYear: { type: String, default: '2027' },
    gpa: { type: String, default: '' },
    location: { type: String, default: '' },
    bio: { type: String, default: '' },
    department: { type: String, default: '' },
    title: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active',
    },
    createdAt: { type: String, required: true },
    lastLoginAt: { type: String, required: true },
  },
  {
    versionKey: false,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.passwordHash;
        return ret;
      },
    },
  }
);

export const User = mongoose.model('User', userSchema);

