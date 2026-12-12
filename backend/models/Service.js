import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      maxlength: [60, 'Service name cannot exceed 60 characters'],
    },
    url: {
      type: String,
      required: [true, 'Endpoint URL is required'],
      trim: true,
      validate: {
        validator: (value) => /^https?:\/\/.+/.test(value),
        message: 'URL must start with http:// or https://',
      },
    },
    environment: {
      type: String,
      enum: ['Production', 'Staging', 'Development'],
      default: 'Production',
    },
    expectedStatus: {
      type: Number,
      default: 200,
    },
    currentStatus: {
      type: String,
      enum: ['UP', 'DOWN', 'PENDING'],
      default: 'PENDING',
    },
    lastStatusCode: {
      type: Number,
      default: null,
    },
    lastLatencyMs: {
      type: Number,
      default: null,
    },
    lastCheckedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Service', serviceSchema);