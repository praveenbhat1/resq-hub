import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Home, MapPin, Plus, Clock, Phone, Users } from 'lucide-react';
import { sheltersApi, getCurrentUser, Shelter } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';

const Shelters = () => {
  const user = getCurrentUser();
  const { toast } = useToast();
  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [formData, setFormData] = useState({
    shelter_name: '',
    address: '',
    phone: '',
    capacity: '',
  });

  useEffect(() => {
    if (user) {
      setShelters(sheltersApi.getByUser(user.id));
    }
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    sheltersApi.create({
      user_id: user.id,
      shelter_name: formData.shelter_name,
      address: formData.address,
      phone: formData.phone,
      capacity: parseInt(formData.capacity),
    });

    setShelters(sheltersApi.getByUser(user.id));
    setFormData({ shelter_name: '', address: '', phone: '', capacity: '' });
    toast({ title: 'Shelter added', description: 'Your shelter has been registered' });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="animate-fade-in">
          <h1 className="font-display text-3xl font-bold mb-2">
            <span className="gradient-text">Shelters</span>
          </h1>
          <p className="text-muted-foreground">Register and manage shelter locations</p>
        </div>

        {/* Form */}
        <div className="glass p-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h2 className="font-display font-semibold text-xl mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            Register New Shelter
          </h2>
          
          <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="shelter_name">Shelter Name</Label>
              <Input
                id="shelter_name"
                placeholder="Enter shelter name"
                value={formData.shelter_name}
                onChange={(e) => setFormData({ ...formData, shelter_name: e.target.value })}
                className="bg-secondary/50 border-glass-border"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="address"
                  placeholder="Enter full address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="pl-10 bg-secondary/50 border-glass-border"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Contact Phone</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter contact number"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="pl-10 bg-secondary/50 border-glass-border"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity (People)</Label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="capacity"
                  type="number"
                  placeholder="Max capacity"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                  className="pl-10 bg-secondary/50 border-glass-border"
                  required
                  min="1"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <Button type="submit" className="btn-neon">
                <Home className="w-4 h-4 mr-2" />
                Register Shelter
              </Button>
            </div>
          </form>
        </div>

        {/* Shelters List */}
        <div className="space-y-4">
          <h2 className="font-display font-semibold text-xl">Your Registered Shelters</h2>
          {shelters.length === 0 ? (
            <div className="glass p-8 text-center text-muted-foreground">
              No shelters registered yet.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {shelters.map((shelter, index) => (
                <div 
                  key={shelter.id} 
                  className="glass p-4 animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="font-semibold">{shelter.shelter_name}</h3>
                    <span className="px-2 py-1 bg-green-500/20 text-green-500 text-xs rounded-full flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {shelter.capacity}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {shelter.address}
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {shelter.phone}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(shelter.created_at).toLocaleDateString()}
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

export default Shelters;
