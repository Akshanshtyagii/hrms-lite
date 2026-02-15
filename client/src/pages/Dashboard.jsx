import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Card from '../components/Card';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const [stats, setStats] = useState({ employees: 0, attendance: [], presentToday: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setError(null);
        const [empRes, attRes] = await Promise.all([
          api.getEmployees(),
          api.getAttendance(),
        ]);
        if (cancelled) return;
        const employees = empRes.data || [];
        const attendance = attRes.data || [];
        const today = new Date().toISOString().slice(0, 10);
        const presentToday = attendance.filter(
          (a) => a.status === 'Present' && a.date?.slice(0, 10) === today
        ).length;
        setStats({
          employees: employees.length,
          attendance,
          presentToday,
        });
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (loading) return <Loading message="Loading dashboard…" />;
  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;

  return (
    <div>
      <h1 className={styles.pageTitle}>Dashboard</h1>
      <p className={styles.subtitle}>Overview of your HRMS Lite data</p>

      <div className={styles.grid}>
        <Card>
          <div className={styles.stat}>
            <span className={styles.statValue}>{stats.employees}</span>
            <span className={styles.statLabel}>Total Employees</span>
          </div>
          <Link to="/employees" className={styles.link}>
            View employees →
          </Link>
        </Card>
        <Card>
          <div className={styles.stat}>
            <span className={styles.statValue}>{stats.presentToday}</span>
            <span className={styles.statLabel}>Present Today</span>
          </div>
          <Link to="/attendance" className={styles.link}>
            Mark attendance →
          </Link>
        </Card>
      </div>

      <Card title="Quick actions">
        <div className={styles.actions}>
          <Link to="/employees" className={styles.actionCard}>
            <span className={styles.actionTitle}>Add employee</span>
            <span className={styles.actionDesc}>Register a new employee</span>
          </Link>
          <Link to="/attendance" className={styles.actionCard}>
            <span className={styles.actionTitle}>Mark attendance</span>
            <span className={styles.actionDesc}>Record present / absent</span>
          </Link>
        </div>
      </Card>
    </div>
  );
}
