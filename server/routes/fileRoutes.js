import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { checkProjectAccess, checkProjectOwner } from '../middleware/projectAuthMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';
import {
  uploadProjectFile,
  listProjectFiles,
  getFileById,
  deleteFile,
  downloadFile
} from '../controllers/filesController.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

// File upload route: POST /api/files/:projectId/upload
router.post(
  '/:projectId/upload',
  (req, res, next) => {
    req.params.id = req.params.projectId;
    next();
  },
  checkProjectAccess,
  upload.single('file'),
  uploadProjectFile
);

// List all files in a project: GET /api/files/:projectId/files
router.get(
  '/:projectId/files',
  (req, res, next) => {
    req.params.id = req.params.projectId;
    next();
  },
  checkProjectAccess,
  listProjectFiles
);

// Get specific file: GET /api/files/:projectId/files/:fileId
router.get(
  '/:projectId/files/:fileId',
  (req, res, next) => {
    req.params.id = req.params.projectId;
    next();
  },
  checkProjectAccess,
  getFileById
);

// Delete file: DELETE /api/files/:projectId/files/:fileId
router.delete(
  '/:projectId/files/:fileId',
  (req, res, next) => {
    req.params.id = req.params.projectId;
    next();
  },
  checkProjectAccess,
  deleteFile
);

// Download file: GET /api/files/:projectId/files/:fileId/download
router.get(
  '/:projectId/files/:fileId/download',
  (req, res, next) => {
    req.params.id = req.params.projectId;
    next();
  },
  checkProjectAccess,
  downloadFile
);

export default router;

