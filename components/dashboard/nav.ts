import {
  LayoutDashboard,
  Siren,
  Activity,
  LifeBuoy,
  Home,
  Boxes,
  Radio,
  MessageSquare,
  Users,
  BarChart3,
  Map as MapIcon,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  key: string;
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: Record<string, NavItem> = {
  overview: { key: "overview", label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  map: { key: "map", label: "Situation Map", href: "/dashboard/map", icon: MapIcon },
  incidents: { key: "incidents", label: "Incidents", href: "/dashboard/incidents", icon: Siren },
  disasters: { key: "disasters", label: "Disasters", href: "/dashboard/disasters", icon: Activity },
  operations: { key: "operations", label: "Rescue Ops", href: "/dashboard/operations", icon: LifeBuoy },
  shelters: { key: "shelters", label: "Shelters", href: "/dashboard/shelters", icon: Home },
  resources: { key: "resources", label: "Resources", href: "/dashboard/resources", icon: Boxes },
  alerts: { key: "alerts", label: "Alerts", href: "/dashboard/alerts", icon: Radio },
  feedback: { key: "feedback", label: "Feedback", href: "/dashboard/feedback", icon: MessageSquare },
  users: { key: "users", label: "Users", href: "/dashboard/users", icon: Users },
  analytics: { key: "analytics", label: "Analytics", href: "/dashboard/analytics", icon: BarChart3 },
};
