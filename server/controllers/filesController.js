import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import FileModel from '../models/File.js';
import Project from '../models/Project.js';
import Activity from '../models/Activity.js';
import cloudinary, {
  isCloudinaryConfigured
} from '../config/cloudinary.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadRoot = path.join(__dirname, '../../uploads');

// ======================================================
// ALLOWED FILE TYPES
// ======================================================

const allowedMimeTypes = [
  // Images
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',

  // Documents
  'application/pdf',

  // Text
  'text/plain',
  'text/markdown',
  'text/css',
  'text/html',
  'text/yaml',

  // JavaScript / TypeScript
  'application/javascript',
  'text/javascript',
  'text/jsx',
  'application/x-javascript',

  // Data
  'application/json',
  'application/xml',
  'text/xml',

  // YAML
  'application/x-yaml',

  // Archives
  'application/zip',
  'application/x-tar',

  // Generic binary
  'application/octet-stream'
];

const allowedExtensions = [
  // Images
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',

  // Documents
  '.pdf',

  // Text
  '.txt',
  '.md',

  // JavaScript / TypeScript
  '.js',
  '.jsx',
  '.ts',
  '.tsx',

  // Python
  '.py',

  // Data
  '.json',
  '.csv',

  // Web
  '.css',
  '.html',
  '.xml',

  // YAML
  '.yaml',
  '.yml',

  // Archives
  '.zip',
  '.tar'
];

// ======================================================
// VALIDATE UPLOAD
// ======================================================

const ensureValidUpload = (file) => {
  if (!file) {
    throw new Error('Please select a file to upload');
  }

  const ext = path.extname(file.originalname).toLowerCase();

  const mimeAllowed = allowedMimeTypes.includes(file.mimetype);
  const extensionAllowed = allowedExtensions.includes(ext);

  if (!mimeAllowed && !extensionAllowed) {
    throw new Error(
      `Unsupported file type: ${file.originalname} (${file.mimetype})`
    );
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error('File size must be 10MB or less');
  }
};

// ======================================================
// UPLOAD TO CLOUDINARY
// ======================================================

const uploadToCloudinary = async (file) => {
  if (!file || !isCloudinaryConfigured()) {
    return null;
  }

  const ext = path.extname(file.originalname);
  const baseName = path.basename(file.originalname, ext);

  const safeName = baseName
    .replace(/[^a-zA-Z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  const publicId = `${Date.now()}-${safeName || 'file'}`;
  const mimeType = (file.mimetype || '').toLowerCase();
  const resourceType = mimeType.startsWith('image/')
    ? 'image'
    : mimeType.startsWith('video/')
      ? 'video'
      : 'raw';

  const result = await cloudinary.uploader.upload(file.path, {
    folder: 'collabsphere',
    public_id: publicId,
    resource_type: resourceType
  });

  return {
    secureUrl: result.secure_url,
    publicId: result.public_id,
    resourceType: result.resource_type
  };
};

// ======================================================
// DELETE LOCAL FILE
// ======================================================

const deleteLocalFileIfExists = (filePath) => {
  if (!filePath) {
    return;
  }

  // Cloudinary URL is not a local file.
  if (/^https?:\/\//i.test(filePath)) {
    return;
  }

  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);

      console.log(`[File Cleanup] Deleted local file: ${filePath}`);
    }
  } catch (error) {
    console.warn(
      `[File Cleanup] Could not delete ${filePath}:`,
      error.message
    );
  }
};

// ======================================================
// UPLOAD FILE
// ======================================================

