import { Link, useLocation } from 'react-router-dom';
import styles from './Layout.module.css';

const nav = [
  { path: '/', label: 'Dashboard' },
  { path: '/employees', label: 'Employees' },
  { path: '/attendance', label: 'Attendance' },
];

export default function Layout({ children }) {
  const location = useLocation();

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>HR</span>
          <span>HRMS Lite</span>
        </Link>
        <nav className={styles.nav}>
          {nav.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={path === location.pathname ? styles.navActive : styles.navLink}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
