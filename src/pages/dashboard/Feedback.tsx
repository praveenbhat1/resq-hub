import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MessageSquare, Plus, Clock } from 'lucide-react';
import { feedbackApi, getCurrentUser, Feedback } from '@/lib/storage';
import { useToast } from '@/hooks/use-toast';

const FeedbackPage = () => {
  const user = getCurrentUser();
  const { toast } = useToast();
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setFeedbackList(feedbackApi.getByUser(user.id));
    }
  }, [user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    feedbackApi.create({
      user_id: user.id,
      message,
    });

    setFeedbackList(feedbackApi.getByUser(user.id));
    setMessage('');
    toast({ title: 'Feedback submitted', description: 'Thank you for your feedback!' });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="animate-fade-in">
          <h1 className="font-display text-3xl font-bold mb-2">
            <span className="gradient-text">Feedback</span>
          </h1>
          <p className="text-muted-foreground">Share your thoughts and suggestions</p>
        </div>

        {/* Form */}
        <div className="glass p-6 animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <h2 className="font-display font-semibold text-xl mb-6 flex items-center gap-2">
            <Plus className="w-5 h-5 text-primary" />
            Submit Feedback
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="message">Your Message</Label>
              <Textarea
                id="message"
                placeholder="Share your feedback, suggestions, or concerns..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="bg-secondary/50 border-glass-border min-h-[150px]"
                required
              />
            </div>

            <Button type="submit" className="btn-neon">
              <MessageSquare className="w-4 h-4 mr-2" />
              Submit Feedback
            </Button>
          </form>
        </div>

        {/* Feedback List */}
        <div className="space-y-4">
          <h2 className="font-display font-semibold text-xl">Your Feedback History</h2>
          {feedbackList.length === 0 ? (
            <div className="glass p-8 text-center text-muted-foreground">
              No feedback yet. Share your first feedback above.
            </div>
          ) : (
            <div className="grid gap-4">
              {feedbackList.map((feedback, index) => (
                <div 
                  key={feedback.id} 
                  className="glass p-4 animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <p className="text-foreground mb-3">{feedback.message}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="w-3 h-3" />
                    {new Date(feedback.created_at).toLocaleString()}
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

export default FeedbackPage;
