// Central definitions for all enum-like fields (SQLite stores them as strings).
// Each map provides a human label; helper maps drive badge colors in the UI.

export const ROLES = ["PUBLIC", "RESPONDER", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  PUBLIC: "Citizen",
  RESPONDER: "Responder",
  ADMIN: "Administrator",
};

export const DISASTER_TYPES = [
  "EARTHQUAKE",
  "FLOOD",
  "HURRICANE",
  "WILDFIRE",
  "TORNADO",
  "TSUNAMI",
  "LANDSLIDE",
  "DROUGHT",
  "PANDEMIC",
  "INDUSTRIAL",
  "OTHER",
] as const;

export const DISASTER_STATUSES = [
  "ACTIVE",
  "MONITORING",
  "RESOLVED",
  "ARCHIVED",
] as const;

export const INCIDENT_SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"] as const;

export const INCIDENT_STATUSES = [
  "REPORTED",
  "INVESTIGATING",
  "IN_PROGRESS",
  "RESOLVED",
  "CLOSED",
] as const;

export const SHELTER_STATUSES = ["OPEN", "FULL", "CLOSED"] as const;

export const RESOURCE_TYPES = [
  "MEDICAL_SUPPLIES",
  "FOOD",
  "WATER",
  "CLOTHING",
  "SHELTER_MATERIALS",
  "EQUIPMENT",
  "PERSONNEL",
  "VEHICLES",
  "FUEL",
  "OTHER",
] as const;

export const OPERATION_STATUSES = [
  "PLANNED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
] as const;

export const ALERT_TYPES = [
  "EVACUATION",
  "SHELTER_AVAILABLE",
  "RESOURCE_NEEDED",
  "WEATHER_WARNING",
  "EMERGENCY_BROADCAST",
  "ALL_CLEAR",
] as const;

export const ALERT_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

export const ALERT_TARGETS = ["ALL", "PUBLIC", "RESPONDER"] as const;

export const FEEDBACK_CATEGORIES = [
  "COMPLAINT",
  "SUGGESTION",
  "PRAISE",
  "GRIEVANCE",
] as const;

export const FEEDBACK_STATUSES = ["PENDING", "REVIEWED", "RESOLVED"] as const;

export const LOCATION_TYPES = [
  "SHELTER",
  "DISASTER_SITE",
  "INCIDENT",
  "RESOURCE_HUB",
] as const;

/** Turn a CONSTANT_CASE value into "Constant Case" for display. */
export function humanize(value?: string | null): string {
  if (!value) return "—";
  return value
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

// Badge color intent per status value ("success" | "warning" | "destructive" | "info" | "muted")
export const STATUS_INTENT: Record<string, string> = {
  // incident / operation
  REPORTED: "warning",
  INVESTIGATING: "info",
  IN_PROGRESS: "info",
  RESOLVED: "success",
  CLOSED: "muted",
  PLANNED: "info",
  COMPLETED: "success",
  CANCELLED: "muted",
  // disaster
  ACTIVE: "destructive",
  MONITORING: "warning",
  ARCHIVED: "muted",
  // shelter
  OPEN: "success",
  FULL: "warning",
  // severity
  LOW: "success",
  MEDIUM: "warning",
  HIGH: "destructive",
  CRITICAL: "destructive",
  // priority
  URGENT: "destructive",
  // feedback
  PENDING: "warning",
  REVIEWED: "info",
};

export const NAV_BY_ROLE: Record<Role, string[]> = {
  PUBLIC: [
    "overview",
    "map",
    "incidents",
    "alerts",
    "shelters",
    "disasters",
    "feedback",
  ],
  RESPONDER: [
    "overview",
    "map",
    "incidents",
    "operations",
    "resources",
    "shelters",
    "disasters",
    "alerts",
    "feedback",
  ],
  ADMIN: [
    "overview",
    "map",
    "incidents",
    "disasters",
    "operations",
    "shelters",
    "resources",
    "alerts",
    "feedback",
    "users",
    "analytics",
  ],
};
