const Project = require('../models/Project');
const Task = require('../models/Task');
const { Parser } = require('json2csv');

// @desc    Get analytics overview
// @route   GET /api/analytics/overview
// @access  Private (Admin, Manager)
exports.getOverview = async (req, res, next) => {
  try {
    // Analytics like task completion rate by project
    const projectStats = await Task.aggregate([
      {
        $group: {
          _id: '$project',
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          completionRate: {
            $multiply: [{ $divide: ['$completedTasks', '$totalTasks'] }, 100],
          },
        },
      },
    ]);

    // Hours logged by user (unwinding assignees)
    const hoursByUser = await Task.aggregate([
      { $unwind: '$assignees' },
      {
        $group: {
          _id: '$assignees',
          totalHours: { $sum: '$loggedHours' },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $project: {
          name: '$user.name',
          totalHours: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: {
        projectStats,
        hoursByUser,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Export tasks to CSV
// @route   GET /api/analytics/export
// @access  Private (Admin, Manager)
exports.exportCSV = async (req, res, next) => {
  try {
    const tasks = await Task.find().populate('project', 'name').populate('assignees', 'name');

    const fields = ['title', 'status', 'priority', 'project.name', 'dueDate', 'loggedHours'];
    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(tasks);

    res.header('Content-Type', 'text/csv');
    res.attachment('tasks-export.csv');
    return res.send(csv);
  } catch (err) {
    next(err);
  }
};
