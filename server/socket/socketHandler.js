const jwt = require('jsonwebtoken');
const User = require('../models/User');

const initSocket = (io) => {
  // Middleware to authenticate socket connection
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) {
        return next(new Error('Authentication error: Token missing'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`🔌 Socket connected: ${socket.user.name} (${socket.id})`);

    // Broadcast user online status
    socket.broadcast.emit('user:online', { userId: socket.user._id });

    // Join rooms for specific projects
    socket.on('join:project', (projectId) => {
      socket.join(`project:${projectId}`);
      console.log(`User ${socket.user.name} joined project room: ${projectId}`);
    });

    socket.on('leave:project', (projectId) => {
      socket.leave(`project:${projectId}`);
      console.log(`User ${socket.user.name} left project room: ${projectId}`);
    });

    socket.on('disconnect', async () => {
      console.log(`🔌 Socket disconnected: ${socket.user.name} (${socket.id})`);
      
      // Update last seen
      await User.findByIdAndUpdate(socket.user._id, { lastSeen: Date.now() });

      // Broadcast user offline status
      socket.broadcast.emit('user:offline', { userId: socket.user._id });
    });
  });
};

module.exports = initSocket;
