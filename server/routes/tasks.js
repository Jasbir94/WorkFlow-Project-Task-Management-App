const express = require('express');
const {
  getTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  moveTask,
  uploadAttachment,
  addComment
} = require('../controllers/taskController');
const { verifyToken } = require('../middleware/verifyToken');
const upload = require('../middleware/upload');

// Merge params allows us to access projectId from the nested route in projects.js if we set it up that way
const router = express.Router({ mergeParams: true });

router.use(verifyToken);

// Note: getTasks and createTask expect /api/projects/:projectId/tasks
// So we define them here, and they will be mounted on the project router
router.route('/')
  .get(getTasks)
  .post(createTask);

// Direct task routes /api/tasks/:id
router.route('/:id')
  .get(getTask)
  .put(updateTask)
  .delete(deleteTask);

router.patch('/:id/move', moveTask);
router.post('/:id/attachments', upload.single('file'), uploadAttachment);
router.post('/:id/comments', addComment);

module.exports = router;
