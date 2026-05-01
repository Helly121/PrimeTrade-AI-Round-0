const Task = require('../models/Task');
const ErrorResponse = require('../utils/errorResponse');
const { getRedisClient } = require('../config/redis');

// @desc    Get all tasks
// @route   GET /api/v1/tasks
// @access  Private
exports.getTasks = async (req, res, next) => {
  try {
    const redisClient = getRedisClient();
    const cacheKey = req.user.role === 'admin' ? 'tasks_admin' : `tasks_user_${req.user.id}`;

    // Check Cache
    if (redisClient && redisClient.isReady) {
      const cachedTasks = await redisClient.get(cacheKey);
      if (cachedTasks) {
        return res.status(200).json({
          success: true,
          count: JSON.parse(cachedTasks).length,
          data: JSON.parse(cachedTasks),
          source: 'cache'
        });
      }
    }

    let query;

    // If user is not admin, only show their tasks
    if (req.user.role !== 'admin') {
      query = Task.find({ user: req.user.id });
    } else {
      // Admin can see all tasks, populated with user name
      query = Task.find().populate({
        path: 'user',
        select: 'name email'
      });
    }

    const tasks = await query;

    // Save to Cache (expire in 1 hour)
    if (redisClient && redisClient.isReady) {
      await redisClient.setEx(cacheKey, 3600, JSON.stringify(tasks));
    }

    res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
      source: 'database'
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private
exports.getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return next(new ErrorResponse(`Task not found with id of ${req.params.id}`, 404));
    }

    // Make sure user is task owner or admin
    if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`User ${req.user.id} is not authorized to view this task`, 401));
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new task
// @route   POST /api/v1/tasks
// @access  Private
exports.createTask = async (req, res, next) => {
  try {
    // Allow admins to assign tasks to specific users; otherwise, assign to the logged-in user.
    if (req.user.role !== 'admin' || !req.body.user) {
      req.body.user = req.user.id;
    } else {
      // Admin is explicitly assigning this to someone else
      req.body.assignedByAdmin = true;
    }

    const task = await Task.create(req.body);

    // Invalidate Cache
    const redisClient = getRedisClient();
    if (redisClient && redisClient.isReady) {
      await redisClient.del(`tasks_user_${req.body.user}`);
      await redisClient.del('tasks_admin');
    }

    res.status(201).json({
      success: true,
      data: task
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private
exports.updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return next(new ErrorResponse(`Task not found with id of ${req.params.id}`, 404));
    }

    // Make sure user is task owner or admin
    if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`User ${req.user.id} is not authorized to update this task`, 401));
    }

    task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Invalidate Cache
    const redisClient = getRedisClient();
    if (redisClient && redisClient.isReady) {
      await redisClient.del(`tasks_user_${task.user}`);
      await redisClient.del('tasks_admin');
    }

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
// @access  Private
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return next(new ErrorResponse(`Task not found with id of ${req.params.id}`, 404));
    }

    // Make sure user is task owner or admin
    if (task.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(new ErrorResponse(`User ${req.user.id} is not authorized to delete this task`, 401));
    }

    await task.deleteOne();

    // Invalidate Cache
    const redisClient = getRedisClient();
    if (redisClient && redisClient.isReady) {
      await redisClient.del(`tasks_user_${task.user}`);
      await redisClient.del('tasks_admin');
    }

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    next(err);
  }
};
