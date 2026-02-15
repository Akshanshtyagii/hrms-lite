import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import Input from '../components/Input';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import styles from './Employees.module.css';

export default function Employees() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [form, setForm] = useState({
    employeeId: '',
    fullName: '',
    email: '',
    department: '',
  });
  const [deletingId, setDeletingId] = useState(null);

  const load = async () => {
    try {
      setError(null);
      const res = await api.getEmployees();
      setList(res.data || []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.employeeId?.trim() || !form.fullName?.trim() || !form.email?.trim() || !form.department?.trim()) {
      setFormError('All fields are required.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      await api.addEmployee({
        employeeId: form.employeeId.trim(),
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        department: form.department.trim(),
      });
      setForm({ employeeId: '', fullName: '', email: '', department: '' });
      setFormOpen(false);
      await load();
    } catch (e) {
      setFormError(e.message || 'Failed to add employee.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee? This will also remove their attendance records.')) return;
    setDeletingId(id);
    try {
      await api.deleteEmployee(id);
      await load();
    } catch (e) {
      alert(e.message || 'Failed to delete.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Loading message="Loading employees…" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className={styles.header}>
        <div>
          <h1 className={styles.pageTitle}>Employees</h1>
          <p className={styles.subtitle}>Manage employee records</p>
        </div>
        <Button onClick={() => setFormOpen(!formOpen)}>
          {formOpen ? 'Cancel' : 'Add employee'}
        </Button>
      </div>

      {formOpen && (
        <Card title="New employee">
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGrid}>
              <Input
                label="Employee ID"
                value={form.employeeId}
                onChange={(e) => setForm((f) => ({ ...f, employeeId: e.target.value }))}
                placeholder="e.g. EMP001"
                required
              />
              <Input
                label="Full name"
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                placeholder="Full name"
                required
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="email@company.com"
                required
              />
              <Input
                label="Department"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                placeholder="e.g. Engineering"
                required
              />
            </div>
            {formError && <p className={styles.formError}>{formError}</p>}
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Adding…' : 'Add employee'}
            </Button>
          </form>
        </Card>
      )}

      <Card title={`All employees (${list.length})`}>
        {list.length === 0 ? (
          <EmptyState
            message="No employees yet. Add your first employee to get started."
            action={
              <Button onClick={() => setFormOpen(true)}>Add employee</Button>
            }
          />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((emp) => (
                  <tr key={emp.id}>
                    <td className={styles.mono}>{emp.employeeId}</td>
                    <td>{emp.fullName}</td>
                    <td>{emp.email}</td>
                    <td>{emp.department}</td>
                    <td>
                      <div className={styles.actions}>
                        <Link to={`/attendance/employee/${emp.id}`} className={styles.linkButton}>
                          Attendance
                        </Link>
                        <Button
                          variant="danger"
                          onClick={() => handleDelete(emp.id)}
                          disabled={deletingId === emp.id}
                        >
                          {deletingId === emp.id ? 'Deleting…' : 'Delete'}
                        </Button>
                      </div>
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
