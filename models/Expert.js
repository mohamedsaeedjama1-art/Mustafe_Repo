const mongoose = require('mongoose');

const expertSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Expert name is required'],
      trim: true,
      minlength: [3, 'Name must be at least 3 characters'],
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    facultyOfConsulting: {
      type: String,
      required: [true, 'Faculty of consulting is required'],
      trim: true,
      enum: [
        'Business and Administration',
        'Computing and Technologies',
        'Engineering',
        'Medicine and Health Sciences',
      ],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    specialization: {
      type: [String],
      default: [],
    },
    // isAvailable: {
    //   type: Boolean,
    //   default: true,
    // },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Expert', expertSchema);