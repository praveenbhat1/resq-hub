import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { AlertTriangle, MapPin, Clock, User } from 'lucide-react';
import { alertsApi, Alert } from '@/lib/storage';

const AdminAlerts = () => {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    setAlerts(alertsApi.getAll());
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High': return 'bg-destructive/20 text-destructive border-destructive/30';
      case 'Medium': return 'bg-orange-500/20 text-orange-500 border-orange-500/30';
      case 'Low': return 'bg-green-500/20 text-green-500 border-green-500/30';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <DashboardLayout isAdmin>
      <div className="space-y-8">
        <div className="animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-8 h-8 text-destructive" />
            <h1 className="font-display text-3xl font-bold">
              All <span className="gradient-text">Alerts</span>
            </h1>
          </div>
          <p className="text-muted-foreground">View all alerts submitted by users</p>
        </div>

        {alerts.length === 0 ? (
          <div className="glass p-8 text-center text-muted-foreground">
            No alerts have been submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-glass-border">
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Title</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Location</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Severity</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">User ID</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Date</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert, index) => (
                  <tr 
                    key={alert.id} 
                    className="border-b border-glass-border/50 hover:bg-secondary/30 animate-fade-in"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <td className="py-4 px-4">
                      <div>
                        <p className="font-medium">{alert.title}</p>
                        <p className="text-xs text-muted-foreground truncate max-w-xs">{alert.description}</p>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-sm">
                        <MapPin className="w-3 h-3" />
                        {alert.location}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 text-xs rounded-full border ${getSeverityColor(alert.severity)}`}>
                        {alert.severity}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <User className="w-3 h-3" />
                        {alert.user_id.slice(0, 8)}...
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {new Date(alert.created_at).toLocaleString()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminAlerts;
