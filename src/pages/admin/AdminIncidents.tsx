import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { FileWarning, MapPin, Clock, User } from 'lucide-react';
import { incidentsApi, Incident } from '@/lib/storage';

const AdminIncidents = () => {
  const [incidents, setIncidents] = useState<Incident[]>([]);

  useEffect(() => {
    setIncidents(incidentsApi.getAll());
  }, []);

  return (
    <DashboardLayout isAdmin>
      <div className="space-y-8">
        <div className="animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <FileWarning className="w-8 h-8 text-orange-500" />
            <h1 className="font-display text-3xl font-bold">
              All <span className="gradient-text">Incidents</span>
            </h1>
          </div>
          <p className="text-muted-foreground">View all incidents reported by users</p>
        </div>

        {incidents.length === 0 ? (
          <div className="glass p-8 text-center text-muted-foreground">
            No incidents have been reported yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-glass-border">
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Title</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Location</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Description</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">User ID</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Date</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((incident, index) => (
                  <tr 
                    key={incident.id} 
                    className="border-b border-glass-border/50 hover:bg-secondary/30 animate-fade-in"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <td className="py-4 px-4 font-medium">{incident.title}</td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-sm">
                        <MapPin className="w-3 h-3" />
                        {incident.location}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <p className="text-sm text-muted-foreground truncate max-w-xs">{incident.description}</p>
                    </td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <User className="w-3 h-3" />
                        {incident.user_id.slice(0, 8)}...
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {new Date(incident.created_at).toLocaleString()}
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

export default AdminIncidents;
