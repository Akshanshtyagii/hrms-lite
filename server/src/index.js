import express from 'express';
import cors from 'cors';
import { employeeRoutes } from './routes/employees.js';
import { attendanceRoutes } from './routes/attendance.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'HRMS Lite API is running' });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`HRMS Lite API running on http://localhost:${PORT}`);
});
