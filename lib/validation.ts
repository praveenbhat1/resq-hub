import { z } from "zod";
import {
  DISASTER_TYPES,
  DISASTER_STATUSES,
  INCIDENT_SEVERITIES,
  INCIDENT_STATUSES,
  SHELTER_STATUSES,
  RESOURCE_TYPES,
  OPERATION_STATUSES,
  ALERT_TYPES,
  ALERT_PRIORITIES,
  ALERT_TARGETS,
  FEEDBACK_CATEGORIES,
  FEEDBACK_STATUSES,
  ROLES,
} from "./constants";

const en = <T extends readonly [string, ...string[]]>(v: T) => z.enum(v);

export const registerSchema = z.object({
  name: z.string().min(2, "Name is too short").max(80),
  email: z.string().email(),
  phone: z.string().max(20).optional().or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: en(ROLES as any).optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});

const locationInput = z.object({
  name: z.string().optional(),
  address: z.string().optional(),
  latitude: z.coerce.number().default(12.9141),
  longitude: z.coerce.number().default(74.856),
});

export const incidentSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().min(5),
  severity: en(INCIDENT_SEVERITIES as any).default("MEDIUM"),
  disasterId: z.string().optional().nullable(),
  location: locationInput,
});

export const incidentUpdateSchema = z.object({
  status: en(INCIDENT_STATUSES as any).optional(),
  severity: en(INCIDENT_SEVERITIES as any).optional(),
});

export const disasterSchema = z.object({
  name: z.string().min(3).max(120),
  type: en(DISASTER_TYPES as any),
  status: en(DISASTER_STATUSES as any).default("ACTIVE"),
  severity: z.coerce.number().min(1).max(10).default(5),
  description: z.string().optional(),
  location: locationInput,
});

export const disasterUpdateSchema = disasterSchema.partial().omit({ location: true });

export const shelterSchema = z.object({
  name: z.string().min(3).max(120),
  capacity: z.coerce.number().min(1),
  currentOccupancy: z.coerce.number().min(0).default(0),
  facilities: z.string().optional(),
  contactInfo: z.string().optional(),
  status: en(SHELTER_STATUSES as any).default("OPEN"),
  location: locationInput,
});

export const shelterUpdateSchema = shelterSchema.partial().omit({ location: true });

export const resourceSchema = z.object({
  name: z.string().min(2).max(120),
  type: en(RESOURCE_TYPES as any),
  quantity: z.coerce.number().min(0),
  unit: z.string().min(1).max(30),
  threshold: z.coerce.number().min(0).default(20),
  description: z.string().optional(),
  location: locationInput,
});

export const resourceUpdateSchema = resourceSchema.partial().omit({ location: true });

export const operationSchema = z.object({
  name: z.string().min(3).max(120),
  description: z.string().optional(),
  status: en(OPERATION_STATUSES as any).default("PLANNED"),
  teamName: z.string().optional(),
  teamSize: z.coerce.number().min(0).default(0),
  peopleRescued: z.coerce.number().min(0).default(0),
  disasterId: z.string().optional().nullable(),
  shelterId: z.string().optional().nullable(),
  location: locationInput,
});

export const operationUpdateSchema = z.object({
  status: en(OPERATION_STATUSES as any).optional(),
  teamName: z.string().optional(),
  teamSize: z.coerce.number().min(0).optional(),
  peopleRescued: z.coerce.number().min(0).optional(),
  description: z.string().optional(),
});

export const alertSchema = z.object({
  title: z.string().min(3).max(140),
  message: z.string().min(5),
  type: en(ALERT_TYPES as any),
  priority: en(ALERT_PRIORITIES as any).default("MEDIUM"),
  target: en(ALERT_TARGETS as any).default("ALL"),
  disasterId: z.string().optional().nullable(),
});

export const feedbackSchema = z.object({
  subject: z.string().min(3).max(120),
  message: z.string().min(5),
  category: en(FEEDBACK_CATEGORIES as any).default("SUGGESTION"),
  rating: z.coerce.number().min(1).max(5).optional(),
});

export const feedbackUpdateSchema = z.object({
  status: en(FEEDBACK_STATUSES as any).optional(),
  response: z.string().optional(),
});

export const userUpdateSchema = z.object({
  role: en(ROLES as any).optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),
});
