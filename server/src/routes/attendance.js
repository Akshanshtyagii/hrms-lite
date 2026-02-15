import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { validateAttendance } from '../lib/validation.js';
import { ValidationError } from '../middleware/errorHandler.js';

const prisma = new PrismaClient();
export const attendanceRoutes = Router();

attendanceRoutes.get('/', async (req, res, next) => {
  try {
    const { employeeId, dateFrom, dateTo } = req.query;
    const where = {};

    if (employeeId) {
      const emp = await prisma.employee.findFirst({
        where: { id: employeeId },
      });
      if (!emp) {
        return res.status(404).json({ success: false, error: 'Employee not found.' });
      }
      where.employeeId = employeeId;
    }

    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) where.date.gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        where.date.lte = end;
      }
    }

    const records = await prisma.attendance.findMany({
      where,
      include: { employee: { select: { id: true, employeeId: true, fullName: true, department: true } } },
      orderBy: { date: 'desc' },
    });
    res.json({ success: true, data: records });
  } catch (err) {
    next(err);
  }
});

attendanceRoutes.post('/', async (req, res, next) => {
  try {
    const result = validateAttendance(req.body);
    if (!result.valid) {
      throw new ValidationError(result.errors.join(' '), result.errors);
    }

    const employee = await prisma.employee.findFirst({
      where: {
        OR: [
          { id: result.data.employeeId },
          { employeeId: result.data.employeeId },
        ],
      },
    });
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found.' });
    }

    const attendance = await prisma.attendance.upsert({
      where: {
        employeeId_date: {
          employeeId: employee.id,
          date: result.data.date,
        },
      },
      create: {
        employeeId: employee.id,
        date: result.data.date,
        status: result.data.status,
      },
      update: { status: result.data.status },
      include: { employee: { select: { id: true, employeeId: true, fullName: true, department: true } } },
    });
    res.status(201).json({ success: true, data: attendance });
  } catch (err) {
    next(err);
  }
});

attendanceRoutes.get('/employee/:employeeId', async (req, res, next) => {
  try {
    const { employeeId } = req.params;
    const { dateFrom, dateTo } = req.query;

    const employee = await prisma.employee.findFirst({
      where: { id: employeeId },
    });
    if (!employee) {
      return res.status(404).json({ success: false, error: 'Employee not found.' });
    }

    const where = { employeeId: employee.id };
    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) where.date.gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        where.date.lte = end;
      }
    }

    const records = await prisma.attendance.findMany({
      where,
      orderBy: { date: 'desc' },
    });

    const presentCount = records.filter((r) => r.status === 'Present').length;

    res.json({
      success: true,
      data: {
        employee: {
          id: employee.id,
          employeeId: employee.employeeId,
          fullName: employee.fullName,
          email: employee.email,
          department: employee.department,
        },
        attendance: records,
        totalPresentDays: presentCount,
      },
    });
  } catch (err) {
    next(err);
  }
});
