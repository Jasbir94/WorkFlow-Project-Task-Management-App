const express = require('express');
const { getStats, getActivity, getMyTasks } = require('../controllers/dashboardController');
const { verifyToken } = require('../middleware/verifyToken');

const router = express.Router();

router.use(verifyToken);

router.get('/stats', getStats);
router.get('/activity', getActivity);
router.get('/my-tasks', getMyTasks);

module.exports = router;
