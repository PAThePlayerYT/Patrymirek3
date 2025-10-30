import { Router, Request, Response, NextFunction } from 'express';
import { protect } from '../middleware/auth';
import { prisma } from '../models/prisma';
import { Parser } from 'json2csv';
import PDFDocument from 'pdfkit';

const router = Router();

/**
 * @route GET /api/export/tasks/csv
 * @desc Export user tasks to CSV
 * @access Private
 */
router.get('/tasks/csv', protect, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const tasks = await prisma.task.findMany({
      where: { userId },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        priority: true,
        dueDate: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (tasks.length === 0) {
      return res.status(404).json({ success: false, message: 'No tasks found to export.' });
    }

    const json2csvParser = new Parser();
    const csv = json2csvParser.parse(tasks);

    res.header('Content-Type', 'text/csv');
    res.attachment('tasks.csv');
    res.send(csv);
  } catch (error) {
    next(error);
  }
});

/**
 * @route GET /api/export/tasks/pdf
 * @desc Export user tasks to PDF
 * @access Private
 */
router.get('/tasks/pdf', protect, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const tasks = await prisma.task.findMany({
      where: { userId },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        priority: true,
        dueDate: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    if (tasks.length === 0) {
      return res.status(404).json({ success: false, message: 'No tasks found to export.' });
    }

    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="tasks.pdf"');
    doc.pipe(res);

    doc.fontSize(25).text('My Tasks List', { align: 'center' });
    doc.moveDown();

    tasks.forEach((task, index) => {
      doc.fontSize(16).text(`${index + 1}. ${task.title}`);
      doc.fontSize(12).text(`   Description: ${task.description || 'N/A'}`);
      doc.text(`   Status: ${task.status}`);
      doc.text(`   Priority: ${task.priority}`);
      doc.text(`   Due Date: ${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}`);
      doc.text(`   Created At: ${new Date(task.createdAt).toLocaleDateString()}`);
      doc.moveDown();
    });

    doc.end();

  } catch (error) {
    next(error);
  }
});

export default router;
