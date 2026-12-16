const express = require('express');
const {
  getEngineers,
  createEngineer,
  getEngineerById,
  toggleTask,
  addTask,
  deleteTask,
  deleteEngineer,
} = require('../controllers/engineerController');

const router = express.Router();

router.route('/').get(getEngineers).post(createEngineer);
router.route('/:id').get(getEngineerById).delete(deleteEngineer);
router.route('/:id/tasks').post(addTask);
router.route('/:id/tasks/:taskId').patch(toggleTask).delete(deleteTask);

module.exports = router;
