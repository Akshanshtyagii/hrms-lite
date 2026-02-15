import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import styles from './Attendance.module.css';

const STATUS_OPTIONS = [
  { value: 'Present', label: 'Present' },
  { value: 'Absent', label: 'Absent' },
];

export default function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [filtered, setFiltered] = useState([]);

  const [form, setForm] = useState({
    employeeId: '',
    date: new Date().toISOString().slice(0, 10),
    status: 'Present',
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const load = async () => {
    try {
      setError(null);
      const [empRes, attRes] = await Promise.all([
        api.getEmployees(),
        api.getAttendance(),
      ]);
      setEmployees(empRes.data || []);
      setAttendance(attRes.data || []);
      setFiltered(attRes.data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!dateFrom && !dateTo) {
      setFiltered(attendance);
      return;
    }
    let list = attendance;
    if (dateFrom) {
      const from = new Date(dateFrom).getTime();
      list = list.filter((a) => new Date(a.date).getTime() >= from);
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      const toTime = to.getTime();
      list = list.filter((a) => new Date(a.date).getTime() <= toTime);
    }
    setFiltered(list);
  }, [dateFrom, dateTo, attendance]);

  const handleMark = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.employeeId) {
      setFormError('Please select an employee.');
      return;
    }
    setSubmitting(true);
    try {
      await api.markAttendance({
        employeeId: form.employeeId,
        date: form.date,
        status: form.status,
      });
      await load();
    } catch (e) {
      setFormError(e.message || 'Failed to mark attendance.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loading message="Loading…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const formatDate = (d) => {
    if (!d) return '—';
    const x = new Date(d);
    return x.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div>
      <h1 className={styles.pageTitle}>Attendance</h1>
      <p className={styles.subtitle}>Mark and view attendance records</p>

      <Card title="Mark attendance">
        <form onSubmit={handleMark} className={styles.form}>
          <div className={styles.formRow}>
            <div className={styles.formField}>
              <label className={styles.label}>Employee</label>
              <select
                value={form.employeeId}
                onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))}
                className={styles.select}
                required
              >
                <option value="">Select employee</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.employeeId} – {emp.fullName}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            />
            <div className={styles.formField}>
              <label className={styles.label}>Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                className={styles.select}
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div className={styles.formSubmit}>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </div>
          {formError && <p className={styles.formError}>{formError}</p>}
        </form>
      </Card>

      <Card title="Attendance records">
        <div className={styles.filters}>
          <div className={styles.filterGroup}>
            <label className={styles.label}>From</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className={styles.input}
            />
          </div>
          <div className={styles.filterGroup}>
            <label className={styles.label}>To</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className={styles.input}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            message={attendance.length === 0 ? 'No attendance records yet. Mark attendance above.' : 'No records in the selected date range.'}
          />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Link</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a) => (
                  <tr key={a.id}>
                    <td>{formatDate(a.date)}</td>
                    <td>
                      {a.employee?.fullName} <span className={styles.mono}>({a.employee?.employeeId})</span>
                    </td>
                    <td>{a.employee?.department ?? '—'}</td>
                    <td>
                      <span className={a.status === 'Present' ? styles.badgePresent : styles.badgeAbsent}>
                        {a.status}
                      </span>
                    </td>
                    <td>
                      {a.employee?.id && (
                        <Link to={`/attendance/employee/${a.employee.id}`}>View</Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
