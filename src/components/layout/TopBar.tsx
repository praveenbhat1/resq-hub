import { User } from 'lucide-react';
import { getCurrentUser } from '@/lib/storage';

const TopBar = () => {
  const user = getCurrentUser();

  return (
    <header className="h-16 glass-strong border-b border-glass-border flex items-center justify-between px-6">
      <div>
        <h2 className="font-display font-semibold text-lg text-foreground">
          Welcome back, {user?.name || 'User'}
        </h2>
        <p className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3 glass px-4 py-2">
          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
            <User className="w-4 h-4 text-primary" />
          </div>
          <div className="text-sm">
            <p className="font-medium text-foreground">{user?.name}</p>
            <p className="text-xs text-muted-foreground">{user?.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
