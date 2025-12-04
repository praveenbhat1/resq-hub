import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  AlertTriangle, 
  MessageSquare, 
  FileWarning, 
  Package, 
  Users, 
  Home,
  LogOut
} from 'lucide-react';
import { signOut } from '@/lib/storage';
import { useNavigate } from 'react-router-dom';

interface SidebarProps {
  isAdmin?: boolean;
}

const Sidebar = ({ isAdmin = false }: SidebarProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const basePath = isAdmin ? '/admin' : '/dashboard';

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: basePath },
    { icon: AlertTriangle, label: 'Alerts', path: `${basePath}/alerts` },
    { icon: MessageSquare, label: 'Feedback', path: `${basePath}/feedback` },
    { icon: FileWarning, label: 'Incidents', path: `${basePath}/incidents` },
    { icon: Package, label: 'Resources', path: `${basePath}/resources` },
    { icon: Users, label: 'Rescue Ops', path: `${basePath}/rescue-ops` },
    { icon: Home, label: 'Shelters', path: `${basePath}/shelters` },
  ];

  const handleLogout = () => {
    signOut();
    navigate('/');
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 glass-strong border-r border-glass-border flex flex-col z-50">
      <div className="p-6 border-b border-glass-border">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center neon-glow">
            <AlertTriangle className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg gradient-text">ResQ Connect</h1>
            <p className="text-xs text-muted-foreground">{isAdmin ? 'Admin Panel' : 'User Dashboard'}</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`sidebar-item ${isActive ? 'active' : ''}`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-glass-border">
        <button
          onClick={handleLogout}
          className="sidebar-item w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