export const uploadProjectFile = async (req, res, next) => {
  try {
    const project = req.project;
    const file = req.file;

    ensureValidUpload(file);

    let cloudinaryUpload = null;

    // --------------------------------------------------
    // Upload to Cloudinary if configured
    // --------------------------------------------------

    if (isCloudinaryConfigured()) {
      cloudinaryUpload = await uploadToCloudinary(file);

      // Cloudinary upload successful.
      // Remove temporary local file.
      if (file.path && fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    }

    // --------------------------------------------------
    // Save file metadata in MongoDB
    // --------------------------------------------------

    const record = await FileModel.create({
      project: project._id,
      uploadedBy: req.user._id,

      originalName: file.originalname,

      fileName: file.filename,

      filePath: cloudinaryUpload
        ? cloudinaryUpload.secureUrl
        : file.path,

      mimeType:
        file.mimetype || 'application/octet-stream',

      size: file.size,

      cloudinaryPublicId:
        cloudinaryUpload
          ? cloudinaryUpload.publicId
          : null,

      resourceType:
        cloudinaryUpload
          ? cloudinaryUpload.resourceType
          : 'file'
    });

    // --------------------------------------------------
    // Activity
    // --------------------------------------------------

    await Activity.log({
      projectId: project._id,
      userId: req.user._id,
      action: 'FILE_UPLOADED',
      metadata: {
        fileName: file.originalname,
        size: file.size
      }
    });

    return res.status(201).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        file: record
      }
    });
  } catch (error) {
    next(error);
  }
};

// ======================================================
// LIST PROJECT FILES
// ======================================================

export const listProjectFiles = async (req, res, next) => {
  try {
    const project = req.project;

    const files = await FileModel.find({
      project: project._id
    })
      .populate('uploadedBy', 'name email avatar')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: files.length,
      data: {
        files
      }
    });
  } catch (error) {
    next(error);
  }
};

// ======================================================
// GET FILE BY ID
// ======================================================

export const getFileById = async (req, res, next) => {
  try {
    const file = await FileModel.findById(req.params.fileId)
      .populate('uploadedBy', 'name email avatar');

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    const project = await Project.findById(file.project)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const currentUserId = req.user._id.toString();

    const isOwner =
      project.owner && project.owner._id
        ? project.owner._id.toString() === currentUserId
        : project.owner?.toString() === currentUserId;

    const isMember = project.members
      ? project.members.some((member) =>
          (member._id
            ? member._id.toString()
            : member.toString()) === currentUserId
        )
      : false;

    if (
      !isOwner &&
      !isMember &&
      project.visibility !== 'public'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this file'
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        file,
        project
      }
    });
  } catch (error) {
    next(error);
  }
};

// ======================================================
// DELETE FILE
// ======================================================

