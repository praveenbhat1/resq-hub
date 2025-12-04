import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { FileWarning, MapPin, Plus, Clock } from 'lucide-react';
import { incidentsApi, getCurrentUser, Incident } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';

const Incidents = () => {
  const user = getCurrentUser();
  const { toast } = useToast();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [formData, setFormData] = useState({
    title: '',
    location: '',
    description: '',
    image_url: '',
  });

  useEffect(() => {
    if (user) {
      setIncidents(incidentsApi.getByUser(user.id));
    }
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    incidentsApi.create({
      user_id: user.id,
      ...formData,
    });

    setIncidents(incidentsApi.getByUser(user.id));
    setFormData({ title: '', location: '', description: '', image_url: '' });
    toast({ title: 'Incident reported', description: 'Your incident has been submitted successfully' });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="animate-fade-in">
          <h1 className="font-display text-3xl font-bold mb-2">
            <span className="gradient-text">Incidents</span>
          </h1>
          <p className="text-muted-foreground">Report and track emergency incidents</p>
        </div>

        {/* Form */}
        <div className="glass p-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h2 className="font-display font-semibold text-xl mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            Report New Incident
          </h2>
          
          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="title">Incident Title</Label>
              <Input
                id="title"
                placeholder="Enter incident title"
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
              <Label htmlFor="image_url">Image URL (Optional)</Label>
              <Input
                id="image_url"
                placeholder="https://example.com/image.jpg"
                value={formData.image_url}
                onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                className="bg-secondary/50 border-glass-border"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Describe the incident in detail..."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="bg-secondary/50 border-glass-border min-h-[100px]"
                required
              />
            </div>

            <div className="md:col-span-2">
              <Button type="submit" className="btn-neon">
                <FileWarning className="w-4 h-4 mr-2" />
                Report Incident
              </Button>
            </div>
          </form>
        </div>

        {/* Incidents List */}
        <div className="space-y-4">
          <h2 className="font-display font-semibold text-xl">Your Reported Incidents</h2>
          {incidents.length === 0 ? (
            <div className="glass p-8 text-center text-muted-foreground">
              No incidents reported yet.
            </div>
          ) : (
            <div className="grid gap-4">
              {incidents.map((incident, index) => (
                <div 
                  key={incident.id} 
                  className="glass p-4 animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <h3 className="font-semibold mb-2">{incident.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{incident.description}</p>
                  {incident.image_url && (
                    <img src={incident.image_url} alt={incident.title} className="w-full max-w-md rounded-lg mb-3" />
                  )}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {incident.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(incident.created_at).toLocaleString()}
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

export default Incidents;
