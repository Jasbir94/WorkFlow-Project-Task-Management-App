const Project = require('../models/Project');
const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const { logAudit } = require('../utils/auditLogger');

// @desc    Get all projects (User sees own, Admin sees all)
// @route   GET /api/projects
// @access  Private
exports.getProjects = async (req, res, next) => {
  try {
    let query = {};
    if (req.user.role !== 'admin') {
      query = { 'members.user': req.user.id };
    }

    const projects = await Project.find(query)
      .populate('members.user', 'name email avatar')
      .sort('-createdAt');

    res.status(200).json({ success: true, count: projects.length, data: projects });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Private (Admin, Manager)
exports.createProject = async (req, res, next) => {
  try {
    req.body.createdBy = req.user.id;
    
    // Add creator as owner
    req.body.members = [{ user: req.user.id, role: 'owner' }];

    const project = await Project.create(req.body);

    await logAudit({
      user: req.user.id,
      action: 'created project',
      entity: 'Project',
      entityId: project._id,
      ip: req.ip
    });

    res.status(201).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};

// @desc    Get project by ID
// @route   GET /api/projects/:id
// @access  Private
exports.getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('members.user', 'name email avatar role')
      .populate('createdBy', 'name email');

    if (!project) return next(new AppError('Project not found', 404));

    // Access control
    if (req.user.role !== 'admin' && !project.members.some(m => m.user._id.toString() === req.user.id)) {
      return next(new AppError('Not authorized to access this project', 403));
    }

    res.status(200).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Owner, Admin)
exports.updateProject = async (req, res, next) => {
  try {
    let project = await Project.findById(req.params.id);
    if (!project) return next(new AppError('Project not found', 404));

    const isOwner = project.members.some(m => m.user.toString() === req.user.id && m.role === 'owner');
    if (req.user.role !== 'admin' && !isOwner) {
      return next(new AppError('Not authorized to update this project', 403));
    }

    project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    await logAudit({
      user: req.user.id,
      action: 'updated project',
      entity: 'Project',
      entityId: project._id,
      ip: req.ip
    });

    res.status(200).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Admin)
exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return next(new AppError('Project not found', 404));

    await project.deleteOne(); // Trigger pre-remove if any
    await Task.deleteMany({ project: req.params.id });

    await logAudit({
      user: req.user.id,
      action: 'deleted project',
      entity: 'Project',
      entityId: project._id,
      ip: req.ip
    });

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};

// @desc    Add member to project
// @route   POST /api/projects/:id/members
// @access  Private (Owner, Admin)
exports.addMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return next(new AppError('Project not found', 404));

    const isOwner = project.members.some(m => m.user.toString() === req.user.id && m.role === 'owner');
    if (req.user.role !== 'admin' && !isOwner) {
      return next(new AppError('Not authorized to add members', 403));
    }

    const { userId, role } = req.body;
    
    if (project.members.some(m => m.user.toString() === userId)) {
      return next(new AppError('User already a member', 400));
    }

    project.members.push({ user: userId, role: role || 'viewer' });
    await project.save();

    res.status(200).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};

// @desc    Remove member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private (Owner, Admin)
exports.removeMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return next(new AppError('Project not found', 404));

    const isOwner = project.members.some(m => m.user.toString() === req.user.id && m.role === 'owner');
    if (req.user.role !== 'admin' && !isOwner) {
      return next(new AppError('Not authorized to remove members', 403));
    }

    project.members = project.members.filter(m => m.user.toString() !== req.params.userId);
    await project.save();

    res.status(200).json({ success: true, data: project });
  } catch (err) {
    next(err);
  }
};
