const express = require('express');
const { getOverview, exportCSV } = require('../controllers/analyticsController');
const { verifyToken } = require('../middleware/verifyToken');
const { authorizeRoles } = require('../middleware/authorizeRoles');

const router = express.Router();

router.use(verifyToken);
router.use(authorizeRoles('admin', 'manager'));

router.get('/overview', getOverview);
router.get('/export', exportCSV);

module.exports = router;
