import express from 'express';
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  getPublicProjectById,
  getDashboardActivity
} from '../controllers/projectController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  checkProjectAccess,
  checkProjectOwner
} from '../middleware/projectAuthMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, createProject)
  .get(protect, getProjects);

router.get('/dashboard/activity', protect, getDashboardActivity);

router.route('/:id')
  .get(protect, checkProjectAccess, getProjectById)
  .put(protect, checkProjectOwner, updateProject)
  .delete(protect, checkProjectOwner, deleteProject);

router.post('/:id/members', protect, checkProjectOwner, addMember);
router.delete('/:id/members/:userId', protect, checkProjectAccess, removeMember);
router.get('/public/:id', getPublicProjectById);

export default router;