export const deleteFile = async (req, res, next) => {
  try {
    // --------------------------------------------------
    // 1. Find MongoDB record
    // --------------------------------------------------

    const file = await FileModel.findById(
      req.params.fileId
    );

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    // --------------------------------------------------
    // 2. Resolve project context safely
    // --------------------------------------------------
    // A file can be orphaned if the project was deleted earlier, or the
    // referenced project no longer exists. In that case, only the uploader
    // should be able to delete the file registration.
    const projectFromRoute = req.project;
    let project = projectFromRoute;

    if (!project && file.project) {
      project = await Project.findById(file.project)
        .populate('owner', 'name email avatar')
        .populate('members', 'name email avatar');
    }

    if (!project && req.params.projectId) {
      project = await Project.findById(req.params.projectId)
        .populate('owner', 'name email avatar')
        .populate('members', 'name email avatar');
    }

    // --------------------------------------------------
    // 3. Check permission
    // --------------------------------------------------

    const currentUserId = req.user._id.toString();
    const isUploader =
      file.uploadedBy && file.uploadedBy.toString() === currentUserId;

    if (project) {
      const isOwner =
        project.owner && project.owner._id
          ? project.owner._id.toString() === currentUserId
          : project.owner?.toString() === currentUserId;

      if (!isOwner && !isUploader) {
        return res.status(403).json({
          success: false,
          message: 'Access denied to delete this file'
        });
      }
    } else if (!isUploader) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to delete this file'
      });
    }

    // --------------------------------------------------
    // 4. Delete from Cloudinary
    // --------------------------------------------------

    if (
      file.cloudinaryPublicId &&
      isCloudinaryConfigured()
    ) {
      try {
        const resourceType =
          file.resourceType || 'raw';

        const cloudinaryResult =
          await cloudinary.uploader.destroy(
            file.cloudinaryPublicId,
            {
              resource_type: resourceType
            }
          );

        console.log(
          '[Cloudinary Cleanup]',
          cloudinaryResult
        );

        const cloudinaryResultText =
          cloudinaryResult?.result || '';
        const cloudinaryErrorText =
          cloudinaryResult?.error?.message || '';
        const cloudinaryMissing =
          cloudinaryResultText === 'not found' ||
          /not found|resource not found|not_found/i.test(
            cloudinaryErrorText
          ) ||
          cloudinaryResult?.error?.http_code === 404;

        if (
          !cloudinaryMissing &&
          cloudinaryResultText !== 'ok' &&
          !/not found|resource not found|not_found/i.test(
            cloudinaryResultText
          )
        ) {
          return res.status(500).json({
            success: false,
            message:
              'Could not delete file from cloud storage'
          });
        }
      } catch (cloudError) {
        const cloudErrorMessage =
          cloudError?.message || '';

        if (
          /not found|resource not found|not_found/i.test(
            cloudErrorMessage
          )
        ) {
          console.warn(
            '[Cloudinary Cleanup] Asset already missing; continuing delete.'
          );
        } else {
          console.error(
            '[Cloudinary Cleanup] Failed:',
            cloudErrorMessage
          );

          return res.status(500).json({
            success: false,
            message:
              'Could not delete file from cloud storage'
          });
        }
      }
    }

    // --------------------------------------------------
    // 5. Delete local file
    // --------------------------------------------------

    if (!file.cloudinaryPublicId) {
      deleteLocalFileIfExists(file.filePath);
    }

    // --------------------------------------------------
    // 6. Delete MongoDB record
    // --------------------------------------------------

    await FileModel.findByIdAndDelete(file._id);

    // --------------------------------------------------
    // 7. Activity log
    // --------------------------------------------------

    await Activity.log({
      projectId: project ? project._id : file.project,
      userId: req.user._id,
      action: 'FILE_DELETED',
      metadata: {
        fileName: file.originalName
      }
    });

    // --------------------------------------------------
    // 8. Response
    // --------------------------------------------------

    return res.status(200).json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// ======================================================
// DOWNLOAD FILE
// ======================================================

export const downloadFile = async (req, res, next) => {
  try {
    const file = await FileModel.findById(
      req.params.fileId
    );

    if (!file) {
      return res.status(404).json({
        success: false,
        message: 'File not found'
      });
    }

    const project = await Project.findById(file.project)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const currentUserId = req.user._id.toString();

    const isOwner =
      project.owner && project.owner._id
        ? project.owner._id.toString() === currentUserId
        : project.owner?.toString() === currentUserId;

    const isMember = project.members
      ? project.members.some((member) =>
          (member._id
            ? member._id.toString()
            : member.toString()) === currentUserId
        )
      : false;

    if (
      !isOwner &&
      !isMember &&
      project.visibility !== 'public'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to download this file'
      });
    }

    // --------------------------------------------------
    // Cloudinary file
    // --------------------------------------------------

    if (
      file.cloudinaryPublicId &&
      /^https?:\/\//i.test(file.filePath)
    ) {
      return res.redirect(file.filePath);
    }

    // --------------------------------------------------
    // Local file
    // --------------------------------------------------

    if (!file.filePath) {
      return res.status(404).json({
        success: false,
        message: 'File path not available'
      });
    }

    if (!fs.existsSync(file.filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Stored file no longer exists'
      });
    }

    return res.download(
      file.filePath,
      file.originalName
    );
  } catch (error) {
    next(error);
  }
};

// ======================================================
// CREATE UPLOAD STORAGE
// ======================================================

export const createUploadStorage = () => {
  if (!fs.existsSync(uploadRoot)) {
    fs.mkdirSync(uploadRoot, {
      recursive: true
    });
  }

  return uploadRoot;
};

