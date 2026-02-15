import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api/client';
import Card from '../components/Card';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import styles from './EmployeeAttendance.module.css';

export default function EmployeeAttendance() {
  const { employeeId } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const load = async () => {
    if (!employeeId) return;
    try {
      setError(null);
      const params = {};
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;
      const res = await api.getAttendanceByEmployee(employeeId, params);
      setData(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    load();
  }, [employeeId, dateFrom, dateTo]);

  if (loading && !data) return <Loading message="Loading attendance…" />;
  if (error && !data) return <ErrorState message={error} onRetry={load} />;
  if (!data) return null;

  const { employee, attendance, totalPresentDays } = data;
  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div>
      <Link to="/attendance" className={styles.back}>← Attendance</Link>
      <h1 className={styles.pageTitle}>Attendance: {employee?.fullName}</h1>
      <p className={styles.subtitle}>
        {employee?.employeeId} · {employee?.department}
      </p>

      <Card>
        <div className={styles.summary}>
          <div className={styles.summaryItem}>
            <span className={styles.summaryValue}>{totalPresentDays ?? 0}</span>
            <span className={styles.summaryLabel}>Total present days</span>
          </div>
          <div className={styles.summaryItem}>
            <span className={styles.summaryValue}>{attendance?.length ?? 0}</span>
            <span className={styles.summaryLabel}>Records in range</span>
          </div>
        </div>
      </Card>

      <Card title="Filter by date">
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
      </Card>

      <Card title="Attendance history">
        {!attendance?.length ? (
          <EmptyState message="No attendance records for this employee in the selected range." />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((a) => (
                  <tr key={a.id}>
                    <td>{formatDate(a.date)}</td>
                    <td>
                      <span className={a.status === 'Present' ? styles.badgePresent : styles.badgeAbsent}>
                        {a.status}
                      </span>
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
