import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Users, MapPin, Clock, User, Wrench } from 'lucide-react';
import { rescueOpsApi, RescueOp } from '@/lib/storage';

const AdminRescueOps = () => {
  const [rescueOps, setRescueOps] = useState<RescueOp[]>([]);

  useEffect(() => {
    setRescueOps(rescueOpsApi.getAll());
  }, []);

  return (
    <DashboardLayout isAdmin>
      <div className="space-y-8">
        <div className="animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-8 h-8 text-green-500" />
            <h1 className="font-display text-3xl font-bold">
              All <span className="gradient-text">Rescue Operations</span>
            </h1>
          </div>
          <p className="text-muted-foreground">View all rescue operations created by users</p>
        </div>

        {rescueOps.length === 0 ? (
          <div className="glass p-8 text-center text-muted-foreground">
            No rescue operations have been created yet.
          </div>
        ) : (
          <div className="grid gap-4">
            {rescueOps.map((op, index) => (
              <div 
                key={op.id} 
                className="glass p-4 animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <h3 className="font-semibold mb-2">{op.operation_title}</h3>
                <p className="text-sm text-muted-foreground mb-4">{op.description}</p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {op.meeting_location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Wrench className="w-3 h-3" />
                    {op.skills_required}
                  </span>
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {op.user_id.slice(0, 8)}...
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(op.created_at).toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminRescueOps;
