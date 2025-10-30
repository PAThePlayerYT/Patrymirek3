import { Response } from 'express';
import prisma from '../models/prisma';
import { CustomRequest } from '../types/express';
import { z } from 'zod';

// --- Zod Schemas for Validation ---
const createTaskSchema = z.object({
  title: z.string().min(3, 'Task title must be at least 3 characters long'),
  description: z.string().optional(),
  projectId: z.string().uuid('Invalid project ID format'), // Assuming UUID for project IDs
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).default('TODO'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
  dueDate: z.string().datetime().optional().nullable(), // ISO 8601 string
});

const updateTaskSchema = z.object({
  title: z.string().min(3, 'Task title must be at least 3 characters long').optional(),
  description: z.string().optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
  dueDate: z.string().datetime().optional().nullable(),
});

/**
 * @desc Create a new task for a project
 * @route POST /api/tasks
 * @access Private
 */
export const createTask = async (req: CustomRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authorized, no user ID' });
    }

    const validatedData = createTaskSchema.parse(req.body);

    // Verify the project exists and belongs to the authenticated user
    const project = await prisma.project.findUnique({
      where: { id: validatedData.projectId, ownerId: req.userId },
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found or not authorized' });
    }

    const task = await prisma.task.create({
      data: {
        ...validatedData,
        assignedToId: req.userId, // Assign task to the creator by default
      },
    });

    res.status(201).json(task);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    res.status(500).json({ message: 'Server error creating task' });
  }
};

/**
 * @desc Get all tasks for the authenticated user (across all their projects)
 * @route GET /api/tasks
 * @access Private
 */
export const getTasks = async (req: CustomRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authorized, no user ID' });
    }

    // Find all projects owned by the user
    const userProjects = await prisma.project.findMany({
      where: { ownerId: req.userId },
      select: { id: true },
    });

    const projectIds = userProjects.map(p => p.id);

    const tasks = await prisma.task.findMany({
      where: {
        OR: [
          { assignedToId: req.userId }, // Tasks assigned directly to the user
          { projectId: { in: projectIds } } // Tasks belonging to the user's projects
        ]
      },
      include: { project: { select: { id: true, name: true } } }, // Include relevant project info
      orderBy: { createdAt: 'desc' },
    });

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching tasks' });
  }
};

/**
 * @desc Get a single task by ID
 * @route GET /api/tasks/:id
 * @access Private
 */
export const getTaskById = async (req: CustomRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authorized, no user ID' });
    }

    const { id } = req.params;

    const task = await prisma.task.findUnique({
      where: { id },
      include: { project: { select: { ownerId: true } } }, // Include project owner to verify ownership
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Ensure the user is either the assigned user or the owner of the project
    if (task.assignedToId !== req.userId && task.project?.ownerId !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to view this task' });
    }

    // Remove project.ownerId before sending response for security
    const { project: { ownerId, ...projectData }, ...taskData } = task;
    res.status(200).json({ ...taskData, project: projectData });

  } catch (error) {
    res.status(500).json({ message: 'Server error fetching task' });
  }
};

/**
 * @desc Update a task by ID
 * @route PUT /api/tasks/:id
 * @access Private
 */
export const updateTask = async (req: CustomRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authorized, no user ID' });
    }

    const { id } = req.params;
    const validatedData = updateTaskSchema.parse(req.body);

    // Verify the task exists and the user is authorized to update it
    const existingTask = await prisma.task.findUnique({
      where: { id },
      include: { project: { select: { ownerId: true } } },
    });

    if (!existingTask) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // User must be either the assigned user or the project owner to update
    if (existingTask.assignedToId !== req.userId && existingTask.project?.ownerId !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    const updatedTask = await prisma.task.update({
      where: { id },
      data: validatedData,
    });

    res.status(200).json(updatedTask);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    res.status(500).json({ message: 'Server error updating task' });
  }
};

/**
 * @desc Delete a task by ID
 * @route DELETE /api/tasks/:id
 * @access Private
 */
export const deleteTask = async (req: CustomRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authorized, no user ID' });
    }

    const { id } = req.params;

    // Verify the task exists and the user is authorized to delete it
    const existingTask = await prisma.task.findUnique({
      where: { id },
      include: { project: { select: { ownerId: true } } },
    });

    if (!existingTask) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // User must be either the assigned user or the project owner to delete
    if (existingTask.assignedToId !== req.userId && existingTask.project?.ownerId !== req.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await prisma.task.delete({
      where: { id },
    });

    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting task' });
  }
};
