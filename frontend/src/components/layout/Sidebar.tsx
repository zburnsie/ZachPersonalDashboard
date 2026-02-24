import { NavLink } from 'react-router-dom';
import styles from './Sidebar.module.css';

const navItems = [
  { path: '/', label: 'Dashboard', icon: '⊞' },
  { path: '/fitness', label: 'Fitness', icon: '◎' },
  { path: '/music', label: 'Music', icon: '♪' },
  { path: '/movies', label: 'Movies', icon: '▶' },
  { path: '/basketball', label: 'Basketball', icon: '⊙' },
  { path: '/journal', label: 'Journal', icon: '✎' },
  { path: '/goals', label: 'Goals', icon: '◈' },
];

export function Sidebar() {
  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>Personal Dashboard</div>
      <nav className={styles.nav}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.icon}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <button className={styles.logout} onClick={handleLogout}>
        Logout
      </button>
    </aside>
  );
}
