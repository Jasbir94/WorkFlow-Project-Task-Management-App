const express = require('express');
const {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember
} = require('../controllers/projectController');
const { verifyToken } = require('../middleware/verifyToken');
const { authorizeRoles } = require('../middleware/authorizeRoles');
const taskRouter = require('./tasks');

const router = express.Router();

router.use(verifyToken);

// Nested routes
router.use('/:projectId/tasks', taskRouter);

router.route('/')
  .get(getProjects)
  .post(authorizeRoles('admin', 'manager'), createProject);

router.route('/:id')
  .get(getProject)
  .put(updateProject)
  .delete(authorizeRoles('admin'), deleteProject);

router.post('/:id/members', addMember);
router.delete('/:id/members/:userId', removeMember);

module.exports = router;
