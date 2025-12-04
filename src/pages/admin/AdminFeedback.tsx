import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { MessageSquare, Clock, User } from 'lucide-react';
import { feedbackApi, Feedback } from '@/lib/storage';

const AdminFeedback = () => {
  const [feedbackList, setFeedbackList] = useState<Feedback[]>([]);

  useEffect(() => {
    setFeedbackList(feedbackApi.getAll());
  }, []);

  return (
    <DashboardLayout isAdmin>
      <div className="space-y-8">
        <div className="animate-fade-in">
          <div className="flex items-center gap-3 mb-2">
            <MessageSquare className="w-8 h-8 text-primary" />
            <h1 className="font-display text-3xl font-bold">
              All <span className="gradient-text">Feedback</span>
            </h1>
          </div>
          <p className="text-muted-foreground">View all feedback submitted by users</p>
        </div>

        {feedbackList.length === 0 ? (
          <div className="glass p-8 text-center text-muted-foreground">
            No feedback has been submitted yet.
          </div>
        ) : (
          <div className="grid gap-4">
            {feedbackList.map((feedback, index) => (
              <div 
                key={feedback.id} 
                className="glass p-4 animate-fade-in"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <p className="text-foreground mb-4">{feedback.message}</p>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    {feedback.user_id.slice(0, 8)}...
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(feedback.created_at).toLocaleString()}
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

export default AdminFeedback;
