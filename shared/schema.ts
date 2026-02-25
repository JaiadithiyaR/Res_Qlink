import { pgTable, text, serial, integer, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull(), // 'dispatcher', 'supervisor', 'admin'
  name: text("name").notNull(),
});

export const incidents = pgTable("incidents", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: text("status").notNull().default("open"), // 'open', 'dispatched', 'resolved'
  location: text("location").notNull(),
  lat: real("lat"),
  lng: real("lng"),
  
  // AI Triage fields
  severity: text("severity"), // 'low', 'medium', 'high', 'critical'
  urgencyLevel: integer("urgency_level"), // 1-5
  explanation: text("explanation"),
  confidence: integer("confidence"), // 0-100
  entities: jsonb("entities"), // extracted entities
  
  reporterInfo: text("reporter_info"),
  source: text("source").default("manual"), // 'manual', 'public', 'voice'
  
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Incident = typeof incidents.$inferSelect;
export type InsertIncident = z.infer<typeof insertIncidentSchema>;

export type DispatchLog = typeof dispatchLogs.$inferSelect;
export type InsertDispatchLog = z.infer<typeof insertDispatchLogSchema>;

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
