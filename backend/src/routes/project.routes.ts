import { Router } from 'express';
import * as projectController from '../controllers/project.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

// All project routes require authentication
router.use(protect);

router.route('/')
  .post(projectController.createProject)
  .get(projectController.getProjects);

router.route('/:id')
  .get(projectController.getProjectById)
  .put(projectController.updateProject)
  .delete(projectController.deleteProject);

export default router;
