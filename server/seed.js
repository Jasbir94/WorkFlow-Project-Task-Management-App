require('dotenv').config();
const mongoose = require('mongoose');

const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');
const Comment = require('./models/Comment');
const Notification = require('./models/Notification');
const AuditLog = require('./models/AuditLog');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/workflowpro';

const getRelativeDate = (daysOffset) => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  return date;
};

const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});
    await Comment.deleteMany({});
    await Notification.deleteMany({});
    await AuditLog.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // --- USERS ---
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@workflow.com',
      password: 'Admin@123',
      role: 'admin',
      avatar: 'https://ui-avatars.com/api/?name=System+Admin&background=4F46E5&color=fff',
    });

    const manager1 = await User.create({
      name: 'Sarah Manager',
      email: 'manager1@workflow.com',
      password: 'Manager@123',
      role: 'manager',
      avatar: 'https://ui-avatars.com/api/?name=Sarah+Manager&background=10B981&color=fff',
    });

    const manager2 = await User.create({
      name: 'Mike Director',
      email: 'manager2@workflow.com',
      password: 'Manager@123',
      role: 'manager',
      avatar: 'https://ui-avatars.com/api/?name=Mike+Director&background=10B981&color=fff',
    });

    const members = [];
    for (let i = 1; i <= 5; i++) {
      members.push(
        await User.create({
          name: `Team Member ${i}`,
          email: `member${i}@workflow.com`,
          password: 'Member@123',
          role: 'member',
          avatar: `https://ui-avatars.com/api/?name=Team+Member+${i}&background=F59E0B&color=fff`,
        })
      );
    }
    console.log(`👥 Created 8 users`);

    // --- PROJECTS ---
    const p1 = await Project.create({
      name: 'Q3 Marketing Campaign',
      description: 'Planning and execution of the major Q3 digital marketing push across social and search.',
      status: 'planning',
      priority: 'high',
      color: '#4F46E5', // Indigo
      icon: '📢',
      deadline: getRelativeDate(30),
      createdBy: manager1._id,
      members: [
        { user: manager1._id, role: 'owner' },
        { user: members[0]._id, role: 'editor' },
        { user: members[1]._id, role: 'editor' },
      ],
      progress: 0,
    });

    const p2 = await Project.create({
      name: 'iOS App Redesign',
      description: 'Complete overhaul of the Swift iOS app to match the new design system.',
      status: 'active',
      priority: 'critical',
      color: '#F43F5E', // Rose
      icon: '📱',
      deadline: getRelativeDate(15),
      createdBy: manager2._id,
      members: [
        { user: manager2._id, role: 'owner' },
        { user: admin._id, role: 'viewer' },
        { user: members[2]._id, role: 'editor' },
        { user: members[3]._id, role: 'editor' },
      ],
      progress: 45,
    });

    const p3 = await Project.create({
      name: 'API V2 Deprecation',
      description: 'Migrating legacy clients off API v2 before we shut it down in December.',
      status: 'on-hold',
      priority: 'medium',
      color: '#F59E0B', // Amber
      icon: '🔌',
      deadline: getRelativeDate(90),
      createdBy: admin._id,
      members: [
        { user: admin._id, role: 'owner' },
        { user: manager1._id, role: 'editor' },
        { user: members[4]._id, role: 'viewer' },
      ],
      progress: 20,
    });

    const p4 = await Project.create({
      name: 'SOC2 Compliance Audit',
      description: 'Gathering evidence and updating policies for the upcoming external SOC2 audit.',
      status: 'completed',
      priority: 'high',
      color: '#10B981', // Emerald
      icon: '🔐',
      deadline: getRelativeDate(-5),
      createdBy: admin._id,
      members: [
        { user: admin._id, role: 'owner' },
        { user: manager2._id, role: 'viewer' },
      ],
      progress: 100,
    });

    console.log(`📁 Created 4 projects`);

    // --- TASKS ---
    // Generate 25 tasks distributed among projects
    const allTasks = [];
    
    // P2 Tasks (Active)
    for (let i = 0; i < 10; i++) {
      const statuses = ['todo', 'in-progress', 'in-review', 'done'];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      
      allTasks.push({
        title: `Implement Screen ${i + 1}`,
        description: `Build out the UI for screen ${i + 1} matching the Figma file.`,
        project: p2._id,
        status: status,
        priority: i % 3 === 0 ? 'high' : 'medium',
        assignees: [members[2]._id],
        reporter: manager2._id,
        dueDate: getRelativeDate(i - 2), // Some overdue, some upcoming
        estimatedHours: 8,
        loggedHours: status === 'done' ? 8 : (status === 'in-progress' ? 4 : 0),
        position: i * 1000,
      });
    }

    // P1 Tasks (Planning)
    for (let i = 0; i < 7; i++) {
      allTasks.push({
        title: `Draft copy for Ad Set ${i + 1}`,
        description: `Write variations of copy for the A/B testing matrix.`,
        project: p1._id,
        status: i === 0 ? 'in-progress' : 'backlog',
        priority: 'medium',
        assignees: [members[0]._id, members[1]._id],
        reporter: manager1._id,
        dueDate: getRelativeDate(10 + i),
        estimatedHours: 4,
        position: i * 1000,
      });
    }

    // P3 Tasks (On Hold)
    for (let i = 0; i < 4; i++) {
      allTasks.push({
        title: `Contact Client Cohort ${i + 1}`,
        description: `Email the high-volume API consumers to notify them of deprecation.`,
        project: p3._id,
        status: 'todo',
        priority: 'low',
        assignees: [manager1._id],
        reporter: admin._id,
        dueDate: getRelativeDate(45),
        position: i * 1000,
      });
    }

    // P4 Tasks (Completed)
    for (let i = 0; i < 4; i++) {
      allTasks.push({
        title: `Collect Evidence Request ${i + 1}`,
        description: `Gather screenshots of AWS IAM configurations.`,
        project: p4._id,
        status: 'done',
        priority: 'critical',
        assignees: [admin._id],
        reporter: admin._id,
        dueDate: getRelativeDate(-10),
        completedAt: getRelativeDate(-10),
        estimatedHours: 2,
        loggedHours: 2,
        position: i * 1000,
      });
    }

    const createdTasks = await Task.insertMany(allTasks);
    console.log(`✅ Created 25 tasks`);

    // --- COMMENTS ---
    const comments = [];
    for (let i = 0; i < 10; i++) {
      comments.push({
        task: createdTasks[0]._id, // Put them on the first P2 task
        author: i % 2 === 0 ? manager2._id : members[2]._id,
        content: `This is a test comment ${i + 1} discussing the UI implementation details.`,
      });
    }
    await Comment.insertMany(comments);
    console.log(`💬 Created 10 comments`);

    // --- NOTIFICATIONS ---
    const notifications = [];
    for (let i = 0; i < 15; i++) {
      notifications.push({
        recipient: admin._id,
        type: 'task_assigned',
        message: `You have been assigned to a task.`,
        actor: manager2._id,
        isRead: i > 5,
      });
    }
    await Notification.insertMany(notifications);
    console.log(`🔔 Created 15 notifications`);

    console.log('\n🎉 WorkFlow Pro Seed complete!');
    console.log('─────────────────────────────────');
    console.log('Admin:    admin@workflow.com / Admin@123');
    console.log('Manager1: manager1@workflow.com / Manager@123');
    console.log('Member1:  member1@workflow.com / Member@123');
    console.log('─────────────────────────────────');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
};

seed();
