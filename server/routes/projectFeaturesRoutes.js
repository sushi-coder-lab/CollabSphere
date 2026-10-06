import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { protect } from '../middleware/authMiddleware.js';
import { checkProjectAccess, checkProjectOwner } from '../middleware/projectAuthMiddleware.js';
import { listProjectNotes, createNote, getNoteById, updateNote, deleteNote } from '../controllers/notesController.js';
import { listProjectFiles, uploadProjectFile, getFileById, deleteFile, downloadFile, createUploadStorage } from '../controllers/filesController.js';
import Activity from '../models/Activity.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = createUploadStorage();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${file.originalname.replace(/\s+/g, '-')}`;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = [
    'image/jpeg', 'image/png', 'image/gif', 'image/webp',
    'application/pdf', 'text/plain', 'text/markdown', 'application/json',
    'application/javascript', 'text/javascript', 'text/css', 'text/html',
    'application/xml', 'application/x-yaml', 'text/yaml', 'application/x-tar', 'application/zip'
  ];

  const ext = path.extname(file.originalname).toLowerCase();
  const accepted = allowed.includes(file.mimetype) || ['.js', '.jsx', '.ts', '.tsx', '.py', '.md', '.json', '.txt', '.css', '.html', '.xml', '.yaml', '.yml', '.csv', '.pdf'].includes(ext);

  if (!accepted) {
    cb(new Error('Unsupported file type'));
    return;
  }

  cb(null, true);
};

import Note from '../models/Note.js';
import FileModel from '../models/File.js';

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }
});

const router = express.Router({ mergeParams: true });

router.get('/projects/:projectId/notes', protect, checkProjectAccess, listProjectNotes);
router.post('/projects/:projectId/notes', protect, checkProjectAccess, createNote);
router.get('/notes/:noteId', protect, getNoteById);
router.put('/notes/:noteId', protect, updateNote);
router.delete('/notes/:noteId', protect, deleteNote);

router.get('/projects/:projectId/files', protect, checkProjectAccess, listProjectFiles);
router.post('/projects/:projectId/files', protect, checkProjectAccess, upload.single('file'), uploadProjectFile);
router.get('/files/:fileId', protect, getFileById);
router.delete('/files/:fileId', protect, deleteFile);
router.get('/files/:fileId/download', protect, downloadFile);

router.get('/projects/:projectId/analytics', protect, checkProjectAccess, async (req, res, next) => {
  try {
    const project = req.project;
    const [activities, totalActivities, noteCount, fileCount] = await Promise.all([
      Activity.find({ project: project._id })
        .populate('user', 'name email avatar')
        .sort({ createdAt: -1 })
        .limit(20),
      Activity.countDocuments({ project: project._id }),
      Note.countDocuments({ project: project._id }),
      FileModel.countDocuments({ project: project._id })
    ]);

    const memberCount = (project.members?.length || 0) + 1;

    res.status(200).json({
      success: true,
      data: {
        totalActivity: totalActivities,
        notesCreated: noteCount,
        filesUploaded: fileCount,
        teamMembers: memberCount,
        activity: activities,
        project
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
