const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Task title is required'],
    trim: true,
  },
  category: {
    type: String,
    enum: ['access', 'setup', 'codebase'],
    required: [true, 'Task category is required'],
  },
  isCompleted: {
    type: Boolean,
    default: false,
  },
  completedAt: {
    type: Date,
    default: null,
  },
});

const engineerSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ['backend', 'frontend', 'fullstack', 'devops'],
      required: [true, 'Role is required'],
    },
    mentorName: {
      type: String,
      trim: true,
    },
    startDate: {
      type: Date,
      default: Date.now,
    },
    tasks: {
      type: [taskSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

engineerSchema.virtual('completionPercentage').get(function () {
  if (!this.tasks || this.tasks.length === 0) return 0;
  const done = this.tasks.filter((t) => t.isCompleted).length;
  return Math.round((done / this.tasks.length) * 100);
});

module.exports = mongoose.model('Engineer', engineerSchema);
