const Task = require('../models/Task');
const Project = require('../models/Project');
const Comment = require('../models/Comment');
const AppError = require('../utils/AppError');
const { logAudit } = require('../utils/auditLogger');

// @desc    Get all tasks for a project
// @route   GET /api/projects/:projectId/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
  try {
    const { status, priority, search } = req.query;
    let query = { project: req.params.projectId, parent: null };

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const tasks = await Task.find(query)
      .populate('assignees', 'name avatar')
      .populate('reporter', 'name avatar')
      .sort('position');

    res.status(200).json({ success: true, count: tasks.length, data: tasks });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new task
// @route   POST /api/projects/:projectId/tasks
// @access  Private
exports.createTask = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) return next(new AppError('Project not found', 404));

    req.body.project = req.params.projectId;
    req.body.reporter = req.user.id;

    // Get max position to append to end of column
    const highestTask = await Task.findOne({ project: req.params.projectId, status: req.body.status || 'todo' }).sort('-position');
    req.body.position = highestTask ? highestTask.position + 1024 : 1024;

    const task = await Task.create(req.body);

    await logAudit({
      user: req.user.id,
      action: 'created task',
      entity: 'Task',
      entityId: task._id,
      ip: req.ip
    });

    res.status(201).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

// @desc    Get task by ID
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignees', 'name avatar email')
      .populate('reporter', 'name avatar email')
      .populate('project', 'name members');

    if (!task) return next(new AppError('Task not found', 404));

    // Get subtasks
    const subtasks = await Task.find({ parent: task._id });
    
    // Get comments
    const comments = await Comment.find({ task: task._id })
      .populate('author', 'name avatar')
      .sort('-createdAt');

    res.status(200).json({ success: true, data: { ...task.toObject(), subtasks, comments } });
  } catch (err) {
    next(err);
  }
};

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);
    if (!task) return next(new AppError('Task not found', 404));

    task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    await logAudit({
      user: req.user.id,
      action: 'updated task',
      entity: 'Task',
      entityId: task._id,
      ip: req.ip
    });

    res.status(200).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return next(new AppError('Task not found', 404));

    await task.deleteOne();
    await Task.deleteMany({ parent: req.params.id }); // delete subtasks
    await Comment.deleteMany({ task: req.params.id });

    await logAudit({
      user: req.user.id,
      action: 'deleted task',
      entity: 'Task',
      entityId: task._id,
      ip: req.ip
    });

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};

// @desc    Update task status & position (Kanban Drop)
// @route   PATCH /api/tasks/:id/move
// @access  Private
exports.moveTask = async (req, res, next) => {
  try {
    const { status, position } = req.body;
    
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status, position },
      { new: true }
    );

    if (!task) return next(new AppError('Task not found', 404));

    res.status(200).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

// @desc    Upload attachment
// @route   POST /api/tasks/:id/attachments
// @access  Private
exports.uploadAttachment = async (req, res, next) => {
  try {
    if (!req.file) return next(new AppError('Please upload a file', 400));

    const task = await Task.findById(req.params.id);
    if (!task) return next(new AppError('Task not found', 404));

    const attachment = {
      filename: req.file.originalname,
      url: `/uploads/${req.file.filename}`, // Local mock
      uploadedBy: req.user.id
    };

    task.attachments.push(attachment);
    await task.save();

    res.status(200).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
};

// @desc    Add comment
// @route   POST /api/tasks/:id/comments
// @access  Private
exports.addComment = async (req, res, next) => {
  try {
    const { content } = req.body;
    if (!content) return next(new AppError('Comment content is required', 400));

    const comment = await Comment.create({
      task: req.params.id,
      author: req.user.id,
      content
    });

    const populatedComment = await comment.populate('author', 'name avatar');

    res.status(201).json({ success: true, data: populatedComment });
  } catch (err) {
    next(err);
  }
};
