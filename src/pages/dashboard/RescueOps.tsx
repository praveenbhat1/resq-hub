import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Users, MapPin, Plus, Clock, Wrench } from 'lucide-react';
import { rescueOpsApi, getCurrentUser, RescueOp } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';

const RescueOps = () => {
  const user = getCurrentUser();
  const { toast } = useToast();
  const [rescueOps, setRescueOps] = useState<RescueOp[]>([]);
  const [formData, setFormData] = useState({
    operation_title: '',
    description: '',
    meeting_location: '',
    skills_required: '',
  });

  useEffect(() => {
    if (user) {
      setRescueOps(rescueOpsApi.getByUser(user.id));
    }
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    rescueOpsApi.create({
      user_id: user.id,
      ...formData,
    });

    setRescueOps(rescueOpsApi.getByUser(user.id));
    setFormData({ operation_title: '', description: '', meeting_location: '', skills_required: '' });
    toast({ title: 'Rescue operation created', description: 'Your rescue operation has been registered' });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="animate-fade-in">
          <h1 className="font-display text-3xl font-bold mb-2">
            <span className="gradient-text">Rescue Operations</span>
          </h1>
          <p className="text-muted-foreground">Organize and join rescue missions</p>
        </div>

        {/* Form */}
        <div className="glass p-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h2 className="font-display font-semibold text-xl mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            Create Rescue Operation
          </h2>
          
          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="operation_title">Operation Title</Label>
              <Input
                id="operation_title"
                placeholder="Enter operation name"
                value={formData.operation_title}
                onChange={(e) => setFormData({ ...formData, operation_title: e.target.value })}
                className="bg-secondary/50 border-glass-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="meeting_location">Meeting Location</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="meeting_location"
                  placeholder="Enter meeting point"
                  value={formData.meeting_location}
                  onChange={(e) => setFormData({ ...formData, meeting_location: e.target.value })}
                  className="pl-10 bg-secondary/50 border-glass-border"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="skills_required">Skills Required</Label>
              <div className="relative">
                <Wrench className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="skills_required"
                  placeholder="e.g., First Aid, Swimming, Driving"
                  value={formData.skills_required}
                  onChange={(e) => setFormData({ ...formData, skills_required: e.target.value })}
                  className="pl-10 bg-secondary/50 border-glass-border"
                  required
                />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the rescue operation details..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-secondary/50 border-glass-border min-h-[100px]"
                required
              />
            </div>

            <div className="md:col-span-2">
              <Button type="submit" className="btn-neon">
                <Users className="w-4 h-4 mr-2" />
                Create Operation
              </Button>
            </div>
          </form>
        </div>

        {/* Rescue Ops List */}
        <div className="space-y-4">
          <h2 className="font-display font-semibold text-xl">Your Rescue Operations</h2>
          {rescueOps.length === 0 ? (
            <div className="glass p-8 text-center text-muted-foreground">
              No rescue operations created yet.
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
                  <p className="text-sm text-muted-foreground mb-3">{op.description}</p>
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
                      <Clock className="w-3 h-3" />
                      {new Date(op.created_at).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default RescueOps;
