import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Home, MapPin, Clock, User, Phone, Users } from 'lucide-react';
import { sheltersApi, Shelter } from '@/lib/storage';

const AdminShelters = () => {
  const [shelters, setShelters] = useState<Shelter[]>([]);

  useEffect(() => {
    setShelters(sheltersApi.getAll());
  }, []);

  return (
    <DashboardLayout isAdmin>
      <div className="space-y-8">
        <div className="animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <Home className="w-8 h-8 text-neon-purple" />
            <h1 className="font-display text-3xl font-bold">
              All <span className="gradient-text">Shelters</span>
            </h1>
          </div>
          <p className="text-muted-foreground">View all shelters registered by users</p>
        </div>

        {shelters.length === 0 ? (
          <div className="glass p-8 text-center text-muted-foreground">
            No shelters have been registered yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-glass-border">
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Shelter Name</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Address</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Phone</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Capacity</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">User ID</th>
                  <th className="text-left py-4 px-4 text-sm font-medium text-muted-foreground">Date</th>
                </tr>
              </thead>
              <tbody>
                {shelters.map((shelter, index) => (
                  <tr 
                    key={shelter.id} 
                    className="border-b border-glass-border/50 hover:bg-secondary/30 animate-fade-in"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <td className="py-4 px-4 font-medium">{shelter.shelter_name}</td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-sm">
                        <MapPin className="w-3 h-3" />
                        {shelter.address}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-sm">
                        <Phone className="w-3 h-3" />
                        {shelter.phone}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-sm px-2 py-1 bg-green-500/20 text-green-500 rounded-full w-fit">
                        <Users className="w-3 h-3" />
                        {shelter.capacity}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <User className="w-3 h-3" />
                        {shelter.user_id.slice(0, 8)}...
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        {new Date(shelter.created_at).toLocaleString()}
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

export default AdminShelters;
