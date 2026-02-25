import { db } from "./db";
import {
  users, incidents, dispatchLogs,
  type User, type InsertUser,
  type Incident, type InsertIncident, type UpdateIncidentRequest,
  type DispatchLog, type InsertDispatchLog
} from "@shared/schema";
import { eq, count } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Incidents
  getIncident(id: number): Promise<Incident | undefined>;
  getIncidents(): Promise<Incident[]>;
  createIncident(incident: InsertIncident): Promise<Incident>;
  updateIncident(id: number, updates: UpdateIncidentRequest): Promise<Incident | undefined>;
  
  // Dispatch Logs
  createDispatchLog(log: InsertDispatchLog): Promise<DispatchLog>;
  
  // Analytics
  getAnalytics(): Promise<any>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }
  
  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }
  
  async getIncident(id: number): Promise<Incident | undefined> {
    const [incident] = await db.select().from(incidents).where(eq(incidents.id, id));
    return incident;
  }
  
  async getIncidents(): Promise<Incident[]> {
    return await db.select().from(incidents).orderBy(incidents.createdAt);
  }
  
  async createIncident(incident: InsertIncident): Promise<Incident> {
    const [newIncident] = await db.insert(incidents).values(incident).returning();
    return newIncident;
  }
  
  async updateIncident(id: number, updates: UpdateIncidentRequest): Promise<Incident | undefined> {
    const [updated] = await db.update(incidents)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(incidents.id, id))
      .returning();
    return updated;
  }
  
  async createDispatchLog(log: InsertDispatchLog): Promise<DispatchLog> {
    const [newLog] = await db.insert(dispatchLogs).values(log).returning();
    return newLog;
  }
  
  async getAnalytics(): Promise<any> {
    const allIncidents = await db.select().from(incidents);
    let open = 0, dispatched = 0, resolved = 0;
    const severityDist: Record<string, number> = { low: 0, medium: 0, high: 0, critical: 0 };
    
    allIncidents.forEach(inc => {
      if (inc.status === 'open') open++;
      else if (inc.status === 'dispatched') dispatched++;
      else if (inc.status === 'resolved') resolved++;
      
      const sev = inc.severity?.toLowerCase() || 'low';
      if (severityDist[sev] !== undefined) severityDist[sev]++;
      else severityDist[sev] = 1;
    });
    
    return {
      totalIncidents: allIncidents.length,
      openIncidents: open,
      dispatchedIncidents: dispatched,
      resolvedIncidents: resolved,
      avgResponseTime: 12, // mock value
      severityDistribution: severityDist
    };
  }
}

export const storage = new DatabaseStorage();
