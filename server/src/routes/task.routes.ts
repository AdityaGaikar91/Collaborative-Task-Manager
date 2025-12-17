import express from 'express';
import * as taskController from '../controllers/task.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.use(protect); // All task routes are protected

router.post('/', taskController.createTask);
router.get('/', taskController.getTasks);
router.patch('/:id', taskController.updateTask);
router.delete('/:id', taskController.deleteTask);

export default router;
