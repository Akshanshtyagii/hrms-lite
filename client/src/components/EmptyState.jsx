import styles from './EmptyState.module.css';

export default function EmptyState({ message, action }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.icon}>—</div>
      <p className={styles.message}>{message}</p>
      {action}
    </div>
  );
}
