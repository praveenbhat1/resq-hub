import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Package, MapPin, Plus, Clock, Hash } from 'lucide-react';
import { resourcesApi, getCurrentUser, Resource } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';

const Resources = () => {
  const user = getCurrentUser();
  const { toast } = useToast();
  const [resources, setResources] = useState<Resource[]>([]);
  const [formData, setFormData] = useState({
    resource_name: '',
    quantity: '',
    location: '',
  });

  useEffect(() => {
    if (user) {
      setResources(resourcesApi.getByUser(user.id));
    }
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    resourcesApi.create({
      user_id: user.id,
      resource_name: formData.resource_name,
      quantity: parseInt(formData.quantity),
      location: formData.location,
    });

    setResources(resourcesApi.getByUser(user.id));
    setFormData({ resource_name: '', quantity: '', location: '' });
    toast({ title: 'Resource added', description: 'Your resource has been registered' });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="animate-fade-in">
          <h1 className="font-display text-3xl font-bold mb-2">
            <span className="gradient-text">Resources</span>
          </h1>
          <p className="text-muted-foreground">Manage and share emergency resources</p>
        </div>

        {/* Form */}
        <div className="glass p-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h2 className="font-display font-semibold text-xl mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            Add New Resource
          </h2>
          
          <form onSubmit={handleSubmit} className="grid md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label htmlFor="resource_name">Resource Name</Label>
              <Input
                id="resource_name"
                placeholder="e.g., Water bottles, Blankets"
                value={formData.resource_name}
                onChange={(e) => setFormData({ ...formData, resource_name: e.target.value })}
                className="bg-secondary/50 border-glass-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="quantity"
                  type="number"
                  placeholder="Enter quantity"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="pl-10 bg-secondary/50 border-glass-border"
                  required
                  min="1"
                />
              </div>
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

            <div className="md:col-span-3">
              <Button type="submit" className="btn-neon">
                <Package className="w-4 h-4 mr-2" />
                Add Resource
              </Button>
            </div>
          </form>
        </div>

        {/* Resources List */}
        <div className="space-y-4">
          <h2 className="font-display font-semibold text-xl">Your Resources</h2>
          {resources.length === 0 ? (
            <div className="glass p-8 text-center text-muted-foreground">
              No resources added yet.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {resources.map((resource, index) => (
                <div 
                  key={resource.id} 
                  className="glass p-4 animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold">{resource.resource_name}</h3>
                    <span className="px-2 py-1 bg-primary/20 text-primary text-xs rounded-full">
                      x{resource.quantity}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {resource.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(resource.created_at).toLocaleDateString()}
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

export default Resources;
