import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Package, MapPin, Clock, User, Hash } from 'lucide-react';
import { resourcesApi, Resource } from '@/lib/storage';

const AdminResources = () => {
  const [resources, setResources] = useState<Resource[]>([]);

  useEffect(() => {
    setResources(resourcesApi.getAll());
  }, []);

  return (
    <DashboardLayout isAdmin>
      <div className="space-y-8">
        <div className="animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-8 h-8 text-neon-cyan" />
            <h1 className="font-display text-3xl font-bold">
              All <span className="gradient-text">Resources</span>
            </h1>
          </div>
          <p className="text-muted-foreground">View all resources submitted by users</p>
        </div>

        {resources.length === 0 ? (
          <div className="glass p-8 text-center text-muted-foreground">
            No resources have been submitted yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-glass-border">
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Resource Name</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Quantity</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Location</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">User ID</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Date</th>
                </tr>
              </thead>
              <tbody>
                {resources.map((resource, index) => (
                  <tr 
                    key={resource.id} 
                    className="border-b border-glass-border/50 hover:bg-secondary/30 animate-fade-in"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <td className="py-4 px-4 font-medium">{resource.resource_name}</td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-sm px-2 py-1 bg-primary/20 text-primary rounded-full w-fit">
                        <Hash className="w-3 h-3" />
                        {resource.quantity}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-sm">
                        <MapPin className="w-3 h-3" />
                        {resource.location}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <User className="w-3 h-3" />
                        {resource.user_id.slice(0, 8)}...
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {new Date(resource.created_at).toLocaleString()}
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

export default AdminResources;
