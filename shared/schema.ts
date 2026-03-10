import { pgTable, text, serial, integer, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull(), // 'dispatcher', 'supervisor', 'admin', 'department_officer'
  name: text("name").notNull(),
  department: text("department"), // 'police', 'fire', 'ambulance', 'women_helpline', 'child_helpline', 'disaster'
});

export const incidents = pgTable("incidents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  originalTranscript: text("original_transcript"), // Original text in user's language (before translation)
  status: text("status").notNull().default("open"), // 'open', 'assigned', 'in_progress', 'resolved', 'closed'
  location: text("location").notNull(),
  lat: real("lat"),
  lng: real("lng"),
  
  // Service & Category fields
  serviceType: text("service_type"), // 'police', 'ambulance', 'fire', 'women_helpline', 'child_helpline', 'disaster'
  category: text("category"), // service-specific category
  emergencyNumber: text("emergency_number"), // e.g., '100', '108', '101', etc.
  
  // AI Triage fields
  severity: text("severity"), // 'low', 'medium', 'high', 'critical'
  urgencyLevel: integer("urgency_level"), // 1-5
  explanation: text("explanation"),
  confidence: integer("confidence"), // 0-100
  entities: jsonb("entities"), // extracted entities
  
  reporterInfo: text("reporter_info"),
  source: text("source").default("manual"), // 'manual', 'public', 'voice'
  userId: integer("user_id").references(() => users.id),

  // Dispatch assignment tracking
  assignedStationId: integer("assigned_station_id"),
  assignedAt: timestamp("assigned_at"),
  estimatedArrivalMinutes: integer("estimated_arrival_minutes"),
  estimatedArrivalTime: timestamp("estimated_arrival_time"),
  dispatchMessage: text("dispatch_message"),
  
  // Resolution tracking
  resolvedAt: timestamp("resolved_at"),
  resolvedBy: integer("resolved_by").references(() => users.id),
  resolutionNotes: text("resolution_notes"),
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const serviceStations = pgTable("service_stations", {
  id: serial("id").primaryKey(),
  stationId: text("station_id").notNull().unique(),
  stationName: text("station_name").notNull(),
  serviceType: text("service_type").notNull(), // 'police', 'ambulance', 'fire'
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
  availabilityStatus: text("availability_status").notNull().default("available"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const incidentAssignments = pgTable("incident_assignments", {
  id: serial("id").primaryKey(),
  incidentId: integer("incident_id").notNull().references(() => incidents.id),
  stationId: integer("station_id").notNull().references(() => serviceStations.id),
  assignedAt: timestamp("assigned_at").defaultNow(),
  etaMinutes: integer("eta_minutes").notNull(),
  distanceKm: real("distance_km").notNull(),
  status: text("status").notNull().default("assigned"), // 'assigned', 'en_route', 'arrived', 'resolved'
  message: text("message").notNull(),
});

export const dispatchAudits = pgTable("dispatch_audits", {
  id: serial("id").primaryKey(),
  incidentId: integer("incident_id").notNull().references(() => incidents.id),
  action: text("action").notNull(),
  details: jsonb("details"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dispatchLogs = pgTable("dispatch_logs", {
  id: serial("id").primaryKey(),
  incidentId: integer("incident_id").notNull().references(() => incidents.id),
  dispatcherId: integer("dispatcher_id").notNull().references(() => users.id),
  responderDetails: text("responder_details").notNull(),
  status: text("status").notNull(),
  estimatedArrival: integer("estimated_arrival"), // minutes
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertIncidentSchema = createInsertSchema(incidents).omit({ id: true, createdAt: true, updatedAt: true });
export const insertDispatchLogSchema = createInsertSchema(dispatchLogs).omit({ id: true, createdAt: true });
export const insertServiceStationSchema = createInsertSchema(serviceStations).omit({ id: true, createdAt: true, updatedAt: true });
export const insertIncidentAssignmentSchema = createInsertSchema(incidentAssignments).omit({ id: true, assignedAt: true });
export const insertDispatchAuditSchema = createInsertSchema(dispatchAudits).omit({ id: true, createdAt: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Incident = typeof incidents.$inferSelect;
export type InsertIncident = z.infer<typeof insertIncidentSchema>;

export type DispatchLog = typeof dispatchLogs.$inferSelect;
export type InsertDispatchLog = z.infer<typeof insertDispatchLogSchema>;

export type ServiceStation = typeof serviceStations.$inferSelect;
export type InsertServiceStation = z.infer<typeof insertServiceStationSchema>;

export type IncidentAssignment = typeof incidentAssignments.$inferSelect;
export type InsertIncidentAssignment = z.infer<typeof insertIncidentAssignmentSchema>;

export type DispatchAudit = typeof dispatchAudits.$inferSelect;
export type InsertDispatchAudit = z.infer<typeof insertDispatchAuditSchema>;

// Request Types
export type LoginRequest = Pick<InsertUser, "email" | "password">;
export type CreateIncidentRequest = InsertIncident;
export type UpdateIncidentRequest = Partial<InsertIncident>;

export type TriageAnalyzeRequest = {
  description: string;
};

export type DispatchSendRequest = {
  incidentId: number;
  responderDetails: string;
  estimatedArrival: number;
};

export type AnalyticsMetricsResponse = {
  totalIncidents: number;
  openIncidents: number;
  dispatchedIncidents: number;
  resolvedIncidents: number;
  avgResponseTime: number;
  severityDistribution: Record<string, number>;
};
