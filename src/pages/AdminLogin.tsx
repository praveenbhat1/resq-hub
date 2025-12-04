import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Mail, Lock, ArrowLeft } from 'lucide-react';
import { signIn, initializeStorage } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    initializeStorage();
    const result = signIn(email, password);

    if (result.success && result.user) {
      if (result.user.role !== 'admin') {
        toast({
          title: 'Access Denied',
          description: 'You do not have admin privileges',
          variant: 'destructive',
        });
        setLoading(false);
        return;
      }
      
      toast({
        title: 'Welcome, Admin!',
        description: 'Successfully logged in',
      });
      navigate('/admin/dashboard');
    } else {
      toast({
        title: 'Login failed',
        description: result.error || 'Invalid credentials',
        variant: 'destructive',
      });
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-neon-purple/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-primary/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to home
        </Link>

        <div className="glass-strong p-8 animate-scale-in border-neon-purple/20">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-neon-purple/20 flex items-center justify-center" style={{ boxShadow: '0 0 20px hsl(270 100% 65% / 0.3)' }}>
              <Shield className="w-6 h-6 text-neon-purple" />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl">Admin Login</h1>
              <p className="text-sm text-muted-foreground">Access admin panel</p>
            </div>
          </div>

          <div className="glass p-4 mb-6 text-sm">
            <p className="text-muted-foreground">
              <strong className="text-foreground">Demo credentials:</strong><br />
              Email: admin@resqconnect.com<br />
              Password: admin123
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Admin Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@resqconnect.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-secondary/50 border-glass-border focus:border-neon-purple"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 bg-secondary/50 border-glass-border focus:border-neon-purple"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full font-semibold"
              style={{ 
                background: 'hsl(270 100% 65%)',
                boxShadow: '0 0 20px hsl(270 100% 65% / 0.4)'
              }}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Access Admin Panel'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
