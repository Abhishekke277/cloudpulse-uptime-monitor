import mongoose from 'mongoose';

const healthLogSchema = new mongoose.Schema({
  serviceId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Service',
    required: true,
    index: true,
  },
  statusCode: {
    type: Number,
    default: null,
  },
  latencyMs: {
    type: Number,
    required: true,
  },
  isUp: {
    type: Boolean,
    required: true,
  },
  errorMessage: {
    type: String,
    default: null,
  },
  checkedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model('HealthLog', healthLogSchema);