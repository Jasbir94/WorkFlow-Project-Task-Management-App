const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: ['task_assigned', 'task_due', 'comment_mention', 'project_invite', 'task_status_change'],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    link: {
      type: String, // E.g., "/projects/123/tasks/456"
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
