import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  AlertTriangle, 
  Shield, 
  Users, 
  Package, 
  Home, 
  FileWarning,
  ArrowRight,
  Zap
} from 'lucide-react';

const Landing = () => {
  const features = [
    { icon: AlertTriangle, title: 'Real-time Alerts', description: 'Instant notifications for disaster warnings and updates' },
    { icon: FileWarning, title: 'Incident Reports', description: 'Report and track incidents in your area' },
    { icon: Package, title: 'Resource Management', description: 'Coordinate resources and supplies efficiently' },
    { icon: Users, title: 'Rescue Operations', description: 'Organize and manage rescue missions' },
    { icon: Home, title: 'Shelter Locator', description: 'Find nearby shelters and safe zones' },
    { icon: Shield, title: 'Community Safety', description: 'Connect with your community for mutual aid' },
  ];

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-6">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-cyan/20 rounded-full blur-[120px] animate-pulse-slow" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto text-center">
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8 animate-fade-in">
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center neon-glow animate-float">
              <AlertTriangle className="w-8 h-8 text-primary" />
            </div>
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold mb-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <span className="gradient-text">ResQ Connect</span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-12 animate-fade-in" style={{ animationDelay: '0.2s' }}>
            Empowering communities with real-time disaster management and emergency response coordination
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <Link to="/login">
              <Button className="btn-neon text-lg px-8 py-6 group">
                User Login
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link to="/admin/login">
              <Button variant="outline" className="text-lg px-8 py-6 border-glass-border hover:bg-secondary/50 hover:border-primary/50 transition-all">
                Admin Login
                <Shield className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>

          <p className="text-sm text-muted-foreground mt-6 animate-fade-in" style={{ animationDelay: '0.4s' }}>
            Don't have an account? <Link to="/signup" className="text-primary hover:underline">Sign up here</Link>
          </p>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-muted-foreground/30 flex items-start justify-center p-2">
            <div className="w-1 h-3 bg-primary rounded-full animate-pulse" />
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-24 px-6 relative">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 glass px-4 py-2 mb-8">
            <Zap className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">Our Mission</span>
          </div>
          
          <h2 className="font-display text-3xl md:text-5xl font-bold mb-6">
            Saving Lives Through <span className="gradient-text">Technology</span>
          </h2>
          
          <p className="text-lg text-muted-foreground leading-relaxed">
            ResQ Connect bridges the gap between communities and emergency services, providing 
            a unified platform for disaster preparedness, real-time response coordination, and 
            post-disaster recovery. Together, we build resilient communities.
          </p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Comprehensive <span className="gradient-text">Features</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Everything you need for effective disaster management and community coordination
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div 
                key={feature.title}
                className="glass p-6 group hover:neon-glow transition-all duration-500 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-display font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-glass-border">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-primary" />
            <span className="font-display font-semibold">ResQ Connect</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2024 ResQ Connect. Empowering communities worldwide.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
