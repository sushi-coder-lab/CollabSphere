import mongoose from 'mongoose';
import Project from '../models/Project.js';
import FileModel from '../models/File.js';

// Middleware to verify user is owner OR member of the project
export const checkProjectAccess = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.params.id;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format'
      });
    }

    let project = await Project.findById(projectId)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    if (!project && req.params.fileId) {
      const file = await FileModel.findById(req.params.fileId);

      if (file) {
        req.project = { _id: file.project };
        req.isProjectOwner = false;
        return next();
      }
    }

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const userId = req.user._id.toString();
    const isOwner = project.owner._id.toString() === userId;
    const isMember = project.members.some((m) => m._id.toString() === userId);

    if (!isOwner && !isMember) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You are not a member of this project.'
      });
    }

    req.project = project;
    req.isProjectOwner = isOwner;
    next();
  } catch (error) {
    next(error);
  }
};

// Middleware to verify user is ONLY the owner of the project
export const checkProjectOwner = async (req, res, next) => {
  try {
    const projectId = req.params.projectId || req.params.id;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID format'
      });
    }

    const project = await Project.findById(projectId)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    const userId = req.user._id.toString();
    if (project.owner._id.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only the project owner can perform this action.'
      });
    }

    req.project = project;
    req.isProjectOwner = true;
    next();
  } catch (error) {
    next(error);
  }
};
