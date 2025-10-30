import { Response } from 'express';
import prisma from '../models/prisma';
import { CustomRequest } from '../types/express';
import { z } from 'zod';

// --- Zod Schemas for Validation ---
const createProjectSchema = z.object({
  name: z.string().min(3, 'Project name must be at least 3 characters long'),
  description: z.string().optional(),
});

const updateProjectSchema = z.object({
  name: z.string().min(3, 'Project name must be at least 3 characters long').optional(),
  description: z.string().optional(),
  status: z.enum(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED']).optional(),
});

/**
 * @desc Create a new project
 * @route POST /api/projects
 * @access Private
 */
export const createProject = async (req: CustomRequest, res: Response) => {
  try {
    // userId comes from the protect middleware
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authorized, no user ID' });
    }

    const { name, description } = createProjectSchema.parse(req.body);

    const project = await prisma.project.create({
      data: {
        name,
        description,
        ownerId: req.userId,
      },
    });

    res.status(201).json(project);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    res.status(500).json({ message: 'Server error creating project' });
  }
};

/**
 * @desc Get all projects for the authenticated user
 * @route GET /api/projects
 * @access Private
 */
export const getProjects = async (req: CustomRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authorized, no user ID' });
    }

    const projects = await prisma.project.findMany({
      where: { ownerId: req.userId },
      orderBy: { createdAt: 'desc' },
      include: { tasks: true }, // Optionally include related tasks
    });

    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching projects' });
  }
};

/**
 * @desc Get a single project by ID
 * @route GET /api/projects/:id
 * @access Private
 */
export const getProjectById = async (req: CustomRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authorized, no user ID' });
    }

    const { id } = req.params;
    const project = await prisma.project.findUnique({
      where: { id, ownerId: req.userId }, // Ensure the user owns the project
      include: { tasks: true },
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.status(200).json(project);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching project' });
  }
};

/**
 * @desc Update a project by ID
 * @route PUT /api/projects/:id
 * @access Private
 */
export const updateProject = async (req: CustomRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authorized, no user ID' });
    }

    const { id } = req.params;
    const validatedData = updateProjectSchema.parse(req.body);

    // First, check if the project exists and belongs to the user
    const existingProject = await prisma.project.findUnique({
      where: { id, ownerId: req.userId },
    });

    if (!existingProject) {
      return res.status(404).json({ message: 'Project not found or not authorized' });
    }

    const updatedProject = await prisma.project.update({
      where: { id },
      data: validatedData,
    });

    res.status(200).json(updatedProject);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Validation error', errors: error.errors });
    }
    res.status(500).json({ message: 'Server error updating project' });
  }
};

/**
 * @desc Delete a project by ID
 * @route DELETE /api/projects/:id
 * @access Private
 */
export const deleteProject = async (req: CustomRequest, res: Response) => {
  try {
    if (!req.userId) {
      return res.status(401).json({ message: 'Not authorized, no user ID' });
    }

    const { id } = req.params;

    // Check if the project exists and belongs to the user
    const existingProject = await prisma.project.findUnique({
      where: { id, ownerId: req.userId },
    });

    if (!existingProject) {
      return res.status(404).json({ message: 'Project not found or not authorized' });
    }

    // Delete all tasks associated with the project first (due to foreign key constraints)
    await prisma.task.deleteMany({
      where: { projectId: id },
    });

    await prisma.project.delete({
      where: { id },
    });

    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting project' });
  }
};
