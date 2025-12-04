import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, MapPin, Plus } from 'lucide-react';
import { alertsApi, getCurrentUser, Alert } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';

const Alerts = () => {
  const user = getCurrentUser();
  const { toast } = useToast();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    severity: '' as 'Low' | 'Medium' | 'High' | '',
    description: '',
  });

  useEffect(() => {
    if (user) {
      setAlerts(alertsApi.getByUser(user.id));
    }
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !formData.severity) return;

    alertsApi.create({
      user_id: user.id,
      title: formData.title,
      location: formData.location,
      severity: formData.severity,
      description: formData.description,
    });

    setAlerts(alertsApi.getByUser(user.id));
    setFormData({ title: '', location: '', severity: '', description: '' });
    toast({ title: 'Alert created', description: 'Your alert has been submitted successfully' });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High': return 'bg-destructive/20 text-destructive border-destructive/30';
      case 'Medium': return 'bg-orange-500/20 text-orange-500 border-orange-500/30';
      case 'Low': return 'bg-green-500/20 text-green-500 border-green-500/30';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="animate-fade-in">
          <h1 className="font-display text-3xl font-bold mb-2">
            <span className="gradient-text">Alerts</span>
          </h1>
          <p className="text-muted-foreground">Create and manage emergency alerts</p>
        </div>

        {/* Form */}
        <div className="glass p-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h2 className="font-display font-semibold text-xl mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            Create New Alert
          </h2>
          
          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="title">Alert Title</Label>
              <Input
                id="title"
                placeholder="Enter alert title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="bg-secondary/50 border-glass-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="location"
                  placeholder="Enter location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="pl-10 bg-secondary/50 border-glass-border"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="severity">Severity</Label>
              <Select value={formData.severity} onValueChange={(value: 'Low' | 'Medium' | 'High') => setFormData({ ...formData, severity: value })}>
                <SelectTrigger className="bg-secondary/50 border-glass-border">
                  <SelectValue placeholder="Select severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the alert..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-secondary/50 border-glass-border min-h-[100px]"
                required
              />
            </div>

            <div className="md:col-span-2">
              <Button type="submit" className="btn-neon">
                <AlertTriangle className="w-4 h-4 mr-2" />
                Submit Alert
              </Button>
            </div>
          </form>
        </div>

        {/* Alerts List */}
        <div className="space-y-4">
          <h2 className="font-display font-semibold text-xl">Your Alerts</h2>
          {alerts.length === 0 ? (
            <div className="glass p-8 text-center text-muted-foreground">
              No alerts yet. Create your first alert above.
            </div>
          ) : (
            <div className="grid gap-4">
              {alerts.map((alert, index) => (
                <div 
                  key={alert.id} 
                  className="glass p-4 animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold">{alert.title}</h3>
                        <span className={`px-2 py-1 text-xs rounded-full border ${getSeverityColor(alert.severity)}`}>
                          {alert.severity}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {alert.location}
                        </span>
                        <span>{new Date(alert.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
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

export default Alerts;
