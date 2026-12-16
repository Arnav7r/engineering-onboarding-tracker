const Engineer = require('../models/Engineer');
const { getTemplateTasks } = require('../utils/roleTemplates');

const ROLES = ['backend', 'frontend', 'fullstack', 'devops'];
const CATEGORIES = ['access', 'setup', 'codebase'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const httpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const isString = (v) => typeof v === 'string';

// GET /api/engineers?role=&status=active|completed&search=
const getEngineers = async (req, res, next) => {
  try {
    const { role, status, search } = req.query;
    const filter = {};

    if (role !== undefined) {
      if (!ROLES.includes(role)) throw httpError(400, `Invalid role: ${role}`);
      filter.role = role;
    }

    if (status !== undefined && !['active', 'completed'].includes(status)) {
      throw httpError(400, 'status must be "active" or "completed"');
    }

    if (isString(search) && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ fullName: rx }, { email: rx }];
    }

    let engineers = await Engineer.find(filter).sort({ createdAt: -1 });

    if (status) {
      engineers = engineers.filter((e) => {
        const done = e.tasks.length > 0 && e.tasks.every((t) => t.isCompleted);
        return status === 'completed' ? done : !done;
      });
    }

    res.json({ success: true, count: engineers.length, data: engineers });
  } catch (err) {
    next(err);
  }
};

// POST /api/engineers
const createEngineer = async (req, res, next) => {
  try {
    const { fullName, email, role, mentorName, startDate } = req.body || {};
    const errors = [];

    if (!isString(fullName) || !fullName.trim()) {
      errors.push({ field: 'fullName', message: 'Full name is required' });
    }
    if (!isString(email) || !EMAIL_RE.test(email.trim())) {
      errors.push({ field: 'email', message: 'A valid email is required' });
    }
    if (!ROLES.includes(role)) {
      errors.push({ field: 'role', message: `Role must be one of: ${ROLES.join(', ')}` });
    }
    if (mentorName !== undefined && !isString(mentorName)) {
      errors.push({ field: 'mentorName', message: 'Mentor name must be a string' });
    }
    if (startDate !== undefined && Number.isNaN(new Date(startDate).getTime())) {
      errors.push({ field: 'startDate', message: 'Start date is invalid' });
    }

    if (errors.length) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const engineer = await Engineer.create({
      fullName,
      email,
      role,
      mentorName,
      startDate,
      tasks: getTemplateTasks(role),
    });

    res.status(201).json({ success: true, data: engineer });
  } catch (err) {
    next(err); // duplicate email (11000) -> 409 in errorHandler
  }
};

// GET /api/engineers/:id
const getEngineerById = async (req, res, next) => {
  try {
    const engineer = await Engineer.findById(req.params.id);
    if (!engineer) throw httpError(404, 'Engineer not found');
    res.json({ success: true, data: engineer });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/engineers/:id/tasks/:taskId
const toggleTask = async (req, res, next) => {
  try {
    const engineer = await Engineer.findById(req.params.id);
    if (!engineer) throw httpError(404, 'Engineer not found');

    const task = engineer.tasks.id(req.params.taskId);
    if (!task) throw httpError(404, 'Task not found');

    task.isCompleted = !task.isCompleted;
    task.completedAt = task.isCompleted ? new Date() : null;

    await engineer.save();
    res.json({ success: true, data: engineer });
  } catch (err) {
    next(err);
  }
};

// POST /api/engineers/:id/tasks
const addTask = async (req, res, next) => {
  try {
    const { title, category } = req.body || {};
    const errors = [];

    if (!isString(title) || !title.trim()) {
      errors.push({ field: 'title', message: 'Task title is required' });
    }
    if (!CATEGORIES.includes(category)) {
      errors.push({
        field: 'category',
        message: `Category must be one of: ${CATEGORIES.join(', ')}`,
      });
    }
    if (errors.length) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors });
    }

    const engineer = await Engineer.findById(req.params.id);
    if (!engineer) throw httpError(404, 'Engineer not found');

    engineer.tasks.push({ title, category });
    await engineer.save();

    res.status(201).json({ success: true, data: engineer });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/engineers/:id/tasks/:taskId
const deleteTask = async (req, res, next) => {
  try {
    const engineer = await Engineer.findById(req.params.id);
    if (!engineer) throw httpError(404, 'Engineer not found');

    const task = engineer.tasks.id(req.params.taskId);
    if (!task) throw httpError(404, 'Task not found');

    task.deleteOne();
    await engineer.save();

    res.json({ success: true, data: engineer });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/engineers/:id
const deleteEngineer = async (req, res, next) => {
  try {
    const engineer = await Engineer.findByIdAndDelete(req.params.id);
    if (!engineer) throw httpError(404, 'Engineer not found');
    res.json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getEngineers,
  createEngineer,
  getEngineerById,
  toggleTask,
  addTask,
  deleteTask,
  deleteEngineer,
};
