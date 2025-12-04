import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { 
  AlertTriangle, 
  FileWarning, 
  Package, 
  Users, 
  Home,
  MessageSquare,
  TrendingUp
} from 'lucide-react';
import { 
  alertsApi, 
  feedbackApi, 
  incidentsApi, 
  rescueOpsApi, 
  resourcesApi, 
  sheltersApi,
  getCurrentUser 
} from '@/lib/storage';

const Dashboard = () => {
  const user = getCurrentUser();
  const [stats, setStats] = useState({
    alerts: 0,
    feedback: 0,
    incidents: 0,
    rescueOps: 0,
    resources: 0,
    shelters: 0,
  });

  useEffect(() => {
    if (user) {
      setStats({
        alerts: alertsApi.getByUser(user.id).length,
        feedback: feedbackApi.getByUser(user.id).length,
        incidents: incidentsApi.getByUser(user.id).length,
        rescueOps: rescueOpsApi.getByUser(user.id).length,
        resources: resourcesApi.getByUser(user.id).length,
        shelters: sheltersApi.getByUser(user.id).length,
      });
    }
  }, [user]);

  const statCards = [
    { icon: AlertTriangle, label: 'My Alerts', value: stats.alerts, color: 'text-destructive' },
    { icon: MessageSquare, label: 'My Feedback', value: stats.feedback, color: 'text-primary' },
    { icon: FileWarning, label: 'My Incidents', value: stats.incidents, color: 'text-orange-500' },
    { icon: Users, label: 'My Rescue Ops', value: stats.rescueOps, color: 'text-green-500' },
    { icon: Package, label: 'My Resources', value: stats.resources, color: 'text-neon-cyan' },
    { icon: Home, label: 'My Shelters', value: stats.shelters, color: 'text-neon-purple' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="animate-fade-in">
          <h1 className="font-display text-3xl font-bold mb-2">
            Your <span className="gradient-text">Dashboard</span>
          </h1>
          <p className="text-muted-foreground">
            Monitor your contributions and stay updated on emergency activities
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {statCards.map((stat, index) => (
            <div 
              key={stat.label}
              className="stat-card animate-fade-in"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-secondary flex items-center justify-center`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              <h3 className="text-3xl font-bold font-display">{stat.value}</h3>
              <p className="text-muted-foreground text-sm">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="glass p-6 animate-fade-in" style={{ animationDelay: '0.6s' }}>
          <h2 className="font-display font-semibold text-xl mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Report Alert', path: '/dashboard/alerts', icon: AlertTriangle },
              { label: 'Send Feedback', path: '/dashboard/feedback', icon: MessageSquare },
              { label: 'Report Incident', path: '/dashboard/incidents', icon: FileWarning },
              { label: 'Add Resource', path: '/dashboard/resources', icon: Package },
              { label: 'Join Rescue', path: '/dashboard/rescue-ops', icon: Users },
              { label: 'Add Shelter', path: '/dashboard/shelters', icon: Home },
            ].map((action) => (
              <a
                key={action.label}
                href={action.path}
                className="flex flex-col items-center gap-2 p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors group"
              >
                <action.icon className="w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                <span className="text-sm text-center">{action.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
