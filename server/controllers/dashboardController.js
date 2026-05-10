const Project = require('../models/Project');
const Task = require('../models/Task');
const AuditLog = require('../models/AuditLog');

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private
exports.getStats = async (req, res, next) => {
  try {
    let projectQuery = {};
    let taskQuery = {};

    if (req.user.role !== 'admin') {
      projectQuery = { 'members.user': req.user.id };
      
      // Get all projects the user is part of
      const userProjects = await Project.find(projectQuery).select('_id');
      const projectIds = userProjects.map((p) => p._id);
      
      taskQuery = { project: { $in: projectIds } };
    }

    const totalProjects = await Project.countDocuments({ ...projectQuery, status: 'active' });
    const activeTasks = await Task.countDocuments({ ...taskQuery, status: { $in: ['todo', 'in-progress', 'in-review'] } });

    // Completed today
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const completedToday = await Task.countDocuments({
      ...taskQuery,
      status: 'done',
      completedAt: { $gte: startOfToday },
    });

    // Overdue tasks
    const overdueTasks = await Task.countDocuments({
      ...taskQuery,
      status: { $ne: 'done' },
      dueDate: { $lt: new Date() },
    });

    // Total hours logged this week (aggregation)
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - 7);
    
    // Simplification for stats: we can just sum loggedHours for recent tasks, or fetch total
    // Real implementation would log time entries specifically, but we use the loggedHours field on tasks
    const hoursAggregate = await Task.aggregate([
      { $match: { ...taskQuery } },
      { $group: { _id: null, totalHours: { $sum: '$loggedHours' } } }
    ]);
    const hoursLoggedThisWeek = hoursAggregate.length ? hoursAggregate[0].totalHours : 0;

    res.status(200).json({
      success: true,
      data: {
        totalProjects,
        activeTasks,
        completedToday,
        overdueTasks,
        hoursLoggedThisWeek
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get recent activity
// @route   GET /api/dashboard/activity
// @access  Private
exports.getActivity = async (req, res, next) => {
  try {
    // If admin, see all. If user, see only logs related to projects/tasks they have access to.
    // For simplicity, we just fetch recent audit logs globally if admin, or user's logs if not.
    let query = {};
    if (req.user.role !== 'admin') {
      query.user = req.user.id; // Or more complex logic to get all logs for projects user is in
    }

    const activity = await AuditLog.find(query)
      .populate('user', 'name avatar')
      .sort('-createdAt')
      .limit(20);

    res.status(200).json({ success: true, data: activity });
  } catch (err) {
    next(err);
  }
};

// @desc    Get my assigned tasks
// @route   GET /api/dashboard/my-tasks
// @access  Private
exports.getMyTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ assignees: req.user.id, status: { $ne: 'done' } })
      .populate('project', 'name color')
      .sort('dueDate');

    res.status(200).json({ success: true, data: tasks });
  } catch (err) {
    next(err);
  }
};
