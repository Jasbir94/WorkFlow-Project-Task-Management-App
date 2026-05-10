const express = require('express');
const {
  getMe,
  updateMe,
  getUsers,
  getUser,
  updateUserRole,
  deactivateUser
} = require('../controllers/userController');
const { verifyToken } = require('../middleware/verifyToken');
const { authorizeRoles } = require('../middleware/authorizeRoles');
const { upload } = require('../config/cloudinary');

const router = express.Router();

router.use(verifyToken);

router.get('/me', getMe);
router.put('/me', upload.single('avatar'), updateMe);

// Admin only routes
router.use(authorizeRoles('admin'));
router.get('/', getUsers);
router.get('/:id', getUser);
router.put('/:id/role', updateUserRole);
router.delete('/:id', deactivateUser);

module.exports = router;
