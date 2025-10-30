import { Router } from 'express';
import * as taskController from '../controllers/task.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

// All task routes require authentication
router.use(protect);

router.route('/')
  .post(taskController.createTask)
  .get(taskController.getTasks);

router.route('/:id')
  .get(taskController.getTaskById)
  .put(taskController.updateTask)
  .delete(taskController.deleteTask);

export default router;
