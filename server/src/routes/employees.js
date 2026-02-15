import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { validateEmployee } from '../lib/validation.js';
import { ValidationError } from '../middleware/errorHandler.js';

const prisma = new PrismaClient();
export const employeeRoutes = Router();

employeeRoutes.get('/', async (req, res, next) => {
  try {
    const employees = await prisma.employee.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { attendance: true } },
      },
    });
    res.json({ success: true, data: employees });
  } catch (err) {
    next(err);
  }
});

employeeRoutes.post('/', async (req, res, next) => {
  try {
    const result = validateEmployee(req.body);
    if (!result.valid) {
      throw new ValidationError(result.errors.join(' '), result.errors);
    }

    const employee = await prisma.employee.create({
      data: result.data,
    });
    res.status(201).json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
});

employeeRoutes.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.employee.delete({
      where: { id },
    });
    res.status(200).json({ success: true, message: 'Employee deleted successfully.' });
  } catch (err) {
    next(err);
  }
});

employeeRoutes.get('/:id', async (req, res, next) => {
  try {
    const employee = await prisma.employee.findUnique({
      where: { id: req.params.id },
      include: { attendance: { orderBy: { date: 'desc' } } },
    });
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found.' });
    }
    res.json({ success: true, data: employee });
  } catch (err) {
    next(err);
  }
});
