import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
      index: true
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    originalName: {
      type: String,
      required: true,
      trim: true
    },
    fileName: {
      type: String,
      required: true,
      trim: true
    },
    filePath: {
      type: String,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    size: {
      type: Number,
      required: true
    },
    cloudinaryPublicId: {
      type: String,
      default: null
    },
    resourceType: {
      type: String,
      default: 'file'
    }
  },
  {
    timestamps: { createdAt: true, updatedAt: false }
  }
);

fileSchema.index({ project: 1, createdAt: -1 });

const File = mongoose.model('File', fileSchema);
export default File;
