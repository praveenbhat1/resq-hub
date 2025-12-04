import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { 
  AlertTriangle, 
  FileWarning, 
  Package, 
  Users, 
  Home,
  MessageSquare,
  TrendingUp,
  Shield
} from 'lucide-react';
import { 
  alertsApi, 
  feedbackApi, 
  incidentsApi, 
  rescueOpsApi, 
  resourcesApi, 
  sheltersApi
} from '@/lib/storage';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    alerts: 0,
    feedback: 0,
    incidents: 0,
    rescueOps: 0,
    resources: 0,
    shelters: 0,
  });

  useEffect(() => {
    setStats({
      alerts: alertsApi.getAll().length,
      feedback: feedbackApi.getAll().length,
      incidents: incidentsApi.getAll().length,
      rescueOps: rescueOpsApi.getAll().length,
      resources: resourcesApi.getAll().length,
      shelters: sheltersApi.getAll().length,
    });
  }, []);

  const statCards = [
    { icon: AlertTriangle, label: 'Total Alerts', value: stats.alerts, color: 'text-destructive' },
    { icon: MessageSquare, label: 'Total Feedback', value: stats.feedback, color: 'text-primary' },
    { icon: FileWarning, label: 'Total Incidents', value: stats.incidents, color: 'text-orange-500' },
    { icon: Users, label: 'Total Rescue Ops', value: stats.rescueOps, color: 'text-green-500' },
    { icon: Package, label: 'Total Resources', value: stats.resources, color: 'text-neon-cyan' },
    { icon: Home, label: 'Total Shelters', value: stats.shelters, color: 'text-neon-purple' },
  ];

  return (
    <DashboardLayout isAdmin>
      <div className="space-y-8">
        {/* Header */}
        <div className="animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-8 h-8 text-neon-purple" />
            <h1 className="font-display text-3xl font-bold">
              Admin <span className="gradient-text">Dashboard</span>
            </h1>
          </div>
          <p className="text-muted-foreground">
            Monitor all system activities and manage emergency responses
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

        {/* Quick Navigation */}
        <div className="glass p-6 animate-fade-in" style={{ animationDelay: '0.6s' }}>
          <h2 className="font-display font-semibold text-xl mb-4">Quick Navigation</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'View Alerts', path: '/admin/alerts', icon: AlertTriangle },
              { label: 'View Feedback', path: '/admin/feedback', icon: MessageSquare },
              { label: 'View Incidents', path: '/admin/incidents', icon: FileWarning },
              { label: 'View Resources', path: '/admin/resources', icon: Package },
              { label: 'View Rescue Ops', path: '/admin/rescue-ops', icon: Users },
              { label: 'View Shelters', path: '/admin/shelters', icon: Home },
            ].map((action) => (
              <a
                key={action.label}
                href={action.path}
                className="flex flex-col items-center gap-2 p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors group"
              >
                <action.icon className="w-6 h-6 text-neon-purple group-hover:scale-110 transition-transform" />
                <span className="text-sm text-center">{action.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
