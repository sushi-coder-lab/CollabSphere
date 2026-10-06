import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Project from '../models/Project.js';
import User from '../models/User.js';
import Activity from '../models/Activity.js';
import Note from '../models/Note.js';
import FileModel from '../models/File.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res, next) => {
  try {
    const { name, description, visibility } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Project name is required'
      });
    }

    const project = await Project.create({
      name: name.trim(),
      description: description ? description.trim() : '',
      visibility: visibility === 'public' ? 'public' : 'private',
      owner: req.user._id,
      members: []
    });

    // Populate owner
    await project.populate('owner', 'name email avatar');

    // Log Activity
    await Activity.log({
      projectId: project._id,
      userId: req.user._id,
      action: 'PROJECT_CREATED',
      metadata: { name: project.name }
    });

    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: { project }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all projects for current user (owned or member)
// @route   GET /api/projects
// @access  Private
export const getProjects = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const projects = await Project.find({
      $or: [{ owner: userId }, { members: userId }]
    })
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar')
      .sort({ updatedAt: -1 });

    const projectsWithCounts = await Promise.all(
      projects.map(async (p) => {
        const notesCount = await Note.countDocuments({ project: p._id });
        const filesCount = await FileModel.countDocuments({ project: p._id });
        return {
          ...p.toObject(),
          notesCount,
          filesCount
        };
      })
    );

    res.status(200).json({
      success: true,
      count: projectsWithCounts.length,
      data: { projects: projectsWithCounts }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard activity across user's projects
// @route   GET /api/projects/dashboard/activity
// @access  Private
export const getDashboardActivity = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const userProjects = await Project.find({
      $or: [{ owner: userId }, { members: userId }]
    }).select('_id');

    const projectIds = userProjects.map((p) => p._id);

    const [activities, aiUsageCount] = await Promise.all([
      Activity.find({ project: { $in: projectIds } })
        .populate('user', 'name email avatar')
        .populate('project', 'name')
        .sort({ createdAt: -1 })
        .limit(10),
      Activity.countDocuments({
        $or: [
          { user: userId },
          { project: { $in: projectIds } }
        ],
        action: { $in: ['AI_EXPLANATION', 'DOCS_GENERATED', 'README_GENERATED'] }
      })
    ]);

    res.status(200).json({
      success: true,
      data: {
        activities,
        aiUsage: aiUsageCount
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single project by ID
// @route   GET /api/projects/:id
// @access  Private
export const getProjectById = async (req, res, next) => {
  try {
    // req.project is already populated from checkProjectAccess
    const project = req.project;

    res.status(200).json({
      success: true,
      data: {
        project,
        isOwner: req.isProjectOwner
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single public project by ID
// @route   GET /api/projects/public/:id
// @access  Public
export const getPublicProjectById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const project = await Project.findById(id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    if (project.visibility !== 'public') {
      return res.status(403).json({
        success: false,
        message: 'This project is private and not publicly accessible'
      });
    }

    const notes = await Note.find({ project: project._id })
      .populate('author', 'name email avatar')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      data: {
        project,
        notes,
        isPublic: true
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Owner only)
export const updateProject = async (req, res, next) => {
  try {
    const { name, description, visibility } = req.body;
    const project = req.project;

    if (name) project.name = name.trim();
    if (description !== undefined) project.description = description.trim();
    if (visibility && ['private', 'public'].includes(visibility)) {
      project.visibility = visibility;
    }

    await project.save();

    await Activity.log({
      projectId: project._id,
      userId: req.user._id,
      action: 'PROJECT_UPDATED',
      metadata: { name: project.name, visibility: project.visibility }
    });

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: { project }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete project & associated notes, files, activities
// @route   DELETE /api/projects/:id
// @access  Private (Owner only)
export const deleteProject = async (req, res, next) => {
  try {
    const project = req.project;

    // Find and delete physical uploaded files
    const files = await FileModel.find({ project: project._id });
    for (const file of files) {
      if (file.filePath && fs.existsSync(file.filePath)) {
        try {
          fs.unlinkSync(file.filePath);
        } catch (unlinkErr) {
          console.warn(`[File Cleanup] Could not delete ${file.filePath}:`, unlinkErr.message);
        }
      }
    }

    // Cascade delete DB collections
    await FileModel.deleteMany({ project: project._id });
    await Note.deleteMany({ project: project._id });
    await Activity.deleteMany({ project: project._id });
    await Project.findByIdAndDelete(project._id);

    res.status(200).json({
      success: true,
      message: 'Project and all associated resources deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add member to project by email
// @route   POST /api/projects/:id/members
// @access  Private (Owner only)
export const addMember = async (req, res, next) => {
  try {
    const { email } = req.body;
    const project = req.project;

    if (!email || email.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide user email to add as member'
      });
    }

    const userToAdd = await User.findOne({ email: email.trim().toLowerCase() });
    if (!userToAdd) {
      return res.status(404).json({
        success: false,
        message: 'No registered user found with that email address'
      });
    }

    const ownerId = project.owner?._id ? project.owner._id.toString() : project.owner?.toString();

    // Check if user is owner
    if (ownerId === userToAdd._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'The user is already the owner of this project'
      });
    }

    // Check if already a member
    const alreadyMember = project.members.some(
      (m) => (m._id ? m._id.toString() : m.toString()) === userToAdd._id.toString()
    );

    if (alreadyMember) {
      return res.status(409).json({
        success: false,
        message: 'User is already a member of this project'
      });
    }

    project.members.push(userToAdd._id);
    await project.save();

    await project.populate('members', 'name email avatar');

    await Activity.log({
      projectId: project._id,
      userId: req.user._id,
      action: 'MEMBER_ADDED',
      metadata: { memberName: userToAdd.name, memberEmail: userToAdd.email }
    });

    res.status(200).json({
      success: true,
      message: `${userToAdd.name} added to project`,
      data: { project }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private (Owner or user leaving)
export const removeMember = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const project = req.project;

    const currentUserId = req.user._id.toString();
    const ownerId = project.owner?._id ? project.owner._id.toString() : project.owner?.toString();
    const isOwner = ownerId === currentUserId;
    const isSelfLeaving = currentUserId === userId;

    if (!isOwner && !isSelfLeaving) {
      return res.status(403).json({
        success: false,
        message: 'You can only remove members if you are the project owner or leaving yourself'
      });
    }

    const memberExists = project.members.some((m) => (m._id ? m._id.toString() : m.toString()) === userId);
    if (!memberExists) {
      return res.status(404).json({
        success: false,
        message: 'User is not a member of this project'
      });
    }

    project.members = project.members
      .filter((m) => (m._id ? m._id.toString() : m.toString()) !== userId)
      .map((m) => m._id || m);
    await project.save();

    await project.populate('members', 'name email avatar');

    const removedUser = await User.findById(userId);

    await Activity.log({
      projectId: project._id,
      userId: req.user._id,
      action: 'MEMBER_REMOVED',
      metadata: { memberName: removedUser?.name || 'Member' }
    });

    res.status(200).json({
      success: true,
      message: 'Member removed from project',
      data: { project }
    });
  } catch (error) {
    next(error);
  }
};
