import { db } from "./db";
import {
  users, incidents, dispatchLogs, serviceStations, incidentAssignments, dispatchAudits,
  type User, type InsertUser,
  type Incident, type InsertIncident, type UpdateIncidentRequest,
  type DispatchLog, type InsertDispatchLog,
  type ServiceStation, type InsertServiceStation,
  type IncidentAssignment, type InsertIncidentAssignment,
  type DispatchAudit, type InsertDispatchAudit
} from "@shared/schema";
import { eq, count, and } from "drizzle-orm";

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
  deleteIncident(id: number): Promise<boolean>;

  // Service Stations
  getStation(id: number): Promise<ServiceStation | undefined>;
  listStations(): Promise<ServiceStation[]>;
  listStationsByService(serviceType: string, onlyAvailable: boolean): Promise<ServiceStation[]>;
  createStation(station: InsertServiceStation): Promise<ServiceStation>;
  seedStationsIfEmpty(stations: InsertServiceStation[]): Promise<number>;

  // Incident Assignments
  createIncidentAssignment(assignment: InsertIncidentAssignment): Promise<IncidentAssignment>;
  getIncidentAssignment(incidentId: number): Promise<IncidentAssignment | undefined>;
  updateIncidentAssignment(id: number, updates: Partial<InsertIncidentAssignment>): Promise<IncidentAssignment | undefined>;

  // Dispatch Audits
  createDispatchAudit(audit: InsertDispatchAudit): Promise<DispatchAudit>;
  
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

  async deleteIncident(id: number): Promise<boolean> {
    // First delete all related records (in order to satisfy foreign key constraints)
    // Delete incident assignments
    await db.delete(incidentAssignments).where(eq(incidentAssignments.incidentId, id));
    
    // Delete dispatch audits
    await db.delete(dispatchAudits).where(eq(dispatchAudits.incidentId, id));
    
    // Delete dispatch logs
    await db.delete(dispatchLogs).where(eq(dispatchLogs.incidentId, id));
    
    // Finally delete the incident
    const result = await db.delete(incidents).where(eq(incidents.id, id)).returning();
    return result.length > 0;
  }

  async getStation(id: number): Promise<ServiceStation | undefined> {
    const [station] = await db.select().from(serviceStations).where(eq(serviceStations.id, id));
    return station;
  }

  async listStations(): Promise<ServiceStation[]> {
    return await db.select().from(serviceStations).orderBy(serviceStations.stationName);
  }

  async listStationsByService(serviceType: string, onlyAvailable: boolean): Promise<ServiceStation[]> {
    if (onlyAvailable) {
      return await db
        .select()
        .from(serviceStations)
        .where(and(eq(serviceStations.serviceType, serviceType), eq(serviceStations.availabilityStatus, "available")))
        .orderBy(serviceStations.stationName);
    }

    return await db
      .select()
      .from(serviceStations)
      .where(eq(serviceStations.serviceType, serviceType))
      .orderBy(serviceStations.stationName);
  }

  async createStation(station: InsertServiceStation): Promise<ServiceStation> {
    const [created] = await db.insert(serviceStations).values(station).returning();
    return created;
  }

  async seedStationsIfEmpty(stations: InsertServiceStation[]): Promise<number> {
    const [result] = await db.select({ count: count() }).from(serviceStations);
    if (result.count > 0) return 0;

    const created = await db.insert(serviceStations).values(stations).returning();
    return created.length;
  }

  async createIncidentAssignment(assignment: InsertIncidentAssignment): Promise<IncidentAssignment> {
    const [created] = await db.insert(incidentAssignments).values(assignment).returning();
    return created;
  }

  async getIncidentAssignment(incidentId: number): Promise<IncidentAssignment | undefined> {
    const [assignment] = await db
      .select()
      .from(incidentAssignments)
      .where(eq(incidentAssignments.incidentId, incidentId));
    return assignment;
  }

  async updateIncidentAssignment(id: number, updates: Partial<InsertIncidentAssignment>): Promise<IncidentAssignment | undefined> {
    const [updated] = await db
      .update(incidentAssignments)
      .set(updates)
      .where(eq(incidentAssignments.id, id))
      .returning();
    return updated;
  }

  async createDispatchAudit(audit: InsertDispatchAudit): Promise<DispatchAudit> {
    const [created] = await db.insert(dispatchAudits).values(audit).returning();
    return created;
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
