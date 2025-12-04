import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import AdminLogin from "./pages/AdminLogin";

// User Dashboard
import Dashboard from "./pages/dashboard/Dashboard";
import Alerts from "./pages/dashboard/Alerts";
import FeedbackPage from "./pages/dashboard/Feedback";
import Incidents from "./pages/dashboard/Incidents";
import RescueOps from "./pages/dashboard/RescueOps";
import Resources from "./pages/dashboard/Resources";
import Shelters from "./pages/dashboard/Shelters";

// Admin Dashboard
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminAlerts from "./pages/admin/AdminAlerts";
import AdminFeedback from "./pages/admin/AdminFeedback";
import AdminIncidents from "./pages/admin/AdminIncidents";
import AdminRescueOps from "./pages/admin/AdminRescueOps";
import AdminResources from "./pages/admin/AdminResources";
import AdminShelters from "./pages/admin/AdminShelters";

import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* User Dashboard Routes */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/alerts" element={<Alerts />} />
          <Route path="/dashboard/feedback" element={<FeedbackPage />} />
          <Route path="/dashboard/incidents" element={<Incidents />} />
          <Route path="/dashboard/rescue-ops" element={<RescueOps />} />
          <Route path="/dashboard/resources" element={<Resources />} />
          <Route path="/dashboard/shelters" element={<Shelters />} />

          {/* Admin Dashboard Routes */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/alerts" element={<AdminAlerts />} />
          <Route path="/admin/feedback" element={<AdminFeedback />} />
          <Route path="/admin/incidents" element={<AdminIncidents />} />
          <Route path="/admin/rescue-ops" element={<AdminRescueOps />} />
          <Route path="/admin/resources" element={<AdminResources />} />
          <Route path="/admin/shelters" element={<AdminShelters />} />

          {/* Catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
