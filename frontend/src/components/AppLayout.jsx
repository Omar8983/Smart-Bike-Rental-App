import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import InstallButton from './InstallButton';

const riderLinks = [
  ['/stations', '⌂', 'Stations'], ['/bikes', '↗', 'Bikes'], ['/history', '◷', 'History'],
  ['/profile', '○', 'Profile & stats'], ['/report', '!', 'Report damage'],
];

export default function AppLayout() {
  const { user, isAdmin, logout } = useAuth(); const navigate = useNavigate();
  return <div className="application-shell">
    <aside className="sidebar">
      <NavLink to="/stations" className="brand"><span className="brand-mark">SB</span><span>Smart<span>Bike</span></span></NavLink>
      <div className="nav-kicker">RIDE</div>
      <nav className="nav-list" aria-label="Main navigation">{riderLinks.map(([to, icon, label]) => <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}><span className="nav-icon">{icon}</span>{label}</NavLink>)}</nav>
      {isAdmin && <><div className="nav-kicker admin-kicker">ADMIN</div><nav className="nav-list" aria-label="Admin navigation">{[['/admin/stats','▦','Statistics'],['/admin/stations','◎','Stations'],['/admin/bikes','↗','Bikes'],['/admin/reports','!','Reports']].map(([to,icon,label]) => <NavLink key={to} to={to} className={({isActive})=>`nav-link${isActive?' active':''}`}><span className="nav-icon">{icon}</span>{label}</NavLink>)}</nav></>}
      <div className="sidebar-bottom"><div className="rider-chip"><span className="avatar">{String(user?.full_name || 'R').split(/\s+/).map(x=>x[0]).slice(0,2).join('').toUpperCase()}</span><span><b>{user?.full_name || 'Rider'}</b><small>{user?.role || 'rider'}</small></span></div><button className="nav-link signout" onClick={()=>{logout();navigate('/login',{replace:true});}}><span className="nav-icon">↪</span>Sign out</button></div>
    </aside>
    <main className="main-area"><header className="topbar"><div className="topbar-greeting">Your ride, your city.</div><InstallButton /></header><section className="page-container"><Outlet /></section><footer className="app-footer">Smart Bike Rental <span>·</span> Ride thoughtfully</footer></main>
  </div>;
}
