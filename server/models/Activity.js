import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    action: {
      type: String,
      required: true,
      enum: [
        'PROJECT_CREATED',
        'PROJECT_UPDATED',
        'MEMBER_ADDED',
        'MEMBER_REMOVED',
        'NOTE_CREATED',
        'NOTE_UPDATED',
        'NOTE_DELETED',
        'FILE_UPLOADED',
        'FILE_DELETED',
        'AI_EXPLANATION',
        'DOCS_GENERATED',
        'README_GENERATED'
      ]
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

activitySchema.index({ project: 1, createdAt: -1 });

// Static helper to record activity seamlessly
activitySchema.statics.log = async function ({ projectId, userId, action, metadata = {} }) {
  try {
    return await this.create({
      project: projectId,
      user: userId,
      action,
      metadata
    });
  } catch (err) {
    console.error(`[Activity] Failed to log activity ${action}:`, err.message);
  }
};

const Activity = mongoose.model('Activity', activitySchema);
export default Activity;
