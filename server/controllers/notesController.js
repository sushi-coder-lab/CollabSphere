import Note from '../models/Note.js';
import Project from '../models/Project.js';
import Activity from '../models/Activity.js';

export const listProjectNotes = async (req, res, next) => {
  try {
    const project = req.project;
    const notes = await Note.find({ project: project._id })
      .populate('author', 'name email avatar')
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: notes.length,
      data: { notes }
    });
  } catch (error) {
    next(error);
  }
};

export const createNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const project = req.project;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Note title is required'
      });
    }

    const note = await Note.create({
      project: project._id,
      author: req.user._id,
      title: title.trim(),
      content: content || ''
    });

    await note.populate('author', 'name email avatar');

    await Activity.log({
      projectId: project._id,
      userId: req.user._id,
      action: 'NOTE_CREATED',
      metadata: { title: note.title }
    });

    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: { note }
    });
  } catch (error) {
    next(error);
  }
};

export const getNoteById = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.noteId)
      .populate('author', 'name email avatar')
      .populate('project', 'name visibility owner');

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    const project = await Project.findById(note.project._id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    const userId = req.user._id.toString();
    const isOwner = project.owner._id.toString() === userId;
    const isMember = project.members.some((member) => member._id.toString() === userId);

    if (!isOwner && !isMember) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this note'
      });
    }

    res.status(200).json({
      success: true,
      data: { note }
    });
  } catch (error) {
    next(error);
  }
};

export const updateNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    const note = await Note.findById(req.params.noteId).populate('project');

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    const project = await Project.findById(note.project._id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    const userId = req.user._id.toString();
    const isOwner = project.owner._id.toString() === userId;
    const isMember = project.members.some((member) => member._id.toString() === userId);

    if (!isOwner && !isMember) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this note'
      });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Note title cannot be empty'
        });
      }
      note.title = title.trim();
    }

    if (content !== undefined) {
      note.content = content;
    }

    await note.save();
    await note.populate('author', 'name email avatar');

    await Activity.log({
      projectId: note.project._id,
      userId: req.user._id,
      action: 'NOTE_UPDATED',
      metadata: { title: note.title }
    });

    res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      data: { note }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteNote = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.noteId).populate('project');

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found'
      });
    }

    const project = await Project.findById(note.project._id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    const userId = req.user._id.toString();
    const isOwner = project.owner._id.toString() === userId;
    const isMember = project.members.some((member) => member._id.toString() === userId);

    if (!isOwner && !isMember) {
      return res.status(403).json({
        success: false,
        message: 'Access denied to this note'
      });
    }

    const noteTitle = note.title;
    await Note.findByIdAndDelete(note._id);

    await Activity.log({
      projectId: note.project._id,
      userId: req.user._id,
      action: 'NOTE_DELETED',
      metadata: { title: noteTitle }
    });

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
